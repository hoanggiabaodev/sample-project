import ExcelIcon from '@/components/icons/common/Excel';
import PopupCustom from '@/components/UI/popup';
import PopupConfim from '@/components/UI/popupConfim/popupConfim';
import useToast from '@/hooks/useToast';
import { DocumentDownload } from 'iconsax-react';
import { useRef, useState } from 'react';
import { useImportToOtherImportItems } from '../hooks/useImportToOther';

const TEMPLATE_URL = `${process.env.NEXT_PUBLIC_URL_API || ''}/file/import_other/mau_import_nhap_kho_khac.xlsx`;

const PopupImportExcel = ({ dataLang, onImportResult, hasExistingItems = false, onClearItems }) => {
  const isShow = useToast();
  const fileInputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importError, setImportError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { mutate: importItems, isPending: isLoadingImport } = useImportToOtherImportItems();

  const handleClose = () => {
    if (isLoadingImport) return;
    setOpen(false);
    setSelectedFile(null);
    setImportError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    const validExtensions = ['.xlsx', '.xls'];
    const dotIndex = file.name.lastIndexOf('.');
    const fileExtension = dotIndex >= 0 ? file.name.substring(dotIndex).toLowerCase() : '';

    if (!validExtensions.includes(fileExtension)) {
      isShow('error', 'Vui lòng chọn file Excel (.xlsx hoặc .xls)');
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      isShow('error', 'File không được vượt quá 10MB');
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const executeImport = () => {
    if (!selectedFile) {
      isShow('error', 'Vui lòng chọn file Excel');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    setImportError(null);
    onImportResult?.(null);

    importItems(formData, {
      onSuccess: res => {
        if (res?.result == 1 || res?.isSuccess == 1) {
          const validItems = res?.data?.items || [];
          const errorRows = res?.data?.errors || [];

          onImportResult?.({
            items: validItems,
            errors: errorRows,
            totalErrors: res?.data?.fail ?? errorRows.length,
            message: res?.message,
          });

          if (validItems.length > 0 && errorRows.length === 0) {
            isShow('success', res?.message || `Đã nhập ${validItems.length} mặt hàng từ Excel`);
          } else if (validItems.length > 0 && errorRows.length > 0) {
            isShow('warning', res?.message || `Hợp lệ: ${validItems.length}, Lỗi: ${errorRows.length}`);
          } else {
            isShow('error', res?.message || errorRows[0]?.message || 'Không có dòng dữ liệu hợp lệ');
          }
          handleClose();
        } else {
          const msg = res?.message || 'Nhập Excel thất bại';
          setImportError(msg);
          isShow('error', msg);
        }
      },
      onError: err => {
        const msg = err?.response?.data?.message || err?.message || 'Có lỗi xảy ra khi nhập file Excel';
        setImportError(msg);
        isShow('error', msg);
      },
    });
  };

  const handleOpenClick = () => {
    if (hasExistingItems) {
      setConfirmOpen(true);
      return;
    }
    setOpen(true);
  };

  const handleImport = () => {
    executeImport();
  };

  return (
    <>
      <PopupCustom
        title='Nhập Excel Để Nhập Kho Khác'
        open={open}
        onClickOpen={handleOpenClick}
        onClose={handleClose}
        button={
          <button
            type='button'
            className='!py-3 3xl:py-3 3xl:px-4 px-3 flex items-center space-x-2 bg-white hover:bg-primary-07 rounded-lg border border-blue-fmrp transition'
          >
            <ExcelIcon className='3xl:size-5 size-4 text-blue-fmrp' />
            <span className='text-blue-fmrp responsive-text-sm font-medium whitespace-nowrap'>
              Nhập kho bằng excel
            </span>
          </button>
        }
      >
        <div className='py-4 w-[600px] 2xl:space-y-5 space-y-4'>
          <div className='flex items-center justify-center gap-4 py-4'>
            <div className='relative flex flex-col items-center'>
              <input
                ref={fileInputRef}
                type='file'
                accept='.xlsx,.xls'
                onChange={handleFileChange}
                className='hidden'
                id='import-to-other-excel-file-input'
              />
              <label
                htmlFor='import-to-other-excel-file-input'
                className='xl:text-sm text-xs xl:px-5 px-3 xl:py-2.5 py-1.5 bg-gradient-to-l from-[#0F4F9E] via-[#0F4F9E] to-[#0F4F9E] text-white rounded btn-animation hover:scale-105 outline-none whitespace-pre cursor-pointer flex items-center space-x-2'
              >
                <ExcelIcon className='size-4' />
                <span>Chọn file Excel</span>
              </label>
            </div>
            <a
              href={TEMPLATE_URL}
              download='mau_import_nhap_kho_khac.xlsx'
              target='_blank'
              rel='noreferrer'
              className='xl:text-sm text-xs xl:px-5 px-3 xl:py-2.5 py-1.5 bg-white border border-blue-fmrp text-blue-fmrp rounded hover:bg-primary-07 transition flex items-center space-x-2'
            >
              <DocumentDownload className='size-4' />
              <span>Tải file mẫu</span>
            </a>
          </div>

          <div className='mt-2 text-sm text-gray-600 text-center w-full'>
            <span className='font-medium'>{selectedFile ? 'File đã chọn:' : 'Chưa chọn file'}</span>{' '}
            {selectedFile && <span className='break-all'>{selectedFile.name}</span>}
          </div>

          {importError && (
            <div className='mt-2 max-h-40 overflow-y-auto w-full text-left text-xs bg-red-50 border border-red-300 text-red-700 rounded px-3 py-2 whitespace-pre-line break-words'>
              {importError}
            </div>
          )}

          <div className='flex justify-end space-x-2 pt-4 border-t'>
            <button
              type='button'
              onClick={handleClose}
              disabled={isLoadingImport}
              className='px-4 py-2 text-base transition rounded-lg bg-slate-200 hover:opacity-90 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {dataLang?.branch_popup_exit || 'Thoát'}
            </button>
            <button
              type='button'
              onClick={handleImport}
              disabled={isLoadingImport || !selectedFile}
              className='text-[#FFFFFF] text-base py-2 px-4 rounded-lg bg-[#003DA0] hover:opacity-90 hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {isLoadingImport ? 'Đang nhập...' : 'Nhập'}
            </button>
          </div>
        </div>
      </PopupCustom>
      <PopupConfim
        type='warning'
        forceConfirm={true}
        title='Xác nhận nhập Excel'
        subtitle='Danh sách hiện đang có mặt hàng. Nhập mới từ Excel sẽ thay thế danh sách hiện tại, bạn có muốn tiếp tục không?'
        isOpen={confirmOpen}
        save={() => {
          setConfirmOpen(false);
          onClearItems?.();
          setOpen(true);
        }}
        cancel={() => setConfirmOpen(false)}
      />
    </>
  );
};

export default PopupImportExcel;

import apiUnitPrice from '@/Api/apiPieceworkWage/unit-price/apiUnitPrice';
import ExcelIcon from '@/components/icons/common/Excel';
import PopupCustom from '@/components/UI/popup';
import useToast from '@/hooks/useToast';
import { DocumentDownload } from 'iconsax-react';
import { useRef, useState } from 'react';

const TEMPLATE_URL = `${process.env.NEXT_PUBLIC_URL_API || ''}/file/production_output_prices/mau_import_bang_gia_san_luong.xlsx`;

const PopupImportUnitPrice = ({ onSuccess }) => {
  const isShow = useToast();
  const fileInputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoadingImport, setIsLoadingImport] = useState(false);
  const [importError, setImportError] = useState(null);

  const _HandleClose = () => {
    setOpen(false);
    setSelectedFile(null);
    setImportError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const _HandleFileChange = e => {
    const file = e.target.files?.[0];
    if (file) {
      setImportError(null);
      const validExtensions = ['.xlsx', '.xls'];
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

      if (!validExtensions.includes(fileExtension)) {
        isShow('error', 'Vui lòng chọn file Excel (.xlsx hoặc .xls)');
        e.target.value = '';
        return;
      }

      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        isShow('error', 'File không được vượt quá 10MB');
        e.target.value = '';
        return;
      }

      setSelectedFile(file);
    }
  };

  const _HandleImport = async () => {
    if (!selectedFile) {
      isShow('error', 'Vui lòng chọn file Excel để nhập');
      return;
    }

    setIsLoadingImport(true);
    setImportError(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('is_action', 'upsert');

      const res = await apiUnitPrice.apiImport(formData);
      if (Number(res?.isSuccess) === 1 || Number(res?.result) === 1) {
        const failList = res?.data?.dataFail || [];
        if (failList.length > 0) {
          isShow('warning', res?.message || `Import hoàn tất. Thất bại: ${failList.length}`);
          const errText = failList
            .flatMap(item =>
              Array.isArray(item?.errors) && item.errors.length > 0
                ? item.errors
                : [`Dòng ${item?.row}: Lỗi không xác định`]
            )
            .join('\n');
          setImportError(errText);
          onSuccess?.();
        } else {
          isShow('success', res?.message || 'Import dữ liệu thành công');
          onSuccess?.();
          _HandleClose();
        }
      } else {
        setImportError(res?.message || 'Import thất bại');
        isShow('error', res?.message || 'Import thất bại');
      }
    } catch (error) {
      const msg = error?.response?.data?.message || 'Có lỗi xảy ra khi nhập file';
      setImportError(msg);
      isShow('error', msg);
    } finally {
      setIsLoadingImport(false);
    }
  };

  return (
    <PopupCustom
      title='Nhập excel bảng đơn giá sản lượng'
      open={open}
      onClickOpen={() => setOpen(true)}
      onClose={_HandleClose}
      button={
        <button
          type='button'
          className='!py-3 3xl:py-3 3xl:px-4 px-3 flex items-center space-x-2 bg-white hover:bg-primary-07 rounded-lg border border-blue-fmrp transition'
        >
          <ExcelIcon className='3xl:size-5 size-4 text-blue-fmrp' />
          <span className='text-blue-fmrp responsive-text-sm font-medium whitespace-nowrap'>
            Import
          </span>
        </button>
      }
    >
      <div className='py-4 w-[600px] 2xl:space-y-5 space-y-4'>
        {/* Middle section with 2 buttons */}
        <div className='flex items-center justify-center gap-4 py-4'>
          <div className='relative flex flex-col items-center'>
            <input
              ref={fileInputRef}
              type='file'
              accept='.xlsx,.xls'
              onChange={_HandleFileChange}
              className='hidden'
              id='unit-price-excel-file-input'
            />
            <label
              htmlFor='unit-price-excel-file-input'
              className='xl:text-sm text-xs xl:px-5 px-3 xl:py-2.5 py-1.5 bg-gradient-to-l from-[#0F4F9E] via-[#0F4F9E] via-[#296dc1] to-[#0F4F9E] text-white rounded btn-animation hover:scale-105 outline-none whitespace-pre cursor-pointer flex items-center space-x-2'
            >
              <ExcelIcon className='size-4' />
              <span>Chọn file Excel</span>
            </label>
          </div>
          <a
            href={TEMPLATE_URL}
            download='mau_import_bang_gia_san_luong.xlsx'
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
          <div className='mt-2 w-full text-left text-sm whitespace-pre-line bg-red-50 border border-red-300 text-red-700 rounded px-3 py-2 break-words max-h-[180px] overflow-y-auto'>
            {importError}
          </div>
        )}

        {/* Bottom section with 2 buttons */}
        <div className='flex justify-end space-x-2 pt-4 border-t'>
          <button
            type='button'
            onClick={_HandleClose}
            disabled={isLoadingImport}
            className='px-4 py-2 text-base transition rounded-lg bg-slate-200 hover:opacity-90 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            Thoát
          </button>
          <button
            type='button'
            onClick={_HandleImport}
            disabled={isLoadingImport || !selectedFile}
            className='text-[#FFFFFF] text-base py-2 px-4 rounded-lg bg-[#003DA0] hover:opacity-90 hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {isLoadingImport ? 'Đang nhập...' : 'Nhập'}
          </button>
        </div>
      </div>
    </PopupCustom>
  );
};

export default PopupImportUnitPrice;

import ExcelIcon from '@/components/icons/common/Excel';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import PopupCustom from '@/components/UI/popup';
import { WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus';
import useActionRole from '@/hooks/useRole';
import useToast from '@/hooks/useToast';
import { DocumentDownload } from 'iconsax-react';
import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useImportCosts } from '../hooks/useCategory';

const TEMPLATE_URL = `${process.env.NEXT_PUBLIC_URL_API || ''}/file/costs/mau_import_chi_phi.xlsx`;

const PopupImportCostAccount = ({ dataLang, onSuccess }) => {
  const isShow = useToast();
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkAdd } = useActionRole(auth, 'costs');
  const fileInputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importError, setImportError] = useState(null);

  const { mutate: importCosts, isPending: isLoading } = useImportCosts();

  const handleOpenClick = () => {
    if (role || checkAdd) {
      setOpen(true);
    } else {
      isShow('error', WARNING_STATUS_ROLE);
    }
  };

  const handleClose = () => {
    if (isLoading) return;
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

    setImportError(null);
    setSelectedFile(file);
  };

  const handleDownloadTemplate = () => {
    const link = document.createElement('a');
    link.href = TEMPLATE_URL;
    link.download = 'mau_import_chi_phi.xlsx';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = () => {
    if (!role && !checkAdd) {
      isShow('error', WARNING_STATUS_ROLE);
      return;
    }
    if (!selectedFile) {
      isShow('error', 'Vui lòng chọn file Excel');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('is_action', 'upsert');

    setImportError(null);
    importCosts(formData, {
      onSuccess: res => {
        if (res?.result == 1 || res?.isSuccess == 1 || res?.isSuccess === true) {
          const errorRows = res?.data?.dataFail || res?.data?.errors || [];
          onSuccess?.();
          if (errorRows.length > 0) {
            isShow('warning', res?.message || `Import hoàn tất với ${errorRows.length} dòng lỗi`);
            setImportError({ message: res?.message, errors: errorRows });
          } else {
            isShow('success', res?.message || 'Import hệ thống tài khoản thành công');
            setOpen(false);
            setSelectedFile(null);
            setImportError(null);
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
          }
        } else {
          const msg = res?.message || 'Import hệ thống tài khoản thất bại';
          const errorRows = res?.data?.dataFail || res?.data?.errors || [];
          setImportError({ message: msg, errors: errorRows });
          isShow('error', msg);
        }
      },
      onError: err => {
        const msg = err?.response?.data?.message || err?.message || 'Có lỗi xảy ra khi nhập file Excel';
        const errorRows = err?.response?.data?.data?.dataFail || err?.response?.data?.data?.errors || [];
        setImportError({ message: msg, errors: errorRows });
        isShow('error', msg);
      },
    });
  };

  return (
    <PopupCustom
      title='Import Hệ Thống Tài Khoản'
      open={open}
      onClickOpen={handleOpenClick}
      onClose={handleClose}
      button={
        <button
          type='button'
          className='xl:py-2.5 py-1.5 px-3 flex items-center space-x-2 bg-white hover:bg-primary-07 rounded-lg border border-blue-fmrp transition'
        >
          <ExcelIcon className='3xl:size-5 size-4 text-blue-fmrp' />
          <span className='text-blue-fmrp responsive-text-sm font-medium whitespace-nowrap'>
            Import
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
              id='cost-account-excel-file-input'
            />
            <label
              htmlFor='cost-account-excel-file-input'
              className='xl:text-sm text-xs xl:px-5 px-3 xl:py-2.5 py-1.5 bg-gradient-to-l from-[#0F4F9E] via-[#296dc1] to-[#0F4F9E] text-white rounded btn-animation hover:scale-105 outline-none whitespace-pre cursor-pointer flex items-center space-x-2'
            >
              <ExcelIcon className='size-4' />
              <span>Chọn file Excel</span>
            </label>
          </div>
          <button
            type='button'
            onClick={handleDownloadTemplate}
            className='xl:text-sm text-xs xl:px-5 px-3 xl:py-2.5 py-1.5 bg-white border border-blue-fmrp text-blue-fmrp rounded hover:bg-primary-07 transition flex items-center space-x-2'
          >
            <DocumentDownload className='size-4' />
            <span>Tải file mẫu</span>
          </button>
        </div>

        <div className='mt-2 text-sm text-gray-600 text-center w-full'>
          <span className='font-medium'>{selectedFile ? 'File đã chọn:' : 'Chưa chọn file'}</span>{' '}
          {selectedFile && <span className='break-all'>{selectedFile.name}</span>}
        </div>

        {importError && (
          <div className='rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-1.5'>
            <div className='font-semibold'>{importError.message}</div>
            {importError.errors?.length > 0 && (
              <Customscrollbar className='max-h-40 space-y-1 pr-1'>
                {importError.errors.map((errItem, idx) => (
                  <div key={idx} className='leading-relaxed'>
                    {errItem?.row_number ? `Dòng ${errItem.row_number}: ` : ''}
                    {errItem?.message || (Array.isArray(errItem?.errors) ? errItem.errors.join('; ') : String(errItem))}
                  </div>
                ))}
              </Customscrollbar>
            )}
          </div>
        )}

        <div className='flex justify-end space-x-2 pt-4 border-t'>
          <button
            type='button'
            onClick={handleClose}
            disabled={isLoading}
            className='px-4 py-2 text-base transition rounded-lg bg-slate-200 hover:opacity-90 hover:scale-105 disabled:opacity-50'
          >
            {dataLang?.branch_popup_exit || 'Thoát'}
          </button>
          <button
            type='button'
            onClick={handleImport}
            disabled={!selectedFile || isLoading}
            className='text-[#FFFFFF] text-base py-2 px-4 rounded-lg bg-[#003DA0] hover:opacity-90 hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {isLoading ? 'Đang nhập...' : 'Nhập'}
          </button>
        </div>
      </div>
    </PopupCustom>
  );
};

export default PopupImportCostAccount;


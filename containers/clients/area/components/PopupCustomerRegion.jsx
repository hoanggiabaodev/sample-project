import apiArea from '@/Api/apiClients/area/apiArea';
import { PlusIcon } from '@/components/icons';
import EditIcon from '@/components/icons/common/EditIcon';
import PopupCustom from '@/components/UI/popup';
import useToast from '@/hooks/useToast';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import Select from 'react-select';
import { useProvinceNew, useWardNew } from '../../../../hooks/common/useAddressNew';
import { useAreaClientDetail } from '../hooks/useGroupClientList';

const initialState = {
  open: false,
  onSending: false,
  code: '',
  name: '',
  valueProvince: null,
  valueWard: null,
  description: '',
  errInputName: false,
  errInputCode: false,
};

const PopupCustomerRegion = props => {
  const isShow = useToast();
  const [isState, sIsState] = useState(initialState);
  const queryState = key => sIsState(prev => ({ ...prev, ...key }));

  // Lấy chi tiết khu vực khi chỉnh sửa
  const { data: detail } = useAreaClientDetail(isState.open ? props.id : null);

  // Load dữ liệu khi mở popup
  useEffect(() => {
    if (!isState.open) return;
    if (props.id && detail) {
      // Chỉnh sửa: dùng dữ liệu từ API detail
      queryState({
        code: detail.region_code || '',
        name: detail.region_name || '',
        description: detail.region_description || '',
        valueProvince: detail.province_code
          ? { value: detail.province_code, label: detail.province_name }
          : null,
        valueWard: detail.ward_code
          ? { value: detail.ward_code, label: detail.ward_name }
          : null,
      });
    } else if (!props.id) {
      // Tạo mới: reset form
      queryState({
        code: '',
        name: '',
        description: '',
        valueProvince: null,
        valueWard: null,
      });
    }
  }, [isState.open, detail]);

  // Reset ward khi thay đổi tỉnh
  useEffect(() => {
    if (isState.valueProvince == null) {
      queryState({ valueWard: null });
    }
  }, [isState.valueProvince]);

  // Xóa lỗi khi người dùng nhập
  useEffect(() => {
    isState.name !== '' && queryState({ errInputName: false });
  }, [isState.name]);

  useEffect(() => {
    isState.code !== '' && queryState({ errInputCode: false });
  }, [isState.code]);


  // Danh sách tỉnh thành
  const { data: listProvince = [] } = useProvinceNew(isState.open);
  // Danh sách phường xã — dùng code tỉnh để fetch
  const provinceCode = isState.valueProvince?.value;
  const { data: listWard = [] } = useWardNew(provinceCode, isState.open && !!provinceCode);

  const handingArea = useMutation({
    mutationFn: data => apiArea.apiSaveCustomerRegion(data),
  });

  const _ServerSending = async () => {
    let data = new FormData();
    if (props.id) data.append('id', props.id);
    data.append('region_code', isState.code);
    data.append('region_name', isState.name);
    data.append('province_code', isState.valueProvince?.value || '');
    data.append('ward_code', isState.valueWard?.value || '');
    data.append('region_description', isState.description);

    handingArea.mutate(data, {
      onSuccess: ({ isSuccess, message }) => {
        if (isSuccess) {
          isShow('success', props.dataLang?.[message] || message);
          sIsState(initialState);
          props.onRefresh && props.onRefresh();
        } else {
          isShow('error', props.dataLang?.[message] || message);
          queryState({ onSending: false });
        }
      },
      onError: () => {
        isShow('error', 'Có lỗi xảy ra, vui lòng thử lại');
        queryState({ onSending: false });
      },
    });
  };

  useEffect(() => {
    isState.onSending && _ServerSending();
  }, [isState.onSending]);

  const _HandleSubmit = e => {
    e.preventDefault();
    let hasError = false;
    if (!isState.code) {
      queryState({ errInputCode: true });
      hasError = true;
    }
    if (!isState.name) {
      queryState({ errInputName: true });
      hasError = true;
    }
    if (hasError) {
      isShow('error', props.dataLang?.required_field_null || 'Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }
    queryState({ onSending: true });
  };

  const selectStyles = {
    placeholder: base => ({ ...base, color: '#cbd5e1' }),
    control: provided => ({
      ...provided,
      border: '1px solid #d0d5dd',
      boxShadow: 'none',
      '&:hover': { border: '1px solid #92BFF7' },
    }),
    menuPortal: base => ({ ...base, zIndex: 9999 }),
  };

  return (
    <PopupCustom
      title={props.id ? 'Chỉnh sửa khu vực khách hàng' : 'Thêm khu vực khách hàng'}
      button={
        props.id ? (
          <div className='group rounded-lg w-full p-1 border border-transparent transition-all ease-in-out flex items-center gap-2 responsive-text-sm text-left cursor-pointer hover:border-[#064E3B] hover:bg-[#064E3B]/10'>
            <EditIcon className='size-5 transition-all duration-300' />
          </div>
        ) : (
          <p className='flex flex-row justify-center items-center gap-x-1 responsive-text-sm text-sm font-normal'>
            <PlusIcon /> {props.dataLang?.branch_popup_create_new || 'Thêm mới'}
          </p>
        )
      }
      onClickOpen={() => queryState({ open: true })}
      open={isState.open}
      onClose={() => sIsState(initialState)}
      classNameBtn={props.className}
    >
      <div className='w-[480px] pt-2 pb-1'>
        <form onSubmit={_HandleSubmit}>
          <div className='flex flex-col gap-4'>

            {/* Mã + Tên — 2 cột */}
            <div className='grid grid-cols-2 gap-3'>
              <div>
                <label className='block text-xs font-medium text-[#6B7280] mb-1.5'>
                  Mã khu vực <span className='text-red-500'>*</span>
                </label>
                <input
                  value={isState.code}
                  onChange={e => queryState({ code: e.target.value })}
                  type='text'
                  placeholder='Nhập mã khu vực'
                  className={`w-full rounded-lg border px-3 py-2 text-sm bg-white text-[#111827] placeholder:text-[#D1D5DB] outline-none focus:bg-white focus:ring-2 transition-all ${isState.errInputCode
                    ? 'border-red-400 focus:ring-red-400/10'
                    : 'border-[#E5E7EB] focus:border-[#3B82F6] focus:ring-[#3B82F6]/10'
                    }`}
                />
                {isState.errInputCode && (
                  <p className='mt-1 text-[11px] text-red-500'>Vui lòng nhập mã khu vực</p>
                )}
              </div>
              <div>
                <label className='block text-xs font-medium text-[#6B7280] mb-1.5'>
                  Tên khu vực <span className='text-red-500'>*</span>
                </label>
                <input
                  value={isState.name}
                  onChange={e => queryState({ name: e.target.value })}
                  type='text'
                  placeholder='Nhập tên khu vực'
                  className={`w-full rounded-lg border px-3 py-2 text-sm bg-white text-[#111827] placeholder:text-[#D1D5DB] outline-none focus:bg-white focus:ring-2 transition-all ${isState.errInputName
                    ? 'border-red-400 focus:ring-red-400/10'
                    : 'border-[#E5E7EB] focus:border-[#3B82F6] focus:ring-[#3B82F6]/10'
                    }`}
                />
                {isState.errInputName && (
                  <p className='mt-1 text-[11px] text-red-500'>Vui lòng nhập tên khu vực</p>
                )}
              </div>
            </div>

            {/* Địa chỉ trong khung */}
            <div className='rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3 flex flex-col gap-3'>
              <p className='text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-widest'>Địa chỉ</p>

              <div>
                <label className='block text-xs font-medium text-[#6B7280] mb-1.5'>Tỉnh / Thành phố</label>
                <Select
                  placeholder='Chọn tỉnh / thành phố'
                  options={listProvince}
                  isSearchable
                  isClearable
                  value={isState.valueProvince}
                  onChange={e => queryState({ valueProvince: e, valueDistrict: null, valueWard: null })}
                  noOptionsMessage={() => 'Không có dữ liệu'}
                  menuPortalTarget={document.body}
                  styles={selectStyles}
                  className='w-full text-sm'
                />
              </div>

              <div>
                <label className='block text-xs font-medium text-[#6B7280] mb-1.5'>Phường / Xã</label>
                <Select
                  placeholder='Chọn phường / xã'
                  options={listWard}
                  isSearchable
                  isClearable
                  isDisabled={!isState.valueProvince}
                  value={isState.valueWard}
                  onChange={e => queryState({ valueWard: e })}
                  noOptionsMessage={() => 'Không có dữ liệu'}
                  menuPortalTarget={document.body}
                  styles={selectStyles}
                  className='w-full text-sm'
                />
              </div>
            </div>

            {/* Mô tả */}
            <div>
              <label className='block text-xs font-medium text-[#6B7280] mb-1.5'>Mô tả</label>
              <textarea
                value={isState.description}
                onChange={e => queryState({ description: e.target.value })}
                placeholder='Nhập mô tả khu vực...'
                rows={3}
                className='w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#D1D5DB] outline-none focus:border-[#3B82F6] focus:bg-white focus:ring-2 focus:ring-[#3B82F6]/10 transition-all resize-none'
              />
            </div>

            {/* Nút hành động */}
            <div className='flex items-center justify-end gap-2 pt-2 border-t border-[#F3F4F6]'>
              <button
                type='button'
                onClick={() => sIsState(initialState)}
                className='rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#F3F4F6] transition-all'
              >
                {props.dataLang?.branch_popup_exit || 'Đóng'}
              </button>
              <button
                type='submit'
                className='rounded-lg bg-[#003DA0] px-5 py-2 text-sm font-medium text-white hover:bg-[#0052CC] active:scale-95 transition-all shadow-sm'
              >
                {props.dataLang?.branch_popup_save || 'Lưu'}
              </button>
            </div>

          </div>
        </form>
      </div>
    </PopupCustom>
  );
};

export default PopupCustomerRegion;

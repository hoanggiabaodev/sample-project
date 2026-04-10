import apiArea from '@/Api/apiClients/area/apiArea';
import { ButtonDelete } from '@/components/UI/button/buttonDelete';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import NoData from '@/components/UI/noData/nodata';
import PopupCustom from '@/components/UI/popup';
import SelectSearch from '@/components/common/orderManagement/SelectSearch';
import { CheckThinIcon } from '@/components/icons';
import useToast from '@/hooks/useToast';
import { useGetListStaffs } from '@/managers/api/productions-order/comment/useGetListStaffs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useManagersByRegion } from '../hooks/useGroupClientList';

const PopupRegionStaff = ({ open, onClose, regionId }) => {
  const isShow = useToast();
  const queryClient = useQueryClient();

  const [selectedStaffs, setSelectedStaffs] = useState([]);

  // Load nhân viên hiện tại của khu vực
  const { data: existingManagers = [], isLoading: loadingManagers } = useManagersByRegion(regionId, open);

  // Init selectedStaffs từ API khi mở popup
  useEffect(() => {
    if (!open || loadingManagers) return;
    setSelectedStaffs(
      existingManagers.map(m => ({
        value: m.staffid,
        label: m.staff_full_name || '',
        avatar: m.profile_image || null,
      }))
    );
  }, [open, existingManagers, loadingManagers]);

  const { data: staffList = [] } = useGetListStaffs({ enabled: open });

  const staffOptions = staffList.map(s => ({
    value: s.staffid,
    label: s.full_name || '',
    avatar: s.profile_image || null,
  }));

  const handleChangeSelect = (options) => {
    setSelectedStaffs(options || []);
  };

  const handleRemoveStaff = (staff) => {
    setSelectedStaffs(prev => prev.filter(s => s.value !== staff.value));
  };

  const { mutate: batchAssign, isPending: isSaving } = useMutation({
    mutationFn: (data) => apiArea.apiBatchAssignManager({ data }),
    onSuccess: ({ isSuccess, message }) => {
      if (isSuccess) {
        isShow('success', message || 'Lưu thành công');
        queryClient.invalidateQueries({ queryKey: ['api_area_client_list'] });
        onClose?.();
      } else {
        isShow('error', message || 'Lưu thất bại');
      }
    },
    onError: () => isShow('error', 'Có lỗi xảy ra, vui lòng thử lại'),
  });

  const handleSave = () => {
    batchAssign({
      customer_region_id: regionId,
      managers: selectedStaffs.map(s => ({ staff_id: Number(s.value) })),
    });
  };

  return (
    <PopupCustom title=' Danh Sách Nhân Viên Phụ Trách' open={open || false} onClose={onClose} lockScroll={true} closeOnDocumentClick={false}>
      <div className='pt-2 w-[554px] relative flex flex-col gap-4 overflow-hidden'>
        {/* Select tìm kiếm nhân viên */}
        <div className='relative'>
          <SelectSearch
            options={staffOptions}
            value={selectedStaffs}
            onChange={handleChangeSelect}
            placeholder='Tìm nhân viên...'
            multiple={true}
            showCheckbox={true}
            showSelectedCount={true}
            lableSelectAll='Chọn tất cả'
            formatOptionLabel={(option) => (
              <div className='flex items-center gap-2'>
                {option.avatar ? (
                  <img src={option.avatar} alt='' className='size-7 rounded-full object-cover' />
                ) : (
                  <div className='size-7 rounded-full bg-[#003DA0]/10 flex items-center justify-center text-[#003DA0] text-xs font-semibold'>
                    {option.label?.charAt(0)?.toUpperCase()}
                  </div>
                )}
                <span className='text-sm text-[#111827]'>{option.label}</span>
              </div>
            )}
          />
        </div>

        {/* Content */}
        <div className='flex-1 flex flex-col gap-1 overflow-hidden h-full'>
          {/* Table Header */}
          <div className='flex items-center border-b border-[#E7EAEE] pb-1'>
            <div className='flex-1'>
              <span className='text-[14px] font-semibold leading-[20px] text-[#9295A4]'>Nhân viên</span>
            </div>
            <div className='flex-1 text-end'>
              <span className='text-[14px] font-semibold leading-[20px] text-[#9295A4]'>Tác vụ</span>
            </div>
          </div>

          {/* Danh sách */}
          <Customscrollbar className='h-[280px] overflow-y-auto'>
            {selectedStaffs.length === 0 ? (
              <div className='flex flex-col items-center justify-center gap-2 py-4'>
                <NoData type='person' />
              </div>
            ) : (
              <div className='divide-y divide-[#E7EAEE]'>
                {selectedStaffs.map((person, index) => (
                  <div key={`${person.value}_${index}`} className='flex items-center justify-between py-4 gap-4 hover:bg-[#F9FAFB] px-2'>
                    <div className='flex items-center gap-3'>
                      {person.avatar ? (
                        <img src={person.avatar} alt='' className='size-10 rounded-full object-cover' />
                      ) : (
                        <div className='size-10 rounded-full bg-[#003DA0]/10 flex items-center justify-center text-[#003DA0] text-sm font-semibold'>
                          {person.label?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                      <span className='text-sm font-medium text-[#101828]'>{person.label}</span>
                    </div>
                    <ButtonDelete onClick={() => handleRemoveStaff(person)} />
                  </div>
                ))}
              </div>
            )}
          </Customscrollbar>

          {/* Nút lưu */}
          <div className='flex items-center justify-center gap-4 pt-2'>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`flex items-center gap-4 bg-[#0375F3] text-white px-7 py-3 rounded-[8px] font-medium transition-colors ${isSaving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#0375F3]/90 cursor-pointer'}`}
            >
              {isSaving ? (
                <span className='flex items-center gap-2'>
                  <span className='inline-block h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin' />
                  <span>Đang lưu...</span>
                </span>
              ) : (
                <>
                  <CheckThinIcon className='size-5' />
                  <span>Lưu</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </PopupCustom>
  );
};

export default PopupRegionStaff;

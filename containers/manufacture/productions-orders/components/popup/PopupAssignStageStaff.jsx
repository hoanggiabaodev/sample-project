import { CalendarIcon, CaretDownIcon, UserPlusIcon } from '@/components/icons';
import CloseXIcon from '@/components/icons/common/CloseXIcon';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { AvatarStack } from '@/components/UI/common/user';
import PopupCustom from '@/components/UI/popup';
import { IMAGES } from '@/constants/images';
import useToast from '@/hooks/useToast';
import { useFinishedStages, useLookupStaffs, useSavePomStagesBatchDetail } from '@/managers/api/piecework-wage/useImportOutput';
import { Lexend_Deca } from '@next/font/google';
import { ConfigProvider, DatePicker } from 'antd';
import viVN from 'antd/lib/locale/vi_VN';
import dayjs from 'dayjs';
import { motion } from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';
import ResponsiblePersonComboBox from './ResponsiblePersonComboBox';

const deca = Lexend_Deca({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

const parseStageDate = value => {
  if (!value) return null;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.toDate() : null;
};

const transformStageStaff = stage => {
  const result = [];

  (stage?.staffs || []).forEach(staff => {
    if (!staff?.staff_id) return;
    result.push({
      id: String(staff.staff_id),
      name: staff.full_name || 'Không tên',
      avatarUrl: staff.profile_image || '',
      type: 'staff',
    });
  });

  (stage?.group_members || []).forEach(group => {
    if (!group?.id) return;
    result.push({
      id: `group_${group.id}`,
      name: group.name || 'Nhóm',
      avatarUrl: IMAGES.groupUser,
      type: 'group',
    });
  });

  return result;
};

const PopupAssignStageStaff = ({ open, onClose, poId, poCode, productCount = 0, branchId, onSuccess }) => {
  const showToast = useToast();
  const [rows, setRows] = useState([]);
  const [openComboRowId, setOpenComboRowId] = useState(null);
  const [errors, setErrors] = useState({});
  const wasOpenRef = useRef(false);

  const {
    data: finishedStagesRes,
    isLoading: isLoadingStages,
    refetch: refetchFinishedStages,
  } = useFinishedStages(
    { po_id: poId },
    { enabled: Boolean(open && poId) }
  );
  const { data: listStaffs } = useLookupStaffs({}, { enabled: Boolean(open) });
  const { mutateAsync: savePomStagesBatchDetail, isPending: isSaving } = useSavePomStagesBatchDetail();

  const staffOptions = React.useMemo(() => {
    const map = new Map();
    const staffs = listStaffs?.staffs || [];
    staffs.forEach(staff => {
      if (staff?.staffid && staff?.full_name) {
        const id = String(staff.staffid);
        map.set(id, {
          id,
          name: staff.full_name,
          avatarUrl: staff.profile_image || '',
        });
      }
    });
    rows.forEach(r => {
      (r.selectedStaff || []).forEach(s => {
        if (s?.id && !map.has(String(s.id))) {
          map.set(String(s.id), s);
        }
      });
    });
    return Array.from(map.values());
  }, [listStaffs, rows]);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }

    if (finishedStagesRes && !wasOpenRef.current) {
      const rawStages = finishedStagesRes?.data?.stages || [];
      const normalizedRows = rawStages.map(stage => {
        const assigned = transformStageStaff(stage);
        let selectedStaff = assigned;

        // Chỉ bắt mặc định nhân viên từ stage_groups nếu công đoạn chưa có nhân viên được phân công
        if (assigned.length === 0 && Array.isArray(stage.stage_groups) && stage.stage_groups.length > 0) {
          const defaultMap = new Map();
          stage.stage_groups.forEach(group => {
            (group?.staffs || []).forEach(s => {
              const sid = String(s?.staffid || s?.id || '');
              if (sid && !defaultMap.has(sid)) {
                defaultMap.set(sid, {
                  id: sid,
                  name: s?.full_name || s?.name || '',
                  avatarUrl: s?.profile_image || '',
                });
              }
            });
          });
          selectedStaff = Array.from(defaultMap.values());
        }

        const stageGroups = Array.isArray(stage.stage_groups)
          ? stage.stage_groups.map(g => g?.name).filter(Boolean).join(', ')
          : '';

        return {
          id: String(stage.stage_id),
          stageName: stage.stage_name || '-',
          stageGroups,
          isProduct: Number(stage.is_product) === 1,
          isCompleted: Number(stage.active) === 1,
          hadInitialStaff: selectedStaff.length > 0,
          selectedStaff,
          startDate: parseStageDate(stage.staffs?.[0]?.start_date),
          endDate: parseStageDate(stage.staffs?.[0]?.end_date),
        };
      });
      setRows(normalizedRows);
      setErrors({});
      setOpenComboRowId(null);
      wasOpenRef.current = true;
    }
  }, [open, finishedStagesRes]);

  const handleSave = async () => {
    if (isSaving) return;

    if (!poId) {
      onClose?.();
      return;
    }

    const nextErrors = {};
    rows.forEach(row => {
      if (row.isCompleted) return;
      const hasStaff = (row.selectedStaff || []).length > 0;
      if (!hasStaff) return;

      if (!row.startDate || !row.endDate) {
        nextErrors[row.id] = {
          startDate: !row.startDate,
          endDate: !row.endDate,
        };
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('error', 'Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc cho công đoạn đã chọn nhân viên');
      return;
    }

    setErrors({});

    const payloads = rows
      .map(row => {
        if (row.isCompleted) return null;

        const staff_ids = [];
        const group_ids = [];

        (row.selectedStaff || []).forEach(person => {
          const personId = String(person.id || '');
          const isGroup = person.type === 'group' || personId.startsWith('group_');

          if (isGroup) {
            const numId = Number(personId.replace('group_', ''));
            if (Number.isFinite(numId)) {
              group_ids.push(numId);
            }
          } else {
            const numId = Number(personId);
            if (Number.isFinite(numId)) {
              staff_ids.push(numId);
            }
          }
        });

        if (!staff_ids.length && !group_ids.length && !row.hadInitialStaff) return null;

        return {
          po_id: Number(poId),
          stage_id: Number(row.id),
          staff_ids,
          ...(branchId ? { branch_id: branchId } : {}),
          ...(group_ids.length > 0 ? { group_ids } : {}),
          date_start: row.startDate ? dayjs(row.startDate).format('DD/MM/YYYY HH:mm') : null,
          date_end: row.endDate ? dayjs(row.endDate).format('DD/MM/YYYY HH:mm') : null,
        };
      })
      .filter(Boolean);

    if (!payloads.length) {
      onClose?.();
      return;
    }

    try {
      const res = await savePomStagesBatchDetail(payloads);
      if (res?.isSuccess) {
        refetchFinishedStages?.();
        onSuccess?.();
        onClose?.();
      }
    } catch (error) {
      showToast('error', 'Không thể lưu người phụ trách');
    }
  };

  const notifyStageCompleted = () => {
    showToast('error', 'Công đoạn đã hoàn thành, không thể chỉnh sửa');
  };

  const handleUpdateRow = (rowId, field, value) => {
    setRows(prev =>
      prev.map(row => {
        if (row.id !== rowId || row.isCompleted) return row;

        if (field === 'startDate' && value && row.endDate && value > row.endDate) {
          return { ...row, startDate: value, endDate: value };
        }

        return { ...row, [field]: value };
      })
    );

    setErrors(prev => {
      if (!prev[rowId]) return prev;
      const next = { ...prev };
      if (field === 'selectedStaff' && (!value || value.length === 0)) {
        delete next[rowId];
        return next;
      }
      if (field === 'startDate' || field === 'endDate') {
        next[rowId] = {
          ...next[rowId],
          [field]: !value,
          ...(field === 'startDate' && value ? { endDate: next[rowId]?.endDate && false } : {}),
        };
        if (!next[rowId].startDate && !next[rowId].endDate) {
          delete next[rowId];
        }
      }
      return next;
    });
  };

  return (
    <PopupCustom
      title=''
      open={open}
      onClose={onClose}
      lockScroll={true}
      closeOnDocumentClick={false}
      className='popup-assign-stage-staff'
      type='popupAssignStageStaff'
      classNameModeltime='!p-0 !rounded-2xl !w-[1000px]'
    >
      <div className={`${deca.className} bg-white rounded-2xl flex flex-col overflow-hidden`}>
        {/* Header */}
        <div className='flex items-start justify-between px-6 pt-5 pb-4 border-b border-[#E4E7EC]'>
          <div className='flex flex-col gap-1 pr-4'>
            <h2 className='text-lg font-bold text-[#101828]'>
              Phân công nhân viên theo công đoạn
            </h2>
            <div className='flex flex-wrap items-center gap-2 text-xs text-[#667085]'>
              <span className='font-semibold text-[#0F4F9E]'>
                Tất cả thành phẩm{productCount > 0 ? ` (${productCount})` : ''}
              </span>
              {poCode ? (
                <span className='px-2 py-0.5 rounded bg-[#EBF5FF] text-[#3276FA] font-medium'>
                  {poCode}
                </span>
              ) : null}
            </div>
          </div>

          <motion.button
            type='button'
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300 }}
            onClick={onClose}
            className='flex items-center justify-center w-7 h-7 rounded-full hover:opacity-80 transition-opacity shrink-0'
          >
            <CloseXIcon className='size-full' />
          </motion.button>
        </div>

        {/* Table */}
        <div className='px-6 py-4'>
          <ConfigProvider locale={viVN}>
            <Customscrollbar className='max-h-[420px] border border-[#E4E7EC] rounded-lg overflow-hidden'>
              <table className='w-full border-collapse min-w-[840px]'>
                <thead className='sticky top-0 z-20 bg-[#F4F8FE]'>
                  <tr>
                    <th className='w-[220px] px-4 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                      Công đoạn
                    </th>
                    <th className='w-[180px] px-4 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                      Nhóm/ Tổ
                    </th>
                    <th className='min-w-[240px] px-4 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                      Nhân viên
                    </th>
                    <th className='w-[195px] px-4 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                      Ngày bắt đầu
                    </th>
                    <th className='w-[195px] px-4 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-[#D7E6FA]'>
                      Ngày kết thúc
                    </th>
                  </tr>
                </thead>

                <tbody className='divide-y divide-[#E4E7EC] bg-white'>
                  {isLoadingStages ? (
                    <tr>
                      <td colSpan={5} className='px-4 py-8 text-center text-sm text-[#9295A4]'>
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className='px-4 py-8 text-center text-sm text-[#9295A4]'>
                        Không có công đoạn nào
                      </td>
                    </tr>
                  ) : rows.map((row, index) => (
                    <tr
                      key={row.id}
                      className={
                        row.isCompleted
                          ? 'bg-[#F2F4F7] text-[#667085]'
                          : 'hover:bg-[#F8FBFF] transition-colors'
                      }
                    >
                      {/* Cột 1: Tên công đoạn */}
                      <td className='px-4 py-3 border-r border-[#E4E7EC] align-middle'>
                        <div className='flex items-center gap-2.5'>
                          <span
                            className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-semibold shrink-0 ${
                              row.isProduct
                                ? 'bg-[#FFF9D8] text-[#8A6500]'
                                : 'bg-[#EBF5FF] text-[#0F4F9E]'
                            }`}
                          >
                            {index + 1}
                          </span>
                          <div className='flex flex-col items-start gap-0.5 min-w-0'>
                            <span
                              className={`text-sm font-medium ${
                                row.isCompleted ? 'text-[#667085]' : 'text-[#141522]'
                              }`}
                            >
                              {row.stageName}
                            </span>
                            {row.isCompleted ? (
                              <span className='px-1.5 py-0.5 rounded bg-[#ECFDF3] text-[#027A48] text-[10px] font-medium'>
                                Đã hoàn thành
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      {/* Cột 2: Nhóm/ Tổ */}
                      <td className='px-4 py-3 border-r border-[#E4E7EC] align-middle'>
                        <span className='text-sm text-[#344054]'>
                          {row.stageGroups || '-'}
                        </span>
                      </td>

                      {/* Cột 2: Chọn nhân viên */}
                      <td className='px-3 py-2.5 border-r border-[#E4E7EC] align-middle'>
                        <ResponsiblePersonComboBox
                          open={!row.isCompleted && openComboRowId === row.id}
                          onClose={() => setOpenComboRowId(null)}
                          onConfirm={newSelected => {
                            handleUpdateRow(row.id, 'selectedStaff', newSelected || []);
                          }}
                          selected={row.selectedStaff}
                          data={staffOptions}
                          hideSelected={false}
                        >
                          <button
                            type='button'
                            onClick={() => {
                              if (row.isCompleted) {
                                notifyStageCompleted();
                                return;
                              }
                              setOpenComboRowId(prev => (prev === row.id ? null : row.id));
                            }}
                            className={`w-full min-h-[38px] px-2.5 py-1 rounded-lg border flex items-center justify-between gap-2 transition-colors ${
                              row.isCompleted
                                ? 'border-[#E4E7EC] bg-[#F9FAFB] cursor-not-allowed opacity-80'
                                : openComboRowId === row.id
                                  ? 'border-[#0F4F9E] bg-[#F8FBFF] cursor-pointer'
                                  : 'border-[#D0D5DD] hover:border-[#98A2B3] bg-white cursor-pointer'
                            }`}
                          >
                            {row.selectedStaff?.length > 0 ? (
                              <div className='flex items-center gap-2 min-w-0'>
                                <AvatarStack
                                  people={row.selectedStaff}
                                  size={26}
                                  className='!p-0 shrink-0'
                                />
                                <span className='text-xs text-[#344054] font-medium truncate'>
                                  {row.selectedStaff.length === 1
                                    ? row.selectedStaff[0].name
                                    : `${row.selectedStaff.length} nhân viên`}
                                </span>
                              </div>
                            ) : (
                              <div className='flex items-center gap-2 text-[#98A2B3] text-[13px]'>
                                <UserPlusIcon className='size-4 text-[#667085] shrink-0' />
                                <span>Chọn nhân viên...</span>
                              </div>
                            )}
                            <CaretDownIcon
                              className={`size-3.5 text-[#667085] shrink-0 transition-transform ${
                                openComboRowId === row.id ? 'rotate-180 text-[#0F4F9E]' : ''
                              }`}
                            />
                          </button>
                        </ResponsiblePersonComboBox>
                      </td>

                      {/* Cột 3: Ngày bắt đầu */}
                      <td className='px-3 py-2.5 border-r border-[#E4E7EC] align-middle'>
                        <div
                          onClick={row.isCompleted ? notifyStageCompleted : undefined}
                          className={`relative w-full custom-date-picker date-form ${
                            row.isCompleted ? 'cursor-not-allowed' : ''
                          }`}
                        >
                          <CalendarIcon className='size-4 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none' />
                          <DatePicker
                            value={row.startDate ? dayjs(row.startDate) : null}
                            onChange={date => handleUpdateRow(row.id, 'startDate', date ? date.toDate() : null)}
                            open={row.isCompleted ? false : undefined}
                            inputReadOnly={row.isCompleted}
                            format='DD/MM/YYYY HH:mm'
                            needConfirm={false}
                            showTime={{
                              defaultValue: dayjs('08:00', 'HH:mm'),
                              format: 'HH:mm',
                              minuteStep: 15,
                            }}
                            placeholder='Chọn ngày giờ'
                            suffixIcon={null}
                            allowClear={!row.isCompleted}
                            getPopupContainer={() => document.body}
                            popupClassName='!z-[9999]'
                            className={`w-full h-[38px] !pl-8 !pr-2.5 !rounded-lg !text-[13px] !shadow-none ${
                              row.isCompleted
                                ? 'pointer-events-none !bg-[#F9FAFB] !border-[#E4E7EC] opacity-80'
                                : errors[row.id]?.startDate
                                  ? '!border-[#EF4444] hover:!border-[#EF4444] focus:!border-[#EF4444]'
                                  : '!border-[#D0D5DD] hover:!border-[#98A2B3] focus:!border-[#0F4F9E]'
                            }`}
                          />
                        </div>
                      </td>

                      {/* Cột 4: Ngày kết thúc */}
                      <td className='px-3 py-2.5 align-middle'>
                        <div
                          onClick={row.isCompleted ? notifyStageCompleted : undefined}
                          className={`relative w-full custom-date-picker date-form ${
                            row.isCompleted ? 'cursor-not-allowed' : ''
                          }`}
                        >
                          <CalendarIcon className='size-4 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none' />
                          <DatePicker
                            value={row.endDate ? dayjs(row.endDate) : null}
                            onChange={date => handleUpdateRow(row.id, 'endDate', date ? date.toDate() : null)}
                            open={row.isCompleted ? false : undefined}
                            inputReadOnly={row.isCompleted}
                            disabledDate={current =>
                              row.startDate && current && current < dayjs(row.startDate).startOf('day')
                            }
                            format='DD/MM/YYYY HH:mm'
                            needConfirm={false}
                            showTime={{
                              defaultValue: dayjs('17:00', 'HH:mm'),
                              format: 'HH:mm',
                              minuteStep: 15,
                            }}
                            placeholder='Chọn ngày giờ'
                            suffixIcon={null}
                            allowClear={!row.isCompleted}
                            getPopupContainer={() => document.body}
                            popupClassName='!z-[9999]'
                            className={`w-full h-[38px] !pl-8 !pr-2.5 !rounded-lg !text-[13px] !shadow-none ${
                              row.isCompleted
                                ? 'pointer-events-none !bg-[#F9FAFB] !border-[#E4E7EC] opacity-80'
                                : errors[row.id]?.endDate
                                  ? '!border-[#EF4444] hover:!border-[#EF4444] focus:!border-[#EF4444]'
                                  : '!border-[#D0D5DD] hover:!border-[#98A2B3] focus:!border-[#0F4F9E]'
                            }`}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Customscrollbar>
          </ConfigProvider>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E4E7EC] bg-[#F9FAFB]'>
          <button
            type='button'
            onClick={onClose}
            className='h-9 px-4 rounded-lg border border-[#D0D5DD] bg-white hover:bg-[#F3F4F6] text-sm font-medium text-[#344054] transition-colors cursor-pointer'
          >
            Hủy
          </button>
          <button
            type='button'
            onClick={handleSave}
            disabled={isSaving}
            className={`h-9 px-5 rounded-lg bg-[#0375F3] text-sm font-medium text-white transition-colors ${
              isSaving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#0375F3]/90 cursor-pointer'
            }`}
          >
            {isSaving ? 'Đang lưu...' : 'Lưu phân công'}
          </button>
        </div>
      </div>
    </PopupCustom>
  );
};

export default PopupAssignStageStaff;


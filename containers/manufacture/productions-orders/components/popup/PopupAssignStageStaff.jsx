import { CalendarIcon, CaretDownIcon, UserPlusIcon } from '@/components/icons';
import CloseXIcon from '@/components/icons/common/CloseXIcon';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { AvatarStack } from '@/components/UI/common/user';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import PopupCustom from '@/components/UI/popup';
import { IMAGES } from '@/constants/images';
import useToast from '@/hooks/useToast';
import {
  useFinishedStagesByPoi,
  useLookupStaffs,
  usePoObjectsItems,
  useSavePomStagesBatchDetail,
} from '@/managers/api/piecework-wage/useImportOutput';
import { Lexend_Deca } from '@next/font/google';
import { ConfigProvider, DatePicker } from 'antd';
import viVN from 'antd/lib/locale/vi_VN';
import dayjs from 'dayjs';
import { motion } from 'framer-motion';
import { SearchNormal1 } from 'iconsax-react';
import React, { useEffect, useMemo, useState } from 'react';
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

const normalizePoObjects = res => {
  const data = res?.data ?? res ?? {};
  const rawObjects = data?.objects || data?.orders || data?.list_objects || [];
  const flatItems = data?.items || [];

  const normalizeItem = item => ({
    id: String(item?.poi_id ?? item?.id ?? ''),
    poiId: Number(item?.poi_id ?? item?.id),
    name: item?.item_name || item?.product_name || item?.name || '-',
    code: item?.item_code || item?.product_code || item?.code || '-',
    referenceNoDetail: item?.reference_no_detail || '',
    quantity: Number(item?.quantity ?? item?.total_quantity ?? item?.qty ?? 0),
    assignedStages: Number(
      item?.assigned_stages_count ?? item?.assigned_stages ?? item?.assigned_count ?? 0
    ),
    totalStages: Number(
      item?.total_stages_count ?? item?.total_stages ?? item?.stage_count ?? 0
    ),
  });

  if (Array.isArray(rawObjects) && rawObjects.length > 0) {
    const mappedObjects = rawObjects.map((obj, idx) => {
      const objId = String(obj?.id ?? obj?.object_id ?? obj?.order_id ?? `obj-${idx}`);
      const objItems = Array.isArray(obj?.items)
        ? obj.items.map(normalizeItem)
        : flatItems
            .filter(it => String(it?.object_id ?? it?.order_id ?? '') === objId)
            .map(normalizeItem);

      return {
        id: objId,
        code: obj?.reference_no || obj?.code || obj?.object_code || obj?.name || objId,
        items: objItems,
      };
    });

    const allItems =
      Array.isArray(flatItems) && flatItems.length > 0
        ? flatItems.map(normalizeItem)
        : mappedObjects.flatMap(o => o.items);

    return [
      {
        id: 'all',
        code: 'Tất cả',
        items: allItems,
      },
      ...mappedObjects,
    ];
  }

  if (Array.isArray(flatItems) && flatItems.length > 0) {
    return [
      {
        id: 'all',
        code: data?.object_code || 'Tất cả',
        items: flatItems.map(normalizeItem),
      },
    ];
  }

  return [];
};

const PopupAssignStageStaff = ({ open, onClose, poId, poCode, branchId, onSuccess }) => {
  const showToast = useToast();

  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedPoiId, setSelectedPoiId] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [openComboRowId, setOpenComboRowId] = useState(null);
  const [stagesByPoi, setStagesByPoi] = useState({});
  const [errors, setErrors] = useState({});

  const {
    data: poObjectsRes,
    isLoading: isLoadingObjects,
    refetch: refetchPoObjects,
  } = usePoObjectsItems(
    { po_id: poId },
    { enabled: Boolean(open && poId) }
  );

  const {
    data: finishedStagesRes,
    isLoading: isLoadingStages,
    refetch: refetchFinishedStages,
  } = useFinishedStagesByPoi(
    { po_id: poId, poi_id: selectedPoiId },
    { enabled: Boolean(open && poId && selectedPoiId) }
  );

  const { data: listStaffs } = useLookupStaffs({}, { enabled: Boolean(open) });
  const { mutateAsync: savePomStagesBatchDetail, isPending: isSaving } =
    useSavePomStagesBatchDetail();

  const orders = useMemo(() => normalizePoObjects(poObjectsRes), [poObjectsRes]);
  const displayPoCode =
    poObjectsRes?.data?.po?.reference_no ||
    poObjectsRes?.data?.po?.code ||
    poObjectsRes?.data?.po_code ||
    poCode ||
    '-';

  useEffect(() => {
    if (!open) {
      setSelectedOrderId('');
      setSelectedPoiId('');
      setItemSearch('');
      setOpenComboRowId(null);
      setStagesByPoi({});
      setErrors({});
    }
  }, [open]);

  // Tự động chọn đơn hàng & mặt hàng đầu tiên khi API trả về
  useEffect(() => {
    if (!open || orders.length === 0) return;

    const existingOrder = orders.find(o => o.id === selectedOrderId);
    const targetOrder = existingOrder || orders[0];
    if (!existingOrder) {
      setSelectedOrderId(targetOrder.id);
    }

    const targetItems = targetOrder?.items || [];
    const existingItem = targetItems.find(it => it.id === selectedPoiId);
    if (!existingItem) {
      setSelectedPoiId(targetItems[0]?.id || '');
    }
  }, [open, orders, selectedOrderId, selectedPoiId]);

  // Map công đoạn từ API khi chọn mặt hàng (nếu mặt hàng chưa được chỉnh sửa local)
  useEffect(() => {
    if (!open || !selectedPoiId || !finishedStagesRes) return;

    setStagesByPoi(prev => {
      const existing = prev[selectedPoiId];
      if (existing && existing.some(r => r.isDirty)) {
        return prev;
      }

      const rawStages = finishedStagesRes?.data?.stages || finishedStagesRes?.stages || [];
      const normalizedRows = rawStages.map(stage => {
        const assigned = transformStageStaff(stage);
        let selectedStaff = assigned;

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
          isDirty: false,
        };
      });

      return { ...prev, [selectedPoiId]: normalizedRows };
    });
    setOpenComboRowId(null);
  }, [open, selectedPoiId, finishedStagesRes]);

  const staffOptions = useMemo(() => {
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
    Object.values(stagesByPoi).forEach(rows => {
      rows.forEach(r => {
        (r.selectedStaff || []).forEach(s => {
          if (s?.id && !map.has(String(s.id))) {
            map.set(String(s.id), s);
          }
        });
      });
    });
    return Array.from(map.values());
  }, [listStaffs, stagesByPoi]);

  const orderOptions = useMemo(
    () => orders.map(o => ({ value: o.id, label: o.code })),
    [orders]
  );

  const selectedOrderOption = useMemo(
    () => orderOptions.find(o => o.value === selectedOrderId) || null,
    [orderOptions, selectedOrderId]
  );

  const currentOrder = useMemo(
    () => orders.find(o => o.id === selectedOrderId) || orders[0],
    [orders, selectedOrderId]
  );

  const allItems = currentOrder?.items || [];
  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      item =>
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        (item.referenceNoDetail || '').toLowerCase().includes(q)
    );
  }, [allItems, itemSearch]);

  const currentItem = useMemo(
    () => allItems.find(item => item.id === selectedPoiId) || allItems[0],
    [allItems, selectedPoiId]
  );

  const currentStages = stagesByPoi[currentItem?.id] || [];
  const assignedCount = currentStages.filter(s => (s.selectedStaff || []).length > 0).length;
  const totalStageCount = currentStages.length;

  const handleOrderChange = newOrderId => {
    setSelectedOrderId(newOrderId || '');
    const nextOrder = orders.find(o => o.id === newOrderId);
    setSelectedPoiId(nextOrder?.items?.[0]?.id || '');
    setOpenComboRowId(null);
  };

  const handleSelectItem = itemId => {
    setSelectedPoiId(itemId);
    setOpenComboRowId(null);
  };

  const notifyStageCompleted = () => {
    showToast('error', 'Công đoạn đã hoàn thành, không thể chỉnh sửa');
  };

  const handleUpdateStage = (stageId, field, value) => {
    if (!currentItem?.id) return;
    const poiKey = currentItem.id;

    setStagesByPoi(prev => ({
      ...prev,
      [poiKey]: (prev[poiKey] || []).map(row => {
        if (row.id !== stageId || row.isCompleted) return row;

        if (field === 'startDate' && value && row.endDate && value > row.endDate) {
          return { ...row, startDate: value, endDate: value, isDirty: true };
        }

        return { ...row, [field]: value, isDirty: true };
      }),
    }));

    const errKey = `${poiKey}_${stageId}`;
    setErrors(prev => {
      if (!prev[errKey]) return prev;
      const next = { ...prev };
      if (field === 'selectedStaff' && (!value || value.length === 0)) {
        delete next[errKey];
        return next;
      }
      if (field === 'startDate' || field === 'endDate') {
        next[errKey] = {
          ...next[errKey],
          [field]: !value,
          ...(field === 'startDate' && value ? { endDate: false } : {}),
        };
        if (!next[errKey].startDate && !next[errKey].endDate) {
          delete next[errKey];
        }
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (isSaving) return;

    if (!poId) {
      onClose?.();
      return;
    }

    const nextErrors = {};
    const itemsPayload = [];
    let firstErrorPoiKey = null;

    Object.entries(stagesByPoi).forEach(([poiKey, rows]) => {
      rows.forEach(row => {
        if (row.isCompleted) return;

        const hasStaff = (row.selectedStaff || []).length > 0;
        if (hasStaff && (!row.startDate || !row.endDate)) {
          nextErrors[`${poiKey}_${row.id}`] = {
            startDate: !row.startDate,
            endDate: !row.endDate,
          };
          if (!firstErrorPoiKey) firstErrorPoiKey = poiKey;
          return;
        }

        if (!row.isDirty) return;

        const staff_ids = [];
        const group_ids = [];

        (row.selectedStaff || []).forEach(person => {
          const personId = String(person.id || '');
          const isGroup = person.type === 'group' || personId.startsWith('group_');

          if (isGroup) {
            const numId = Number(personId.replace('group_', ''));
            if (Number.isFinite(numId)) group_ids.push(numId);
          } else {
            const numId = Number(personId);
            if (Number.isFinite(numId)) staff_ids.push(numId);
          }
        });

        itemsPayload.push({
          po_id: Number(poId),
          poi_id: Number(poiKey),
          stage_id: Number(row.id),
          staff_ids,
          ...(branchId ? { branch_id: branchId } : {}),
          ...(group_ids.length > 0 ? { group_ids } : {}),
          date_start: row.startDate ? dayjs(row.startDate).format('DD/MM/YYYY HH:mm') : null,
          date_end: row.endDate ? dayjs(row.endDate).format('DD/MM/YYYY HH:mm') : null,
        });
      });
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (firstErrorPoiKey && firstErrorPoiKey !== selectedPoiId) {
        setSelectedPoiId(firstErrorPoiKey);
      }
      showToast(
        'error',
        'Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc cho công đoạn đã chọn nhân viên'
      );
      return;
    }

    setErrors({});

    if (itemsPayload.length === 0) {
      showToast('warning', 'Chưa có thay đổi nào để lưu');
      return;
    }

    try {
      const res = await savePomStagesBatchDetail({ items: itemsPayload });
      if (res?.isSuccess) {
        setStagesByPoi(prev => {
          const next = {};
          Object.entries(prev).forEach(([poiKey, rows]) => {
            next[poiKey] = rows.map(row => ({ ...row, isDirty: false }));
          });
          return next;
        });
        refetchPoObjects?.();
        refetchFinishedStages?.();
        onSuccess?.();
      }
    } catch (error) {
      showToast('error', 'Không thể lưu người phụ trách');
    }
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
      classNameModeltime='!p-0 !rounded-2xl !w-[1320px] max-w-[96vw]'
    >
      <div className={`${deca.className} bg-white rounded-2xl flex flex-col overflow-hidden max-h-[90vh]`}>
        {/* Header */}
        <div className='px-6 pt-5 pb-4 border-b border-[#E4E7EC]'>
          <div className='flex items-center justify-between gap-4'>
            <h2 className='text-lg font-bold text-[#101828]'>
              Phân công nhân viên theo công đoạn
            </h2>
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

          {/* Filters: Lệnh sản xuất & Đơn hàng */}
          <div className='mt-3 flex flex-wrap items-center gap-6'>
            <div className='flex items-center gap-2.5'>
              <span className='text-sm font-medium text-[#344054] whitespace-nowrap'>
                Lệnh sản xuất:
              </span>
              <span className='px-2.5 py-1 rounded-md bg-[#EBF5FF] text-[#0F4F9E] text-sm font-semibold'>
                {displayPoCode}
              </span>
            </div>

            <div className='flex items-center gap-2.5'>
              <label className='text-sm font-medium text-[#344054] whitespace-nowrap'>
                Đơn hàng
              </label>
              <div className='w-[230px]'>
                <SelectComponent
                  options={orderOptions}
                  value={selectedOrderOption}
                  onChange={opt => handleOrderChange(opt?.value)}
                  placeholder='Chọn đơn hàng...'
                  isSearchable={true}
                  isClearable={false}
                  className='w-full'
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-column Body */}
        <div className='p-4 bg-[#F8FAFC] flex-1 min-h-0 flex gap-4 overflow-hidden'>
          {/* Left Sidebar: Danh sách mặt hàng */}
          <div className='w-[260px] shrink-0 bg-white border border-[#E4E7EC] rounded-xl p-3 flex flex-col min-h-0'>
            <h3 className='text-sm font-semibold text-[#0F4F9E] mb-2.5'>
              Danh sách mặt hàng ({allItems.length})
            </h3>

            <div className='relative mb-3'>
              <SearchNormal1 className='size-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none' />
              <input
                type='text'
                value={itemSearch}
                onChange={e => setItemSearch(e.target.value)}
                placeholder='Tìm kiếm mặt hàng...'
                className='w-full h-9 pl-9 pr-3 rounded-lg border border-[#D0D5DD] text-xs text-[#101828] placeholder:text-[#98A2B3] outline-none focus:border-[#0375F3]'
              />
            </div>

            <Customscrollbar className='flex-1 min-h-0 max-h-[380px] pr-1'>
              <div className='space-y-2.5'>
                {isLoadingObjects ? (
                  <div className='py-8 text-center text-xs text-[#98A2B3]'>
                    Đang tải mặt hàng...
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className='py-8 text-center text-xs text-[#98A2B3]'>
                    Không tìm thấy mặt hàng
                  </div>
                ) : (
                  filteredItems.map(item => {
                    const isSelected = item.id === currentItem?.id;
                    const localRows = stagesByPoi[item.id];
                    const itemAssigned = localRows
                      ? localRows.filter(s => (s.selectedStaff || []).length > 0).length
                      : item.assignedStages;
                    const itemTotal = localRows ? localRows.length : item.totalStages;

                    return (
                      <button
                        key={item.id}
                        type='button'
                        onClick={() => handleSelectItem(item.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-[#EBF4FF] border-[#60A5FA] shadow-xs'
                            : 'bg-white border-[#E4E7EC] hover:border-[#BFDBFE] hover:bg-[#F8FBFF]'
                        }`}
                      >
                        <div className='text-sm font-semibold text-[#101828] leading-snug'>
                          {item.name}
                        </div>
                        <div className='mt-1 text-xs text-[#667085]'>
                          {item.code} &nbsp;|&nbsp; SL: {item.quantity}
                        </div>
                        {item.referenceNoDetail && (
                          <div className='mt-1 text-[11px] font-medium text-[#0F4F9E]'>
                            {item.referenceNoDetail}
                          </div>
                        )}
                        {itemTotal > 0 && (
                          <div className='mt-2'>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                itemAssigned > 0 || isSelected
                                  ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                                  : 'bg-[#F2F4F7] text-[#475467]'
                              }`}
                            >
                              {itemAssigned}/{itemTotal} công đoạn
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </Customscrollbar>
          </div>

          {/* Right Panel: Bảng công đoạn theo mặt hàng */}
          <div className='flex-1 min-w-0 bg-white border border-[#E4E7EC] rounded-xl flex flex-col overflow-hidden'>
            <div className='px-4 py-3 border-b border-[#E4E7EC] flex items-center justify-between gap-3'>
              <h3 className='text-base font-bold text-[#101828]'>
                {currentItem?.name || '-'}
              </h3>
            </div>

            <ConfigProvider locale={viVN}>
              <Customscrollbar className='flex-1 min-h-0 max-h-[410px]'>
                <table className='w-full border-collapse min-w-[780px]'>
                  <thead className='sticky top-0 z-20 bg-[#F4F8FE]'>
                    <tr>
                      <th className='w-[195px] px-3 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                        Công đoạn
                      </th>
                      <th className='w-[115px] px-3 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                        Nhóm/ Tổ
                      </th>
                      <th className='min-w-[220px] px-3 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                        Nhân viên
                      </th>
                      <th className='w-[195px] px-3 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-r border-[#D7E6FA]'>
                        Ngày bắt đầu
                      </th>
                      <th className='w-[195px] px-3 py-3 text-left text-xs font-semibold text-[#0F4F9E] border-b border-[#D7E6FA]'>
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
                    ) : currentStages.length === 0 ? (
                      <tr>
                        <td colSpan={5} className='px-4 py-8 text-center text-sm text-[#9295A4]'>
                          Không có công đoạn nào
                        </td>
                      </tr>
                    ) : (
                      currentStages.map((row, index) => {
                        const rowError = errors[`${currentItem?.id}_${row.id}`];
                        return (
                          <tr
                            key={row.id}
                            className={
                              row.isCompleted
                                ? 'bg-[#F2F4F7] text-[#667085]'
                                : 'hover:bg-[#F8FBFF] transition-colors'
                            }
                          >
                            {/* Công đoạn */}
                            <td className='px-3 py-3 border-r border-[#E4E7EC] align-middle'>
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

                            {/* Nhóm/ Tổ */}
                            <td className='px-3 py-3 border-r border-[#E4E7EC] align-middle'>
                              <span className='text-sm text-[#344054]'>
                                {row.stageGroups || '-'}
                              </span>
                            </td>

                            {/* Nhân viên */}
                            <td className='px-2.5 py-2.5 border-r border-[#E4E7EC] align-middle'>
                              <ResponsiblePersonComboBox
                                open={!row.isCompleted && openComboRowId === row.id}
                                onClose={() => setOpenComboRowId(null)}
                                onConfirm={newSelected => {
                                  handleUpdateStage(row.id, 'selectedStaff', newSelected || []);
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

                            {/* Ngày bắt đầu */}
                            <td className='px-2.5 py-2.5 border-r border-[#E4E7EC] align-middle'>
                              <div
                                onClick={row.isCompleted ? notifyStageCompleted : undefined}
                                className={`relative w-full custom-date-picker date-form ${
                                  row.isCompleted ? 'cursor-not-allowed' : ''
                                }`}
                              >
                                <CalendarIcon className='size-4 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none' />
                                <DatePicker
                                  value={row.startDate ? dayjs(row.startDate) : null}
                                  onChange={date =>
                                    handleUpdateStage(
                                      row.id,
                                      'startDate',
                                      date ? date.toDate() : null
                                    )
                                  }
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
                                  className={`w-full h-[38px] !pl-8 !pr-1.5 !rounded-lg !text-[13px] !shadow-none ${
                                    row.isCompleted
                                      ? 'pointer-events-none !bg-[#F9FAFB] !border-[#E4E7EC] opacity-80'
                                      : rowError?.startDate
                                        ? '!border-[#EF4444] hover:!border-[#EF4444] focus:!border-[#EF4444]'
                                        : '!border-[#D0D5DD] hover:!border-[#98A2B3] focus:!border-[#0F4F9E]'
                                  }`}
                                />
                              </div>
                            </td>

                            {/* Ngày kết thúc */}
                            <td className='px-2.5 py-2.5 align-middle'>
                              <div
                                onClick={row.isCompleted ? notifyStageCompleted : undefined}
                                className={`relative w-full custom-date-picker date-form ${
                                  row.isCompleted ? 'cursor-not-allowed' : ''
                                }`}
                              >
                                <CalendarIcon className='size-4 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none' />
                                <DatePicker
                                  value={row.endDate ? dayjs(row.endDate) : null}
                                  onChange={date =>
                                    handleUpdateStage(
                                      row.id,
                                      'endDate',
                                      date ? date.toDate() : null
                                    )
                                  }
                                  open={row.isCompleted ? false : undefined}
                                  inputReadOnly={row.isCompleted}
                                  disabledDate={current =>
                                    row.startDate &&
                                    current &&
                                    current < dayjs(row.startDate).startOf('day')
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
                                  className={`w-full h-[38px] !pl-8 !pr-1.5 !rounded-lg !text-[13px] !shadow-none ${
                                    row.isCompleted
                                      ? 'pointer-events-none !bg-[#F9FAFB] !border-[#E4E7EC] opacity-80'
                                      : rowError?.endDate
                                        ? '!border-[#EF4444] hover:!border-[#EF4444] focus:!border-[#EF4444]'
                                        : '!border-[#D0D5DD] hover:!border-[#98A2B3] focus:!border-[#0F4F9E]'
                                  }`}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </Customscrollbar>
            </ConfigProvider>
          </div>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-between gap-3 px-6 py-3.5 border-t border-[#E4E7EC] bg-[#F9FAFB]'>
          <div className='text-sm text-[#475467]'>
            Đã phân công <span className='font-bold text-[#101828]'>{assignedCount}/{totalStageCount}</span> công đoạn
          </div>

          <div className='flex items-center gap-3'>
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
      </div>
    </PopupCustom>
  );
};

export default PopupAssignStageStaff;

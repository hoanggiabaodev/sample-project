import ButtonAnimationNew from '@/components/common/button/ButtonAnimationNew';
import FilterDropdown from '@/components/common/dropdown/FilterDropdown';
import {
  CalendarIcon,
  CaretDownIcon,
  CaretDropDownThinIcon,
  CheckThinIcon,
  KanbanIcon,
  TimerIcon,
  TrashIcon 
} from '@/components/icons';
import UnionStepIcon from '@/components/icons/common/UnionStepIcon';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { AvatarStack } from '@/components/UI/common/user';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import { IMAGES } from '@/constants/images';
import { StateContext } from '@/context/_state/productions-orders/StateContext';
import useSetingServer from '@/hooks/useConfigNumber';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import React, { memo, useCallback, useContext, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { listDropdownCompleteStage } from '../main/constants/listData';
import PopupAssignStageStaff from '../popup/PopupAssignStageStaff';
import PopupConfimStage from '../popup/PopupConfimStage';

const FIXED_ORDER_WIDTH = 120;
const FIXED_PRODUCT_WIDTH = 230;
const FIXED_COLUMNS_WIDTH = FIXED_ORDER_WIDTH + FIXED_PRODUCT_WIDTH;
const STAGE_COLUMNS_WIDTH = 360;

const transformPoiStaffAndGroups = data => {
  if (!data) return [];

  const people = [];

  if (Array.isArray(data)) {
    data.forEach(staff => {
      people.push({
        id: staff?.staffid || staff?.staff_id || staff?.id,
        name: staff?.full_name || staff?.name || staff?.staff?.full_name || 'Không tên',
        avatarUrl: staff?.profile_image || staff?.avatar || staff?.staff?.profile_image || '',
      });
    });

    return people;
  }

  if (data.items && Array.isArray(data.items)) {
    data.items.forEach(staff => {
      people.push({
        id: staff?.staffid || staff?.staff_id || staff?.id,
        name: staff?.full_name || staff?.name || 'Không tên',
        avatarUrl: staff?.profile_image || staff?.avatar || '',
      });
    });
  }

  if (data.groups && Array.isArray(data.groups)) {
    data.groups.forEach(group => {
      people.push({
        id: group?.id,
        name: group?.name || 'Nhóm',
        avatarUrl: IMAGES.groupUser,
      });
    });
  }

  return people;
};

const getStageName = stage => {
  return (
    stage?.stage_name ||
    stage?.name_stage ||
    stage?.name ||
    stage?.title ||
    '-'
  );
};

const getStageItemsInfo = stage => {
  const items = Array.isArray(stage?.items) ? stage.items : [];
  if (!items.length) return [];

  return items.map(item => ({
    name:
      item?.product_info?.item_name ||
      item?.item_name ||
      item?.product_name ||
      item?.name ||
      '-',
    code:
      item?.product_info?.item_code ||
      item?.item_code ||
      item?.product_code ||
      item?.code ||
      '',
    variation:
      item?.product_info?.variation ||
      item?.product_info?.product_variation ||
      item?.variation ||
      item?.product_variation ||
      '',
  }));
};

const getStageQuantity = stage => {
  if (Array.isArray(stage?.items)) {
    const totalQuantity = Number(stage.items[0]?.total_quantity ?? 0);
    if (totalQuantity > 0) return totalQuantity;

    return Number(stage.items[0]?.total_quantity_error ?? 0);
  }

  return Number(
    stage?.product_info?.quota_primary ??
    stage?.total_quantity ??
    stage?.total_quantity_error ??
    stage?.quantity_stage_end ??
    stage?.quantity_completed ??
    stage?.quantity_finish ??
    stage?.quantity_stage ??
    stage?.quantity ??
    stage?.qty ??
    0
  );
};

const getStageStaffData = stage => {
  if (Array.isArray(stage?.items)) {
    return stage.items.flatMap(item => {
      if (Array.isArray(item?.staffs)) return item.staffs;
      if (Array.isArray(item?.staff)) return item.staff;
      return [];
    });
  }

  return (
    stage?.staff_group_detail_stage ||
    stage?.staff_group_detail ||
    stage?.staffs ||
    stage?.staff_detail ||
    stage?.staff ||
    null
  );
};

const getProductStages = product => {
  const stagesFinish = Array.isArray(product?.stages_finish) ? product.stages_finish : [];
  const stagesSemi = Array.isArray(product?.stages_semi) ? product.stages_semi : [];
  const stages = Array.isArray(product?.stages) ? product.stages : [];

  const mergedStages = [...stagesSemi, ...stagesFinish, ...stages];

  return mergedStages.filter((stage, index, array) => {
    const stageKey = String(stage?.stage_id ?? stage?.id ?? index);

    return (
      index ===
      array.findIndex(item => String(item?.stage_id ?? item?.id ?? index) === stageKey)
    );
  });
};

const resolveStageForHeader = (
  product = {},
  headerStage = {},
  stageIndex = 0,
  productStages = []
) => {
  const stages = Array.isArray(productStages) ? productStages : [];

  if (!stages.length) return {};

  const headerStageId = String(headerStage?.id ?? '');

  const stageObj =
    stages.find(stage => {
      const stageId = String(stage?.stage_id ?? '');

      return stageId === headerStageId;
    }) || {};

  if (!Array.isArray(stageObj?.items) || !stageObj.items.length) {
    return stageObj;
  }

  const productBomId = String(product?.bom_id ?? product?.bomId ?? '');

  const matchItem = stageObj.items.find(item => {
    const itemBomId = String(item?.bom_id ?? '');

    if (!productBomId || itemBomId === '0') return false;

    return itemBomId === productBomId;
  });

  const finalItem = matchItem || stageObj.items[0];

  return {
    ...stageObj,
    ...finalItem,
    items: stageObj.items,
    parent_stage: stageObj,
  };
};

const DetailProductionOrderList = memo(
  ({
    isLoadingRight,
    isLoadingProductionOrderDetail,
    isFetchingProductionOrderDetail,
    isRefetchingProductionOrderDetail,
    dataLang,
    handleToggleSheetDetail,
    canManageManagers = true,
    processSteps,
    managerAvatars,
    typePageMoblie,
    hasPoPermission,
    authState,
    isShow,
    handClickDropdownCompleteStage,
    listPrintTask,
    handleQueryId,
    refetchProductionOrderList,
    refetchProductionOrderDetail,
    onRequestDeleteStage,
    groupButtonRef,
    totalTime,
  }) => {
    const dispatch = useDispatch();
    const dataSeting = useSetingServer();
    const [isOpenAssignStaff, setIsOpenAssignStaff] = useState(false);

    const formatNumber = useCallback(
      num => formatNumberConfig(+num, dataSeting),
      [dataSeting]
    );

    const { isStateProvider } = useContext(StateContext);

    const branchId =
      isStateProvider?.productionsOrders?.dataProductionOrderDetail?.productionOrder?.branch_id;

    const staff_managers =
      isStateProvider?.productionsOrders?.dataProductionOrderDetail?.staff_managers;

    const staffManagerAvatars = useMemo(
      () =>
        (staff_managers || []).map(item => ({
          id: item?.staff_id || item?.staff?.staffid || item?.id,
          name: item?.staff?.full_name || 'Không tên',
          avatarUrl: item?.staff?.profile_image || '',
        })),
      [staff_managers]
    );

    const triggerCompleteStage = (
      <div className='3xl:h-10 h-9 xl:px-4 px-2 flex items-center xl:gap-4 gap-2 font-medium text-white border-[#0375F3] bg-[#0375F3] hover:bg-[#0375F3] hover:opacity-80 cursor-pointer hover:shadow-hover-button rounded-lg custom-transition'>
        <span className='flex items-center gap-1 xl:gap-2'>
          <CheckThinIcon className='xl:size-4 size-3.5 shrink-0' />
          <span className='responsive-text-base'>Tác vụ</span>
        </span>
        <CaretDropDownThinIcon className='xl:size-4 size-3.5 shrink-0' />
      </div>
    );

    const triggerPrintTask = (
      <div className='3xl:h-10 h-9 xl:px-4 px-2 flex items-center gap-2 border border-[#D0D5DD] hover:border-[#3276FA] bg-white hover:bg-[#EBF5FF] cursor-pointer hover:shadow-hover-button rounded-lg custom-transition'>
        <span className='responsive-text-base font-medium text-[#3A3E4C]'>
          Tác vụ in
        </span>
        <CaretDownIcon className='text-[#9295A4] size-4' />
      </div>
    );

    const isLoadingProgress = Boolean(
      isLoadingProductionOrderDetail ||
      isFetchingProductionOrderDetail ||
      isRefetchingProductionOrderDetail
    );

    if (isLoadingRight) return <Loading className='h-80' color='#0f4f9e' />;

    const list =
      isStateProvider?.productionsOrders?.dataProductionOrderDetail?.listPOItems || [];

    if (!list.length) {
      return isLoadingProgress ? <Loading className='h-80' color='#0f4f9e' /> : <NoData />;
    }

    const productionOrder =
      isStateProvider?.productionsOrders?.dataProductionOrderDetail?.productionOrder;

    const allProducts = list.flatMap(order =>
      (order.items_products || []).map(product => ({
        ...product,
        orderTitle: order.title,
      }))
    );

    const totalOrders = list.length;

    const headerStages = isStateProvider?.productionsOrders?.dataProductionOrderDetail?.headers || [];
    const assignedStages = isStateProvider?.productionsOrders?.dataProductionOrderDetail?.assigned_stages || [];

    const minTableWidth = Math.max(
      900,
      FIXED_COLUMNS_WIDTH + headerStages.length * STAGE_COLUMNS_WIDTH
    );

    return (
      <div className='flex flex-col gap-4 h-full flex-1 min-h-0 overflow-hidden'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <div className='flex items-center gap-0'>
              <div className='relative z-[3] flex items-center justify-center min-w-[140px]'>
                <UnionStepIcon
                  active={processSteps?.materials_plan?.is_active || false}
                  className='h-11 2xl:h-[45px] w-auto flex-shrink-0'
                />
                <span
                  className={`absolute inset-0 flex items-center justify-center font-medium text-xs whitespace-nowrap px-4 ${processSteps?.materials_plan?.is_active
                    ? 'text-white'
                    : 'text-[#9295A4]'
                    }`}
                >
                  1. Kế hoạch NVL
                </span>
              </div>

              <div className='relative z-[2] flex items-center justify-center min-w-[160px] -ml-[23px]'>
                <UnionStepIcon
                  active={processSteps?.export_production?.is_active || false}
                  className='h-11 2xl:h-[45px] w-auto flex-shrink-0'
                />
                <span
                  className={`absolute inset-0 flex items-center justify-center font-medium text-xs whitespace-nowrap px-4 ml-3 ${processSteps?.export_production?.is_active
                    ? 'text-white'
                    : 'text-[#9295A4]'
                    }`}
                >
                  2. Xuất kho sản xuất
                </span>
              </div>

              <div className='relative z-[1] flex items-center justify-center min-w-[120px] -ml-[23px]'>
                <UnionStepIcon
                  active={processSteps?.import_finished_goods?.is_active || false}
                  className='h-11 2xl:h-[45px] w-auto flex-shrink-0'
                />
                <span
                  className={`absolute inset-0 flex items-center justify-center font-medium text-xs whitespace-nowrap px-4 ${processSteps?.import_finished_goods?.is_active
                    ? 'text-white'
                    : 'text-[#9295A4]'
                    }`}
                >
                  3. Nhập kho TP
                </span>
              </div>
            </div>
          </div>

          <div
            ref={groupButtonRef}
            className='flex items-center justify-end gap-2 p-0.5 mb-2'
          >
            <div className='flex items-center gap-2 px-3 py-2 bg-[#EBF5FF] rounded-lg border border-[#3276FA]'>
              <span className='text-[#0F4F9E] font-semibold text-sm'>
                Tổng số đơn:
              </span>
              <span className='text-[#0F4F9E] font-bold text-base'>
                {totalOrders}
              </span>
            </div>

            <button className='3xl:h-10 h-[38px] flex items-center gap-1 px-2 rounded-2xl bg-[#DFF3E2] text-[#4E4E4E] hover:opacity-80 transition-opacity'>
              <TimerIcon size={24} color='#4E4E4E' />
              <span className='responsive-text-base font-normal'>
                {(() => {
                  const pad = n => String(n).padStart(2, '0');
                  const hours = Math.floor((totalTime || 0) / 3600);
                  const minutes = Math.floor(((totalTime || 0) % 3600) / 60);
                  const seconds = (totalTime || 0) % 60;

                  return `${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;
                })()}
              </span>
            </button>

            {/* 
            <div
              onClick={() => {
                dispatch({
                  type: 'statePopupListResponsiblePerson',
                  payload: { open: true },
                });
              }}
              className='cursor-pointer'
            >
              {staffManagerAvatars?.length > 0 ? (
                <AvatarStack people={staffManagerAvatars} size={32} className='!p-1' />
              ) : (
                <ButtonAnimationNew
                  icon={
                    <div className='size-4'>
                      <UserPlusIcon className='size-full text-[#11315B]' />
                    </div>
                  }
                  title='Thêm người phụ trách'
                  className='3xl:h-10 h-9 xl:px-4 px-2 flex items-center gap-2 xl:text-sm text-xs font-medium text-[#11315B] bg-white border border-[#D0D5DD] hover:bg-[#F7F8F9] hover:shadow-hover-button rounded-lg'
                />
              )}
            </div>
            */}

            <FilterDropdown
              trigger={triggerCompleteStage}
              style={{
                boxShadow: '0px 5px 35px 0px #00000012',
              }}
              className='flex flex-col !p-0 border-[#D8DAE5] rounded-lg shrink-0 w-fit'
              classNameContainer='!w-fit'
              dropdownId='dropdownCompleteStage'
              placement='bottom-right'
            >
              {listDropdownCompleteStage?.map((tab, index) => {
                const isFirst = index === 0;
                const isLast = index === listDropdownCompleteStage.length - 1;

                const borderClass = isLast
                  ? 'border-transparent rounded-b-lg border-t-transparent'
                  : isFirst
                    ? 'rounded-t-lg border-t-transparent'
                    : 'border-t-transparent';

                const hasTabPermission =
                  tab?.permission && hasPoPermission
                    ? hasPoPermission(tab.permission)
                    : true;

                return (
                  <div
                    key={tab.id}
                    className={`hover:bg-[#F3F4F6] border-b border-[#F7F8F9] border-t flex items-center gap-3 cursor-pointer px-4 py-3 custom-transition whitespace-nowrap ${borderClass} select-none`}
                    onClick={() => {
                      if (!hasTabPermission) {
                        isShow(
                          'error',
                          dataLang?.no_permission ||
                          'Bạn không có quyền thực hiện thao tác này'
                        );
                        return;
                      }

                      if (tab.type === 'assign_stage_staff') {
                        dispatch({
                          type: 'stateFilterDropdown',
                          payload: { openDropdownId: null },
                        });
                        setIsOpenAssignStaff(true);
                        return;
                      }

                      handClickDropdownCompleteStage(tab.type);
                    }}
                  >
                    {tab.type === 'complete_stage' ? (
                      <div
                        className='flex items-center gap-2 w-full'
                        onClick={e => (!!hasTabPermission ? e.stopPropagation() : null)}
                      >
                        <div className='flex-1'>
                          {hasTabPermission ? (
                            <PopupConfimStage
                              dataLang={dataLang}
                              dataRight={isStateProvider?.productionsOrders}
                              typePageMoblie={typePageMoblie}
                              refetch={() => {
                                refetchProductionOrderDetail?.();
                                refetchProductionOrderList?.();
                              }}
                            />
                          ) : (
                            <div className='flex items-center gap-2'>
                              <span className='3xl:size-5 size-4 text-[#0375F3] shrink-0'>
                                <KanbanIcon className='size-full' />
                              </span>
                              <span className='3xl:text-base text-sm font-normal text-[#101828] text-left'>
                                Hoàn thành chi tiết công đoạn
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className='flex items-center gap-2 cursor-pointer'>
                        <span className='3xl:size-5 size-4 text-[#0375F3] shrink-0'>
                          {tab.icon}
                        </span>
                        <span
                          className={`3xl:text-base text-sm font-normal text-[#101828] ${tab.color}`}
                        >
                          {tab.label}
                        </span>
                        {authState?.is_upgrade && tab.isPremium && (
                          <span className='ml-1 bg-red-500 text-white px-2 pb-1 pt-0.5 rounded-full text-xs shrink-0'>
                            pro
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {listPrintTask?.map((tab, index) => {
                const isFirst = index === 0;
                const isLast = index === listPrintTask.length - 1;

                const borderClass = isLast
                  ? 'border-transparent rounded-b-lg border-t-transparent'
                  : isFirst
                    ? 'rounded-t-lg border-t-transparent'
                    : 'border-t-transparent';

                return (
                  <div
                    key={tab.id}
                    className={`group hover:bg-[#F3F4F6] border-b border-[#F7F8F9] border-t flex items-center gap-3 cursor-pointer px-4 py-3 custom-transition whitespace-nowrap ${borderClass} select-none`}
                    onClick={() => tab.action()}
                  >
                    {tab.icon}
                    <span className='responsive-text-base text-[#101828] group-hover:text-[#0375F3]'>
                      {tab.label}
                    </span>
                  </div>
                );
              })}
            </FilterDropdown>
            {/* 
            <FilterDropdown
              trigger={triggerPrintTask}
              style={{
                boxShadow: '0px 5px 35px 0px #00000012',
              }}
              className='flex flex-col !p-0 border-[#D8DAE5] rounded-lg shrink-0 w-fit'
              classNameContainer='!w-fit'
              dropdownId='dropdownPrintTask'
              placement='bottom-left'
            >
              {listPrintTask?.map((tab, index) => {
                const isFirst = index === 0;
                const isLast = index === listPrintTask.length - 1;

                const borderClass = isLast
                  ? 'border-transparent rounded-b-lg border-t-transparent'
                  : isFirst
                    ? 'rounded-t-lg border-t-transparent'
                    : 'border-t-transparent';

                return (
                  <div
                    key={tab.id}
                    className={`group hover:bg-[#F3F4F6] border-b border-[#F7F8F9] border-t flex items-center gap-3 cursor-pointer px-4 py-3 custom-transition whitespace-nowrap ${borderClass} select-none`}
                    onClick={() => tab.action()}
                  >
                    {tab.icon}
                    <span className='responsive-text-base text-[#101828] group-hover:text-[#0375F3]'>
                      {tab.label}
                    </span>
                  </div>
                );
              })}
            </FilterDropdown> */}

            <ButtonAnimationNew
              icon={
                <div className='3xl:size-5 size-4'>
                  <TrashIcon className='size-full' />
                </div>
              }
              onClick={() => {
                handleQueryId({
                  status: true,
                  id: isStateProvider?.productionsOrders.idDetailProductionOrder,
                });
              }}
              title='Xoá'
              className='3xl:h-10 h-9 xl:px-4 px-2 flex items-center gap-2 xl:text-sm text-xs font-normal text-[#EE1E1E] border border-[#EE1E1E] hover:bg-[#FFEEF0] hover:shadow-hover-button rounded-lg'
            />
          </div>
        </div>

        <div className='flex-1 min-h-0 overflow-hidden'>
          <div className='h-full flex flex-col border border-[#B7D6FF] rounded-lg overflow-hidden bg-white'>
            <div className='shrink-0 px-4 py-3 bg-[#F7FAFF] border-b border-[#D7E6FA] flex items-center justify-between gap-2'>
              <h3 className='text-[#0F4F9E] font-semibold text-sm'>
                Chi tiết Tiến độ các Bán thành phẩm thuộc Lệnh:{' '}
                {productionOrder?.reference_no ||
                  productionOrder?.code ||
                  productionOrder?.title ||
                  '-'}
              </h3>
              {isLoadingProgress && (
                <div className='flex items-center gap-1.5 text-xs font-medium text-[#0F4F9E] shrink-0'>
                  <span className='size-3.5 border-2 border-[#0F4F9E] border-t-transparent rounded-full animate-spin' />
                  <span>Đang tải dữ liệu...</span>
                </div>
              )}
            </div>

            <div className='relative flex-1 min-h-0 flex flex-col overflow-hidden'>
              {isLoadingProgress && (
                <div className='absolute inset-0 z-40 flex flex-col items-center justify-center bg-white/75 backdrop-blur-[1px]'>
                  <Loading className='!h-full !bg-transparent' color='#0f4f9e' />
                </div>
              )}

              <Customscrollbar
                className='w-full flex-1 min-h-0'
                scrollableNodePropsClassName='overflow-auto'
              >
              <div
                style={{
                  minWidth: `${minTableWidth}px`,
                }}
              >
                <table className='w-full border-separate border-spacing-0 table-fixed'>
                  <thead>
                    <tr className='bg-[#EEF6FF]'>
                      <th
                        rowSpan={3}
                        className='sticky left-0 z-30 w-[120px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-center text-[#141522] font-semibold text-xs'
                      >
                        Số đơn hàng
                      </th>

                      <th
                        rowSpan={3}
                        className='sticky left-[120px] z-30 w-[230px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-left text-[#141522] font-semibold text-xs shadow-[inset_-1px_0_0_#D7E6FA,4px_0_8px_rgba(15,79,158,0.08)]'
                      >
                        Thành phẩm
                      </th>

                      {headerStages.map((stage, index) => {
                        const isProduct = stage?.is_product === 1;
                        const colSpanValue = isProduct ? 2 : 3;

                        return (
                          <th
                            key={`stage-head-${stage?.id || index}`}
                            colSpan={colSpanValue}
                            className={`relative px-3 py-3 border-r border-b border-[#D7E6FA] text-center font-bold text-xs uppercase ${isProduct
                              ? 'bg-[#FFD426] text-[#5D4500]'
                              : 'bg-[#EEF6FF] text-[#003DB5]'
                              }`}
                          >
                            <span>
                              CĐ {index + 1}: {getStageName(stage)}
                            </span>

                            <button
                              type='button'
                              onClick={e => {
                                e.stopPropagation();
                                onRequestDeleteStage?.(stage);
                              }}
                              className='absolute right-2 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded text-[#F04438] hover:bg-red-50 transition'
                              title='Xóa công đoạn'
                            >
                              <TrashIcon className='w-4 h-4 text-[#EE1E1E]' />
                            </button>
                          </th>
                        );
                      })}
                    </tr>

                    <tr>
                      {headerStages.map((headerStage, stageIndex) => {
                        const isProduct = headerStage?.is_product === 1;
                        const colSpanValue = isProduct ? 2 : 3;
                        const assignedStage = assignedStages.find(
                          item => String(item?.stage_id) === String(headerStage?.id)
                        );
                        const assignedStaffs = assignedStage?.staffs || [];
                        const assignedPeople = assignedStaffs.map((staff, idx) => ({
                          id: staff?.staff_id ?? staff?.staffid ?? idx,
                          name: staff?.full_name || staff?.group_name || 'Không tên',
                          avatarUrl: staff?.profile_image || '',
                        }));
                        const startDateText = assignedStaffs[0]?.formatted_start_date;
                        const endDateText = assignedStaffs[0]?.formatted_end_date;

                        return (
                          <th
                            key={`stage-staff-head-${headerStage?.id || stageIndex}`}
                            colSpan={colSpanValue}
                            className={`px-3 py-1.5 border-r border-b border-[#D7E6FA] text-center font-normal text-[11px] ${
                              isProduct
                                ? 'bg-[#FFFDF0] text-[#8A6500]'
                                : 'bg-[#F8FBFF] text-[#344054]'
                            }`}
                          >
                            {assignedPeople.length > 0 ? (
                              <div className='flex flex-col items-center justify-center gap-1 min-w-0'>
                                <div className='flex items-center justify-center gap-2 min-w-0'>
                                  <AvatarStack
                                    people={assignedPeople}
                                    size={26}
                                    className='!p-0 shrink-0'
                                  />
                                  <span className='text-xs text-[#344054] font-medium truncate'>
                                    {`${assignedPeople.length} nhân viên`}
                                  </span>
                                </div>
                                {(startDateText || endDateText) && (
                                  <div className='flex items-center justify-center gap-1 text-[10px] text-[#667085] whitespace-nowrap'>
                                    <CalendarIcon className='size-3 shrink-0' />
                                    <span>
                                      {startDateText || '-'} - {endDateText || '-'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className='text-[#98A2B3]'>Chưa phân công</span>
                            )}
                          </th>
                        );
                      })}
                    </tr>

                    <tr>
                      {headerStages.map((stage, index) => {
                        const isProduct = stage?.is_product === 1;

                        return (
                          <React.Fragment key={`stage-sub-head-${stage?.id || index}`}>
                            {!isProduct && (
                              <th
                                className={`w-[160px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] bg-white text-[#475467]`}
                              >
                                BTP
                              </th>
                            )}

                            <th
                              className={`w-[80px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${isProduct
                                ? 'bg-[#FFF9D8] text-[#8A6500]'
                                : 'bg-white text-[#475467]'
                                }`}
                            >
                              S.Lượng
                            </th>

                            <th
                              className={`w-[120px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${isProduct
                                ? 'bg-[#FFF9D8] text-[#8A6500]'
                                : 'bg-white text-[#475467]'
                                }`}
                            >
                              Nhân viên
                            </th>
                          </React.Fragment>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody>
                    {allProducts.map((product, productIndex) => {
                      const productStages = getProductStages(product);
                      return (
                        <tr
                          key={`product-progress-${product?.id || productIndex}`}
                          onClick={() => handleToggleSheetDetail(product)}
                          className='group hover:bg-[#F8FBFF] cursor-pointer transition-colors'
                        >
                          <td className='sticky left-0 z-20 w-[120px] px-3 py-1 border-r border-b border-[#E4E7EC] bg-white group-hover:bg-[#F8FBFF] text-center align-top'>
                            <p className='text-[#141522] font-semibold text-xs uppercase'>
                              {product?.orderTitle || '-'}
                            </p>
                          </td>

                          <td
                            className='sticky left-[120px] z-20 w-[230px] px-3 py-1 border-r border-b border-[#E4E7EC] bg-white group-hover:bg-[#F8FBFF] align-top shadow-[4px_0_8px_rgba(15,79,158,0.06)] transition-colors'
                          >
                            <div className='flex flex-col gap-0'>
                              <p className='text-[#141522] group-hover:text-[#0F4F9E] font-semibold text-xs'>
                                {product?.item_name || '-'}
                              </p>

                              {product?.product_variation ? (
                                <p className='text-[#667085] font-normal text-[10px] leading-4'>
                                  {product.product_variation}
                                </p>
                              ) : null}

                              <p className='text-[#3276FA] font-normal text-[10px] leading-4'>
                                {product?.item_code || '-'}
                              </p>

                              {product?.reference_no_detail ? (
                                <p className='text-[#3276FA] font-normal text-[10px] leading-4'>
                                  {product.reference_no_detail}
                                </p>
                              ) : null}
                            </div>
                          </td>

                          {headerStages.map((headerStage, stageIndex) => {
                            const stage = resolveStageForHeader(
                              product,
                              headerStage,
                              stageIndex,
                              productStages
                            );
                            const isProduct = headerStage?.is_product === 1;
                            const stageQty = getStageQuantity(stage);
                            const staffAvatars = transformPoiStaffAndGroups(
                              getStageStaffData(stage)
                            );
                            const stageTextColor = isProduct
                              ? 'text-[#8A6500]'
                              : 'text-[#48495b]';
                            const stageMutedColor = isProduct
                              ? 'text-[#8A6500]'
                              : 'text-[#667085]';
                            const stageCellBg = isProduct
                              ? 'bg-[#FFF9D8]'
                              : 'bg-white group-hover:bg-[#F8FBFF]';

                            return (
                              <React.Fragment
                                key={`stage-body-${product?.id}-${headerStage?.id || stageIndex
                                  }`}
                              >
                                {!isProduct && (
                                  <td
                                    className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-left align-top ${stageCellBg}`}
                                  >
                                    {(() => {
                                      const itemsInfo = getStageItemsInfo(stage);
                                      if (!Array.isArray(itemsInfo) || itemsInfo.length === 0) {
                                        return <span className='block w-full text-center text-[#141522] font-semibold text-sm'>-</span>;
                                      }

                                      return (
                                        <div className='flex flex-col items-start gap-2 text-left'>
                                          {itemsInfo.map((it, idx) => {
                                            const isLast = idx === itemsInfo.length - 1;
                                            const hasCode = Boolean(it.code);
                                            const hasVariation = Boolean(it.variation);

                                            return (
                                              <div key={`${it.name}-${idx}`} className='flex items-start gap-2 min-h-[64px] py-1'>
                                                <div className='flex flex-col gap-0'>
                                                  <p className={`text-xs leading-4 ${stageTextColor}`}>
                                                    {it.name}
                                                  </p>
                                                  {hasCode ? (
                                                    <p className={`font-normal text-[10px] leading-4 uppercase ${stageMutedColor}`}>
                                                      {it.code}{!hasVariation && !isLast ? <span className='text-[#141522] font-semibold'>,</span> : null}
                                                    </p>
                                                  ) : null}
                                                  {hasVariation ? (
                                                    <p className={`font-normal text-[10px] leading-4 ${stageMutedColor}`}>
                                                      {it.variation}{!isLast ? <span className='text-[#141522] font-semibold'>,</span> : null}
                                                    </p>
                                                  ) : null}
                                                  {!hasCode && !hasVariation && !isLast ? (
                                                    <p className='text-[#141522] font-semibold text-xs leading-4'>,</p>
                                                  ) : null}
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      );
                                    })()}
                                  </td>
                                )}

                                <td
                                  className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-center align-top ${stageCellBg}`}
                                >
                                  {stageQty > 0
                                    ? <span className={`font-semibold text-sm ${stageTextColor}`}>{formatNumber(stageQty)}</span>
                                    : <span className={`font-semibold text-sm ${stageTextColor}`}>-</span>}
                                </td>

                                <td
                                  className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-center align-top ${stageCellBg}`}
                                >
                                  {staffAvatars?.length > 0 ? (
                                    <div className='flex justify-center'>
                                      <AvatarStack
                                        people={staffAvatars}
                                        size={28}
                                        className='!p-1'
                                      />
                                    </div>
                                  ) : (
                                    <span className='text-[#141522] font-semibold text-sm'>
                                      -
                                    </span>
                                  )}
                                </td>
                              </React.Fragment>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              </Customscrollbar>
            </div>
          </div>
        </div>

        <PopupAssignStageStaff
          open={isOpenAssignStaff}
          onClose={() => setIsOpenAssignStaff(false)}
          poId={productionOrder?.id}
          poCode={
            productionOrder?.reference_no ||
            productionOrder?.code ||
            productionOrder?.title ||
            ''
          }
          productCount={allProducts.length}
          branchId={branchId}
          onSuccess={refetchProductionOrderDetail}
        />
      </div>
    );
  }
);

DetailProductionOrderList.displayName = 'DetailProductionOrderList';

export default DetailProductionOrderList;
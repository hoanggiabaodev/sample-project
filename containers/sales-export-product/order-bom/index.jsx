import { useOrderBomExportExcel } from './hooks/useOrderBomExportExcel';
import ExcelIcon from '@/components/icons/common/Excel';
import TabSwitcherWithUnderline from '@/components/common/tab/TabSwitcherWithUnderline';
import BreadcrumbCustom from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { Container } from '@/components/UI/common/layout';
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table';
import LimitListDropdown from '@/components/common/dropdown/LimitListDropdown';
import SelectComponentNew from '@/components/common/select/SelectComponentNew';
import configSelectFillter from '@/configs/configSelectFillter';
import ExcelFileComponent from '@/components/UI/filterComponents/excelFilecomponet';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import MultiValue from '@/components/UI/mutiValue/multiValue';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import { IMAGES } from '@/constants/images';
import useSetingServer from '@/hooks/useConfigNumber';
import useActionRole from '@/hooks/useRole';
import useStatusExprired from '@/hooks/useStatusExprired';
import useToast from '@/hooks/useToast';
import { useSelector } from 'react-redux';
import formatNumberHelper from '@/utils/helpers/formatnumber';
import moment from 'moment';
import Head from 'next/head';
import Image from 'next/image';
import React, { Fragment, useMemo } from 'react';
import { FaPlus } from 'react-icons/fa';
import { useOrderBom } from './hooks/useOrderBom';

const BREADCRUMB_ITEMS = [
  { label: 'Bán & Xuất hàng' },
  { label: 'Kế hoạch NVL đơn hàng' },
];

const TABS_TYPE = [
  { id: 'materials', name: 'Nguyên Vật Liệu' },
  { id: 'semi_products', name: 'Bán Thành Phẩm' },
];

const SELECT_42_STYLES = {
  ...configSelectFillter.styles,
  control: (base, state) => ({
    ...configSelectFillter.styles.control(base, state),
    minHeight: '42px',
    height: '42px',
  }),
  valueContainer: base => ({
    ...base,
    flexWrap: 'nowrap',
    overflow: 'hidden',
  }),
  multiValue: base => ({
    ...base,
    minWidth: 0,
    maxWidth: 'calc(100% - 40px)',
    flexShrink: 1,
  }),
  multiValueLabel: base => ({
    ...base,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  input: base => ({
    ...base,
    minWidth: '2px',
  }),
};

const OrderBom = () => {
  const statusExprired = useStatusExprired();
  const dataSeting = useSetingServer();
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkExport } = useActionRole(auth, 'order_bom');
  const isShow = useToast();
  const { mutate: exportExcel, isPending: isExporting } = useOrderBomExportExcel();

  const {
    limit,
    setLimit,
    selectedOrderIds,
    activeTab,
    setActiveTab,
    selectedOrderItems,
    setSelectedOrderItems,
    handleOrderItemSearch,
    handleItemSearchChange,
    orders,
    totalOrders,
    isLoadingOrders,
    isCalculating,
    isFetchingCalc,
    currentSummary,
    orderItemOptions,
    filteredItems,
    allSelected,
    toggleSelectAll,
    toggleSelectOrder,
    orderComboboxOptions,
    handleOrderComboboxSearch,
    orderSelectValue,
    handleSelectOrders,
    selectedCustomers,
    setSelectedCustomers,
    customerComboboxOptions,
    handleCustomerComboboxSearch,
  } = useOrderBom(TABS_TYPE[0]);

  const formatNumber = val => formatNumberHelper(Number(val || 0));

  const handleExportExcel = () => {
    if (!(role == true || checkExport)) {
      isShow('error', 'Bạn không có quyền truy cập');
      return;
    }
    if (!selectedOrderIds?.length || isExporting) return;
    const payload = {
      order_ids: selectedOrderIds,
      type: 'all',
    };
    if (selectedOrderItems?.length > 0) {
      payload.items = selectedOrderItems.map(opt => ({
        item_id: opt?.raw?.item_id ?? opt?.value,
        item_variation_id:
          opt?.raw?.item_variation_id ??
          opt?.raw?.item_variation_option_value_id ??
          0,
      }));
    }
    exportExcel({ ...payload, activeTabId: activeTab?.id });
  };

  const multiDataSet = useMemo(() => {
    const columns = [
      { title: 'STT', width: { wch: 8 } },
      { title: 'Mã mặt hàng', width: { wch: 18 } },
      { title: 'Tên mặt hàng', width: { wch: 30 } },
      { title: 'Biến thể', width: { wch: 20 } },
      { title: 'ĐVT', width: { wch: 12 } },
      { title: 'Tổng định mức', width: { wch: 16 } },
      { title: 'ĐV chính', width: { wch: 12 } },
      { title: 'Quy đổi ĐV chính', width: { wch: 18 } },
      { title: 'Tồn kho', width: { wch: 14 } },
      { title: 'Còn thiếu', width: { wch: 14 } },
    ];

    const dataRows = filteredItems.map((item, idx) => [
      { value: idx + 1 },
      { value: item?.item_code || '' },
      { value: item?.item_name || '' },
      { value: item?.item_variation || '' },
      { value: item?.unit_name || '' },
      { value: Number(item?.total_quota || 0) },
      { value: item?.unit_name_primary || '' },
      { value: Number(item?.quota_primary || 0) },
      { value: Number(item?.quantity_warehouse || 0) },
      { value: Number(item?.quantity_shortage || 0) },
    ]);

    return [{ columns, data: dataRows }];
  }, [filteredItems]);

  return (
    <React.Fragment>
      <Head>
        <title>kế hoạch NVL đơn hàng</title>
      </Head>
      <Container className='flex flex-col gap-2 !space-y-0 pb-4'>
        {statusExprired ? (
          <EmptyExprired />
        ) : (
          <BreadcrumbCustom items={BREADCRUMB_ITEMS} className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]' />
        )}

        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <h2 className='text-title-section text-[#52575E] capitalize font-medium'>
              kế hoạch NVL đơn hàng
            </h2>
          </div>
          <button
            type='button'
            onClick={handleExportExcel}
            disabled={isExporting || (role == true || checkExport ? !selectedOrderIds?.length : false)}
            className='!py-3 3xl:py-3 3xl:px-4 py-2 px-3 flex items-center space-x-2 bg-white hover:bg-primary-07 rounded-lg border border-blue-fmrp transition disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <ExcelIcon className='3xl:size-5 size-4 text-blue-fmrp' />
            <span className='text-blue-fmrp responsive-text-sm font-medium whitespace-nowrap'>
              {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
            </span>
          </button>
        </div>

        <div className='flex gap-2 h-full w-full min-h-0 flex-1'>
          {/* Cột trái: Danh sách đơn hàng bán chưa duyệt */}
          <div className='w-[20%] 2xl:w-[15%] h-full max-h-full flex flex-col gap-2 min-h-0'>
            {/* <SearchComponent
              placeholder='Tìm mã đơn / khách hàng...'
              onChange={handleOrderSearchChange}
              sizeIcon={16}
              className='w-full'
            /> */}
            <div
              onClick={toggleSelectAll}
              className='flex items-center justify-between px-2 py-1.5 rounded-md border border-[#E6E7EC] bg-[#FBFCFE] cursor-pointer'
            >
              <button type='button' className='flex items-center gap-2 select-none'>
                <span
                  className={`size-4 rounded-[4px] border flex items-center justify-center ${allSelected
                    ? 'bg-[#0375F3] border-[#0375F3] text-white'
                    : 'border-[#D0D5DD] bg-white text-transparent'
                    }`}
                >
                  ✓
                </span>
                <span className='text-sm text-[#3A3E4C]'>Chọn tất cả</span>
              </button>
            </div>

            <Customscrollbar className='flex-1 min-h-0'>
              <div className='flex flex-col gap-1'>
                {isLoadingOrders ? (
                  <Loading className='h-full 3xl:h-full 2xl:h-full xl:h-full' />
                ) : orders.length > 0 ? (
                  orders.map(item => {
                    const isSelected = selectedOrderIds.includes(String(item.id));
                    return (
                      <Fragment key={item?.id}>
                        <div
                          onClick={() => toggleSelectOrder(item.id)}
                          className={`pl-3 pr-3 py-2 rounded-lg hover:bg-[#F0F7FF] border-[#F7F8F9] cursor-pointer transition-all ease-linear relative ${isSelected ? 'bg-[#F0F7FF]' : ''
                            }`}
                        >
                          {isSelected && (
                            <div className='absolute left-0 top-0 bottom-0 w-1 h-full bg-[#0375F3] rounded-l-lg'></div>
                          )}
                          <div className='absolute top-2 right-2 z-10'>
                            <div
                              className={`size-4 rounded border flex items-center justify-center ${isSelected
                                ? 'bg-[#0375F3] border-[#0375F3]'
                                : 'border-[#D0D5DD] bg-white'
                                }`}
                            >
                              {isSelected && (
                                <span className='block text-[10px] leading-4 text-white text-center'>
                                  ✓
                                </span>
                              )}
                            </div>
                          </div>

                          <div className='relative flex items-center gap-3'>
                            <div className='flex flex-col gap-1'>
                              <span className='bg-[#FF811A]/15 text-[#C25705] xl:text-sm text-xs px-2 py-1 rounded font-normal w-fit h-fit'>
                                Chưa duyệt
                              </span>
                              <h2 className='3xl:text-2xl xl:text-xl text-lg font-semibold text-[#003DA0]'>
                                {item?.reference_no}
                              </h2>

                              <div className='flex flex-col gap-0.5'>
                                {item?.customer_name && (
                                  <h3 className='text-[#667085] font-normal 3xl:text-base xl:text-sm text-xs line-clamp-1'>
                                    <span>Khách hàng: </span>
                                    <span>{item.customer_name}</span>
                                  </h3>
                                )}
                                <h3 className='text-[#667085] font-normal 3xl:text-base xl:text-sm text-xs'>
                                  <span>Ngày đơn hàng: </span>
                                  <span>
                                    {item?.date ? moment(item.date).format('DD/MM/YYYY') : '-'}
                                  </span>
                                </h3>
                                {item?.branch_name && (
                                  <h3 className='text-[#667085] font-normal 3xl:text-base xl:text-sm text-xs'>
                                    <span>Chi nhánh: </span>
                                    <span>{item.branch_name}</span>
                                  </h3>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Fragment>
                    );
                  })
                ) : (
                  <NoData type='table' />
                )}
              </div>
            </Customscrollbar>

            {orders.length > 0 && (
              <div className='flex items-center justify-between pt-1 shrink-0'>
                <LimitListDropdown
                  limit={limit}
                  sLimit={val => setLimit(val)}
                  total={totalOrders}
                  type='đơn'
                />
              </div>
            )}
          </div>

          {/* Cột phải: Kết quả tổng hợp BTP & NVL */}
          <div className='w-[80%] 2xl:w-[85%] h-full min-h-0 flex flex-col gap-2'>
            <div className='flex items-center justify-between gap-4 shrink-0'>
              <TabSwitcherWithUnderline
                tabs={TABS_TYPE}
                activeTab={activeTab}
                onChange={setActiveTab}
                className='!w-fit shrink-0'
              />
              <div className='flex items-center gap-2 shrink-0'>
                <div className='w-52 2xl:w-64'>
                  <SelectComponentNew
                    isClearable={true}
                    value={selectedCustomers?.[0] || null}
                    onInputChange={handleCustomerComboboxSearch}
                    onChange={val => setSelectedCustomers(val ? [val] : [])}
                    options={customerComboboxOptions}
                    placeholder='Chọn khách hàng'
                    classParent='ml-0 text-sm'
                    classNamePrefix='productionSmoothing'
                    closeMenuOnSelect={true}
                    filterOption={() => true}
                    styles={SELECT_42_STYLES}
                  />
                </div>
                <div className='w-52 2xl:w-64'>
                  <SelectComponentNew
                    isClearable={true}
                    value={orderSelectValue}
                    onInputChange={handleOrderComboboxSearch}
                    onChange={handleSelectOrders}
                    options={orderComboboxOptions}
                    placeholder='Chọn đơn hàng'
                    classParent='ml-0 text-sm'
                    classNamePrefix='productionSmoothing'
                    isMulti={true}
                    components={{ MultiValue }}
                    maxShowMuti={1}
                    closeMenuOnSelect={false}
                    filterOption={() => true}
                    styles={SELECT_42_STYLES}
                  />
                </div>
                <div
                  className='w-60 2xl:w-72'
                  onClick={() => {
                    if (selectedOrderIds.length === 0) {
                      isShow('warning', 'Vui lòng chọn đơn hàng trước khi chọn mặt hàng');
                    }
                  }}
                >
                  <SelectComponentNew
                    isClearable={true}
                    value={selectedOrderItems}
                    onInputChange={handleOrderItemSearch}
                    menuIsOpen={selectedOrderIds.length === 0 ? false : undefined}
                    onChange={val => {
                      if (selectedOrderIds.length === 0) {
                        isShow('warning', 'Vui lòng chọn đơn hàng trước khi chọn mặt hàng');
                        return;
                      }
                      setSelectedOrderItems(val || []);
                    }}
                    options={orderItemOptions}
                    noOptionsMessage={() =>
                      selectedOrderIds.length === 0
                        ? 'Vui lòng chọn đơn hàng để xem mặt hàng'
                        : 'Không có dữ liệu'
                    }
                    placeholder='Tất cả mặt hàng'
                    classParent='ml-0 text-sm'
                    classNamePrefix='productionSmoothing'
                    isMulti={true}
                    components={{ MultiValue }}
                    maxShowMuti={1}
                    closeMenuOnSelect={false}
                    formatOptionLabel={(option, { context }) =>
                      context === 'value' ? (
                        <span className='block truncate'>{option?.raw?.item_name || option?.label}</span>
                      ) : (
                        <div className='flex items-center gap-2 py-0.5'>
                          <img
                            src={option?.raw?.images || IMAGES.noImage || '/icon/noimagelogo.png'}
                            alt={option?.raw?.item_name || ''}
                            className='size-8 rounded object-cover border border-gray-200 shrink-0'
                          />
                          <div className='flex flex-col min-w-0'>
                            <span className='text-xs font-medium text-neutral-07 line-clamp-2 whitespace-normal break-words leading-snug'>
                              {option?.raw?.item_name || option?.label}
                            </span>
                            {option?.raw?.item_variation &&
                              option?.raw?.item_variation !== '(None)' && (
                                <span className='text-[11px] text-neutral-03 truncate'>
                                  {option.raw.item_variation}
                                </span>
                              )}
                            {option?.raw?.item_code && (
                              <span className='text-[11px] text-[#003DA0] font-medium'>
                                {option.raw.item_code}
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    }
                    styles={SELECT_42_STYLES}
                  />
                </div>
                <SearchComponent
                  placeholder='Tìm kiếm mã/tên ...'
                  onChange={handleItemSearchChange}
                  openWidth={300}
                  className='shrink-0'
                  alwaysOpen
                />
              </div>
            </div>
            <div className='flex-1 min-h-0 flex flex-col gap-2'>
              {selectedOrderIds.length > 0 && !isCalculating && !isFetchingCalc && (
                <div className='grid grid-cols-3 gap-3 shrink-0'>
                  <div className='flex items-center justify-between px-4 py-2.5 rounded-lg border border-[#35BD4B]/30 bg-[#35BD4B]/10'>
                    <div className='flex flex-col'>
                      <span className='text-xs text-[#667085]'>Đủ kho</span>
                      <span className='text-base font-semibold text-[#1A7526]'>
                        {formatNumber(currentSummary?.enough_items || 0)} / {formatNumber(currentSummary?.total_items || 0)} mặt hàng (
                        {Number(
                          (Number(currentSummary?.total_items || 0) > 0
                            ? (Number(currentSummary?.enough_items || 0) / Number(currentSummary?.total_items)) * 100
                            : 0
                          ).toFixed(2)
                        )}
                        %)
                      </span>
                    </div>
                  </div>
                  <div className='flex items-center justify-between px-4 py-2.5 rounded-lg border border-[#EE1E1E]/30 bg-[#EE1E1E]/10'>
                    <div className='flex flex-col'>
                      <span className='text-xs text-[#667085]'>Thiếu kho</span>
                      <span className='text-base font-semibold text-[#EE1E1E]'>
                        {formatNumber(currentSummary?.shortage_items || 0)} mặt hàng ({Number(Number(currentSummary?.shortage_item_percent || 0).toFixed(2))}%)
                      </span>
                    </div>
                  </div>
                  <div className='flex items-center justify-between px-4 py-2.5 rounded-lg border border-[#FF811A]/30 bg-[#FF811A]/10'>
                    <div className='flex flex-col'>
                      <span className='text-xs text-[#667085]'>Còn lại (thiếu)</span>
                      <span className='text-base font-semibold text-[#C25705]'>
                        {formatNumber(currentSummary?.total_quantity_shortage || 0)} / {formatNumber(currentSummary?.total_quota_primary || 0)} ({Number(Number(currentSummary?.shortage_quantity_percent || 0).toFixed(2))}%)
                      </span>
                    </div>
                  </div>
                </div>
              )}
              {selectedOrderIds.length === 0 ? (
                <div className='flex flex-col items-center justify-center h-full'>
                  <Image
                    src={IMAGES.summary_LSX}
                    alt='Không có dữ liệu'
                    width={200}
                    height={200}
                    className='object-cover rounded-md'
                  />
                  <div className='flex items-center gap-2 mt-2'>
                    <FaPlus color='#000' className='size-4' />
                    <p className='responsive-text-xl font-semibold text-neutral-05'>
                      Chọn đơn đặt hàng
                    </p>
                  </div>
                  <p className='responsive-text-lg text-neutral-03 mt-2'>
                    Hãy chọn đơn đặt hàng mà bạn muốn tổng hợp BTP & NVL
                  </p>
                </div>
              ) : isCalculating || isFetchingCalc ? (
                <Loading className='h-full 3xl:h-full 2xl:h-full xl:h-full' />
              ) : filteredItems.length === 0 ? (
                <NoData type='table' />
              ) : (
                <Customscrollbar className='h-full overflow-y-auto'>
                  <div className='w-full'>
                    <HeaderTable gridCols={12} display='grid'>
                      <ColumnTable colSpan={1} textAlign='center'>
                        STT
                      </ColumnTable>
                      <ColumnTable colSpan={4} textAlign='left'>
                        {activeTab?.id === 'materials' ? 'Nguyên vật liệu' : 'Bán thành phẩm'}
                      </ColumnTable>
                      <ColumnTable colSpan={1} textAlign='center'>
                        ĐVT
                      </ColumnTable>
                      <ColumnTable colSpan={2} textAlign='center'>
                        Số lượng cần
                      </ColumnTable>
                      <ColumnTable colSpan={2} textAlign='center'>
                        Quy đổi
                      </ColumnTable>
                      <ColumnTable colSpan={1} textAlign='center'>
                        Tồn kho
                      </ColumnTable>
                      <ColumnTable colSpan={1} textAlign='center'>
                        Thiếu
                      </ColumnTable>
                    </HeaderTable>

                    <div className='divide-y divide-slate-200'>
                      {filteredItems.map((item, idx) => {
                        const shortage = Number(item?.quantity_shortage || 0);
                        return (
                          <RowTable
                            key={`${item.item_id}-${item.item_variation_option_value_id || 0}-${idx}`}
                            gridCols={12}
                          >
                            <RowItemTable colSpan={1} textAlign='center'>
                              {idx + 1}
                            </RowItemTable>
                            <RowItemTable colSpan={4} textAlign='left'>
                              <div className='flex items-center gap-2.5'>
                                <img
                                  src={item?.images || IMAGES.noImage || '/icon/noimagelogo.png'}
                                  alt={item?.item_name || ''}
                                  className='size-9 rounded object-cover border border-gray-200 shrink-0'
                                />
                                <div className='flex flex-col min-w-0'>
                                  <span className='font-medium text-neutral-07 truncate'>
                                    {item?.item_name}
                                  </span>
                                  {item?.item_variation && (
                                    <span className='text-xs text-neutral-03 truncate'>
                                      {item.item_variation}
                                    </span>
                                  )}
                                  <span className='text-xs text-[#003DA0] font-medium'>
                                    {item?.item_code}
                                  </span>
                                </div>
                              </div>
                            </RowItemTable>
                            <RowItemTable colSpan={1} textAlign='center'>
                              <div className='flex flex-col items-center text-xs'>
                                <span>{item?.unit_name || '-'}</span>
                                {item?.unit_name_primary &&
                                  item?.unit_name_primary !== item?.unit_name && (
                                    <span className='text-neutral-03'>
                                      ({item.unit_name_primary})
                                    </span>
                                  )}
                              </div>
                            </RowItemTable>
                            <RowItemTable colSpan={2} textAlign='center'>
                              <div className='flex flex-col items-center'>
                                <span className='font-semibold text-neutral-07'>
                                  {formatNumber(item?.total_quota)}/
                                </span>
                                <span className='text-xs text-neutral-03'>
                                  {item?.unit_name || '-'}
                                </span>
                              </div>
                            </RowItemTable>
                            <RowItemTable colSpan={2} textAlign='center'>
                              <div className='flex flex-col items-center'>
                                <span className='font-semibold text-neutral-07'>
                                  {formatNumber(item?.quota_primary)}/
                                </span>
                                <span className='text-xs text-neutral-03'>
                                  {item?.unit_name_primary || '-'}
                                </span>
                              </div>
                            </RowItemTable>
                            <RowItemTable colSpan={1} textAlign='center'>
                              <div className='flex flex-col items-center'>
                                <span className='font-semibold text-[#1A7526]'>
                                  {formatNumber(item?.quantity_warehouse)}/
                                </span>
                                <span className='text-xs text-neutral-03'>
                                  {item?.unit_name_primary || '-'}
                                </span>
                              </div>
                            </RowItemTable>
                            <RowItemTable colSpan={1} textAlign='center'>
                              <div className='flex flex-col items-center'>
                                <span
                                  className={`font-semibold ${shortage > 0 ? 'text-[#EE1E1E]' : 'text-neutral-07'
                                    }`}
                                >
                                  {formatNumber(shortage)}/
                                </span>
                                <span className='text-xs text-neutral-03'>
                                  {item?.unit_name_primary || '-'}
                                </span>
                              </div>
                            </RowItemTable>
                          </RowTable>
                        );
                      })}
                    </div>
                  </div>
                </Customscrollbar>
              )}
            </div>
          </div>
        </div>
      </Container>
    </React.Fragment>
  );
};

export default OrderBom;

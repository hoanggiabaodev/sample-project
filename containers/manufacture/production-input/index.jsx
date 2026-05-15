import apiProductionsOrders from '@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders';
import ButtonAnimationNew from '@/components/common/button/ButtonAnimationNew';
import FilterDropdown from '@/components/common/dropdown/FilterDropdown';
import RadioDropdown from '@/components/common/dropdown/RadioDropdown';
import SelectComponentNew from '@/components/common/select/SelectComponentNew';
import { CaretDownIcon, FunnelIcon, MagnifyingGlassIcon } from '@/components/icons';
import TabFilter from '@/components/UI/TabFilter';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { AvatarStack } from '@/components/UI/common/user';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import Loading from '@/components/UI/loading/loading';
import MultiValue from '@/components/UI/mutiValue/multiValue';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import { optionsQuery } from '@/configs/optionsQuery';
import { useBranchList } from '@/hooks/common/useBranch';
import { useInternalPlansSearchCombobox } from '@/hooks/common/useInternalPlans';
import { useItemsVariantSearchCombobox } from '@/hooks/common/useItems';
import { useOrdersSearchCombobox } from '@/hooks/common/useOrder';
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems';
import usePagination from '@/hooks/usePagination';
import useSetingServer from '@/hooks/useConfigNumber';
import useTab from '@/hooks/useTab';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { debounce } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import 'react-datepicker/dist/react-datepicker.css';
import { useProductionOrdersCombobox } from '../productions-orders/hooks/useProductionOrdersCombobox';
import { useProductionOrdersComboboxDetail } from '../productions-orders/hooks/useProductionOrdersComboboxDetail';

const FIXED_ORDER_WIDTH = 120;
const FIXED_PRODUCT_WIDTH = 230;
const FIXED_COLUMNS_WIDTH = FIXED_ORDER_WIDTH + FIXED_PRODUCT_WIDTH;
const STAGE_COLUMNS_WIDTH = 360;

const statusTabs = [
  { id: 'all', name: 'Tất cả' },
  { id: '0', name: 'Chưa sản xuất' },
  { id: '1', name: 'Đang sản xuất' },
  { id: '2', name: 'Hoàn thành' },
];

const getStageName = stage =>
  stage?.stage_name || stage?.name_stage || stage?.name || stage?.title || '-';

const getStageProductName = stage =>
  stage?.btp_name ||
  stage?.semi_product_name ||
  stage?.item_name ||
  stage?.product_name ||
  stage?.name_btp ||
  stage?.name_item ||
  stage?.name ||
  '-';

const getStageProductCode = stage =>
  stage?.btp_code ||
  stage?.semi_product_code ||
  stage?.item_code ||
  stage?.product_code ||
  stage?.code_item ||
  stage?.code ||
  '';

const getStageQuantity = stage =>
  Number(
    stage?.quantity_stage_end ??
      stage?.quantity_completed ??
      stage?.quantity_finish ??
      stage?.quantity_stage ??
      stage?.quantity ??
      stage?.qty ??
      0
  );

const getStageStaffData = stage =>
  stage?.staff_group_detail_stage ||
  stage?.staff_group_detail ||
  stage?.staffs ||
  stage?.staff_detail ||
  stage?.staff ||
  null;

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
        avatarUrl: '/icon/noimagelogo.png',
      });
    });
  }

  return people;
};

const initialState = {
  keySearch: '',
  search: '',
  idBranch: null,
  valueBr: null,
  valueOrders: null,
  valuePlan: null,
  valueProductionOrders: null,
  valueProductionOrdersDetail: null,
  valueProducts: [],
  searchOrders: '',
  searchPlan: '',
  searchPODetail: '',
  searchItemsVariant: '',
  searchProductionOrders: '',
  seletedRadioFilter: null,
  valueDate: { startDate: null, endDate: null },
};

const ProductionInput = props => {
  const dataLang = props.dataLang;
  const router = useRouter();
  const { paginate } = usePagination();
  const { handleTab: _HandleSelectTab } = useTab('all');
  const dataSeting = useSetingServer();
  const { limit, updateLimit: sLimit } = useLimitAndTotalItems();
  const [isState, setIsState] = useState(initialState);

  const queryState = key => setIsState(prev => ({ ...prev, ...key }));
  const dispatch = useDispatch();

  const [isOpenSearch, setIsOpenSearch] = useState(false);

  const toggleSearch = () => {
    setIsOpenSearch(!isOpenSearch);
  };

  const onChangeSearch = useMemo(
    () =>
      debounce(e => {
        queryState({ search: e.target.value, keySearch: e.target.value });
      }, 500),
    []
  );

  const handleFilter = (type, value) => {
    queryState({ [type]: value });
  };

  const handleSearchProductionOrders = debounce(value => {
    queryState({ searchProductionOrders: value });
  }, 500);

  const handleSearchDataItems = debounce(value => {
    queryState({ searchItemsVariant: value });
  }, 500);

  const handleSearchDataOrder = debounce(value => {
    queryState({ searchOrders: value });
  }, 500);

  const handleSearchDataPoDetail = debounce(value => {
    queryState({ searchPODetail: value });
  }, 500);

  const handleSearchDataPlan = debounce(value => {
    queryState({ searchPlan: value });
  }, 500);

  const params = {
    search: isState.keySearch,
    limit: limit,
    page: router.query?.page || 1,
    branch_id: isState.valueBr != null ? isState.valueBr.value : null,
    date_start: isState.valueDate?.startDate != null ? formatMoment(isState.valueDate?.startDate, 'DD/MM/YYYY') : null,
    date_end: isState.valueDate?.endDate != null ? formatMoment(isState.valueDate?.endDate, 'DD/MM/YYYY') : null,
    status: router.query?.tab !== 'all' && router.query?.tab != null ? router.query?.tab : null,
  };

  const { data: listBr = [] } = useBranchList();
  const { data: listOrders = [] } = useOrdersSearchCombobox(isState.searchOrders);
  const { data: listPlan = [] } = useInternalPlansSearchCombobox(isState.searchPlan);
  const { data: comboboxProductionOrdersDetail = [] } = useProductionOrdersComboboxDetail(isState.searchPODetail);
  const { data: listProducts = [] } = useItemsVariantSearchCombobox(isState.searchItemsVariant);
  const { data: comboboxProductionOrders = [] } = useProductionOrdersCombobox(isState.searchProductionOrders);

  const { data: listData, isLoading: isLoadingList } = useQuery({
    queryKey: ['api_production_input_list', params],
    queryFn: async () => {
      const res = await apiProductionsOrders.apiProductionOrders(params.page, params.limit, {
        params: {
          search: params.search || '',
          branch_id: params.branch_id || '',
          date_start: params.date_start || '',
          date_end: params.date_end || '',
          status: params.status || '',
        },
      });
      return res?.data;
    },
    ...optionsQuery,
  });

  const productionOrders = listData?.productionOrders || [];
  const countAll = listData?.countAll || 0;

  const poIds = productionOrders.map(o => o.id).filter(Boolean);

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['api_production_input_detail', poIds],
    queryFn: async () => {
      const results = await Promise.all(
        poIds.map(id =>
          apiProductionsOrders.apiDetailProductionOrders(id).catch(() => null)
        )
      );
      return results.filter(Boolean);
    },
    enabled: poIds.length > 0,
    ...optionsQuery,
  });

  const isLoading = isLoadingList || isLoadingDetail;

  const parsedDetails = useMemo(() => {
    if (!detailData) return [];

    return detailData.flatMap(res => {
      const listPOItems = res?.data?.listPOItems || [];
      return listPOItems.flatMap(order =>
        (order.items_products || []).map(product => ({
          ...product,
          orderTitle: order.title || order.reference_no || '-',
        }))
      );
    });
  }, [detailData]);

  const allProducts = parsedDetails;

  const headerStages = useMemo(() => {
    const productWithStages = allProducts.find(
      product => Array.isArray(product?.list_stages) && product.list_stages.length > 0
    );
    return productWithStages?.list_stages || [];
  }, [allProducts]);

  const minTableWidth = Math.max(
    900,
    FIXED_COLUMNS_WIDTH + headerStages.length * STAGE_COLUMNS_WIDTH
  );

  const formatNumber = num => formatNumberConfig(+num, dataSeting);

  const stateFilterDropdown = useSelector(state => state.stateFilterDropdown);

  const activeFilterCount = [
    isState.valueBr,
    isState.valueOrders,
    isState.valuePlan,
    isState.valueProductionOrders,
    isState.valueProductionOrdersDetail,
    isState.valueProducts || [],
  ].filter(item => {
    if (Array.isArray(item)) return item.length > 0;
    return item !== null && item !== undefined;
  }).length;

  const triggerFilterAll = (
    <button
      className={`${stateFilterDropdown?.open || activeFilterCount > 0
        ? 'text-[#0F4F9E] border-[#3276FA] bg-[#EBF5FF]'
        : 'bg-white text-[#9295A4] border-[#D0D5DD] hover:text-[#0F4F9E] hover:bg-[#EBF5FF] hover:border-[#3276FA]'
        } flex items-center space-x-2 border rounded-lg 3xl:h-10 h-9 px-3 group custom-transition`}
    >
      <span className='3xl:size-5 size-4 shrink-0'>
        <FunnelIcon className='w-full h-full' />
      </span>
      <span className={`${stateFilterDropdown?.open || activeFilterCount > 0 ? 'text-[#0F4F9E]' : 'text-[#3A3E4C] group-hover:text-[#0F4F9E]'} text-nowrap 3xl:text-base text-sm custom-transition`}>
        {dataLang?.productions_orders_filter || 'Bộ lọc'}
      </span>
      {activeFilterCount > 0 && (
        <span className='rounded-full bg-[#0F4F9E] text-white text-xs xl:size-5 size-4 flex items-center justify-center'>{activeFilterCount}</span>
      )}
      <span className='3xl:size-4 size-3.5 shrink-0'>
        <CaretDownIcon className={`${stateFilterDropdown?.open || activeFilterCount > 0 ? 'rotate-180' : 'rotate-0'} w-full h-full custom-transition`} />
      </span>
    </button>
  );

  const breadcrumbItems = [
    { label: 'Sản xuất' },
    { label: 'Theo dõi tiến độ Lệnh Sản Xuất' },
  ];

  return (
    <React.Fragment>
      <Head>
        <title>{dataLang?.production_input || 'Theo dõi tiến độ Lệnh Sản Xuất'}</title>
      </Head>

      <div className='flex flex-col h-screen xl:pt-[72px] pt-[60px] 3xl:px-6 2xl:px-4 xl:px-4 px-3 3xl:space-y-1 space-y-1 overflow-hidden'>

        <Breadcrumb items={breadcrumbItems} className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px] shrink-0' />

        <div className='flex items-center justify-between w-full shrink-0'>
          <h2 className='text-title-section text-[#52575E] capitalize font-medium'>
            {dataLang?.production_input || 'Theo dõi tiến độ Lệnh Sản Xuất'}
          </h2>
        </div>

        <div className='w-full shrink-0'>
          <div className='relative w-full'>
            <Customscrollbar
              forceVisible='x'
              className='overflow-x-auto h-fit demo4 simplebar-scrollable-x relative'
              scrollableNodePropsClassName='[&>div]:flex [&>div]:items-center [&>div]:justify-start h-fit'
            >
              <div className='flex items-center'>
                {/* {statusTabs.map(e => (
                  <TabFilter backgroundColor='#e2f0fe' dataLang={dataLang} key={e.id} onClick={_HandleSelectTab.bind(this, e.id)} total={null} active={e.id}>
                    {e.name}
                  </TabFilter>
                ))} */}
              </div>
              <hr className='!ml-0 absolute bottom-0 left-0 right-0 border-b border-t-0 border-border-gray-1 z-[-1]' />
            </Customscrollbar>
          </div>
        </div>

        <div className='flex flex-col flex-1 min-h-0 gap-2'>
          <div className='flex items-center gap-2 w-full shrink-0'>
            <div className='relative flex items-center justify-end'>
              <AnimatePresence>
                {isOpenSearch && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: '100%', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className='overflow-hidden'
                  >
                    <form className='relative flex items-center w-full'>
                      <input
                        onChange={e => onChangeSearch(e)}
                        className={`${isOpenSearch ? 'rounded-l-lg border-r-0 border-[#D0D5DD] focus:border-[#3276FA]' : 'rounded-lg border-[#D0D5DD]'
                          } relative border  bg-white pl-2 3xl:h-10 h-9 text-base-default 3xl:w-[300px] w-[280px] focus:outline-none placeholder:text-[#3A3E4C] 3xl:placeholder:text-base placeholder:text-sm placeholder:font-normal`}
                        type='text'
                        placeholder={dataLang?.productions_orders_find || 'Tìm kiếm...'}
                      />
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div layout transition={{ duration: 0.3, ease: 'easeInOut' }}>
                <ButtonAnimationNew
                  icon={
                    <div className='3xl:size-6 size-5'>
                      <MagnifyingGlassIcon className='size-full' />
                    </div>
                  }
                  hideTitle={true}
                  className={`${isOpenSearch ? 'rounded-r-lg bg-[#1760B9] text-white border-[#3276FA]' : 'rounded-lg text-[#9295A4] border-[#D0D5DD]'
                    } flex items-center justify-center 3xl:w-12 w-10 3xl:h-10 h-9 shrink-0 border`}
                  onClick={toggleSearch}
                />
              </motion.div>
            </div>

            <DateToDateComponent
              placeholder={dataLang?.productions_orders_select_day || 'dd/mm/yyyy → dd/mm/yyyy'}
              value={{
                startDate: isState.valueDate?.startDate || null,
                endDate: isState.valueDate?.endDate || null,
              }}
              onChange={value => {
                queryState({
                  valueDate: {
                    dateStart: value?.startDate || null,
                    dateEnd: value?.endDate || null,
                  },
                });
              }}
              className='text-base-default w-[290px] z-[51]'
            />

            <FilterDropdown
              trigger={triggerFilterAll}
              placement='bottom-left'
              style={{
                boxShadow: '0px 20px 24px -4px #10182814, 0px 4px 4px 0px #00000040',
              }}
              className='z-[999] flex flex-col gap-4 border-[#D8DAE5] rounded-lg 2xl:min-w-[700px] min-w-[550px]'
              dropdownId='dropdownFilterMain'
            >
              <div className='3xl:text-xl text-lg text-[#344054] font-medium'>{dataLang?.productions_orders_filter || 'Bộ lọc'}</div>

              <div className='grid w-full grid-cols-2 gap-3'>
                <div className='col-span-1 space-y-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>{dataLang?.productions_orders_details_branch || 'Chi nhánh'}</h3>
                  <SelectComponentNew
                    isClearable={true}
                    value={isState.valueBr}
                    onChange={e => handleFilter('valueBr', e)}
                    options={listBr}
                    classParent='ml-0 !font-semibold focus:ring-none focus:outline-none text-sm focus-visible:ring-none focus-visible:outline-none placeholder:text-sm placeholder:text-[#52575E]'
                    classNamePrefix={'productionSmoothing'}
                    placeholder={dataLang?.productions_orders_details_all || 'Tất cả'}
                  />
                </div>

                <div className='col-span-1 space-y-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>
                    {dataLang?.productions_orders_sales_order || 'Đơn bán hàng'}/{dataLang?.productions_orders_internal_plan || 'Nội bộ'}
                  </h3>
                  <RadioDropdown />
                </div>

                <div className='col-span-1 space-y-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>{dataLang?.productions_orders_sales_order || 'Đơn bán hàng'}</h3>
                  <SelectComponentNew
                    isClearable={true}
                    value={isState.valueOrders}
                    options={listOrders}
                    onInputChange={e => {
                      handleSearchDataOrder(e);
                    }}
                    classParent='ml-0 text-sm'
                    onChange={e => handleFilter('valueOrders', e)}
                    classNamePrefix={'productionSmoothing'}
                    placeholder={dataLang?.productions_orders_sales_order || 'Đơn bán hàng'}
                    isDisabled={isState?.seletedRadioFilter?.id !== 1}
                  />
                </div>

                <div className='col-span-1 space-y-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>{dataLang?.productions_orders_internal_plan || 'Nội bộ'}</h3>
                  <SelectComponentNew
                    isClearable={true}
                    value={isState.valuePlan}
                    options={listPlan}
                    onInputChange={e => {
                      handleSearchDataPlan(e);
                    }}
                    classParent='ml-0 text-sm'
                    onChange={e => handleFilter('valuePlan', e)}
                    classNamePrefix={'productionSmoothing'}
                    placeholder={dataLang?.productions_orders_internal_plan || 'Nội bộ'}
                    isDisabled={isState?.seletedRadioFilter?.id !== 2}
                  />
                </div>

                <div className='col-span-1 space-y-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>{dataLang?.productions_orders_details_number || 'Số lệnh SX'}</h3>
                  <SelectComponentNew
                    isClearable={true}
                    value={isState.valueProductionOrders}
                    onInputChange={e => {
                      handleSearchProductionOrders(e);
                    }}
                    onChange={e => handleFilter('valueProductionOrders', e)}
                    options={comboboxProductionOrders}
                    classParent='ml-0 text-sm'
                    classNamePrefix={'productionSmoothing'}
                    placeholder={dataLang?.productions_orders_details_number || 'Số lệnh SX'}
                  />
                </div>

                <div className='col-span-1 space-y-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>{dataLang?.productions_orders_details_lxs_number || 'Số LXS'}</h3>
                  <SelectComponentNew
                    isClearable={true}
                    value={isState.valueProductionOrdersDetail}
                    onInputChange={e => {
                      handleSearchDataPoDetail(e);
                    }}
                    onChange={e => handleFilter('valueProductionOrdersDetail', e)}
                    options={comboboxProductionOrdersDetail}
                    classParent='ml-0 text-sm'
                    classNamePrefix={'productionSmoothing'}
                    placeholder={dataLang?.productions_orders_details_lxs_number || 'Số LXS'}
                  />
                </div>

                <div className='col-span-2 space-y-1 3xl:col-span-1'>
                  <h3 className='text-xs text-[#051B44] font-normal'>{dataLang?.productions_orders_item || 'Mặt hàng'}</h3>
                  <SelectComponentNew
                    isClearable={true}
                    value={isState.valueProducts}
                    options={[{ label: 'Mặt hàng', value: '', isDisabled: true }, ...listProducts]}
                    onChange={e => handleFilter('valueProducts', e)}
                    classParent='ml-0'
                    classNamePrefix={'productionSmoothing'}
                    placeholder={dataLang?.productions_orders_item || 'Mặt hàng'}
                    onInputChange={e => {
                      handleSearchDataItems(e);
                    }}
                    isMulti={true}
                    components={{ MultiValue }}
                    maxShowMuti={1}
                    formatOptionLabel={option => {
                      return (
                        <div className=''>
                          {option?.isDisabled ? (
                            <div className='custom-text'>
                              <h3 className='text-base font-medium bg-transparent'>{option.label}</h3>
                            </div>
                          ) : (
                            <div className='flex items-center gap-2'>
                              <div className='custom-none max-w-[30px] w-[30px] h-[30px] max-h-[30px]'>
                                {option.e?.images != null ? (
                                  <img src={option.e?.images} alt='Product Image' className='max-max-w-[30px] w-[30px] h-[30px] max-h-[30px] text-[8px] object-cover rounded' />
                                ) : (
                                  <div className=' max-w-[30px] w-[30px] h-[30px] max-h-[30px] object-cover  flex items-center justify-center rounded'>
                                    <img src='/icon/noimagelogo.png' alt='Product Image' className='max-w-[30px] w-[30px] h-[30px] max-h-[30px] object-cover rounded' />
                                  </div>
                                )}
                              </div>
                              <div className='w-full custom-text'>
                                <h3 className='font-medium 3xl:text-[12px] 2xl:text-[10px] xl:text-[9.5px] text-[9px]'>{option.e?.item_name}</h3>
                                <h5 className='font-medium 3xl:text-[12px] 2xl:text-[10px] xl:text-[9.5px] text-[9px] '>{option.e?.product_variation}</h5>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }}
                    menuPlacement='auto'
                    menuPosition='fixed'
                    styles={{
                      multiValueLabel: provided => ({
                        ...provided,
                        '& .custom-none': {
                          display: 'none',
                        },
                        '& .custom-text': {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          maxWidth: '50px',
                        },
                        '& .custom-text h5': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        },
                      }),
                      menu: provided => ({
                        ...provided,
                        width: '125%',
                        left: 'auto',
                        right: 0,
                      }),
                    }}
                  />
                </div>
              </div>
            </FilterDropdown>
          </div>

          {isLoading ? (
            <Loading className='h-80' color='#0f4f9e' />
          ) : allProducts.length > 0 ? (
            <div className='flex-1 min-h-0 overflow-hidden'>
              <div className='border border-[#B7D6FF] rounded-lg overflow-hidden bg-white h-full flex flex-col'>
                <div className='shrink-0 px-4 py-3 bg-[#F7FAFF] border-b border-[#D7E6FA]'>
                  <h3 className='text-[#0F4F9E] font-semibold text-sm'>
                    Chi tiết Tiến độ các Bán thành phẩm thuộc Lệnh: TỔNG HỢP ({allProducts.length} sản phẩm)
                  </h3>
                </div>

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
                            rowSpan={2}
                            className='sticky left-0 z-30 w-[120px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-center text-[#141522] font-semibold text-xs'
                          >
                            Số đơn hàng
                          </th>
                          <th
                            rowSpan={2}
                            className='sticky left-[120px] z-30 w-[230px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-left text-[#141522] font-semibold text-xs shadow-[inset_-1px_0_0_#D7E6FA,4px_0_8px_rgba(15,79,158,0.08)]'
                          >
                            Thành phẩm
                          </th>
                          {headerStages.map((stage, index) => {
                            const isLast = index === headerStages.length - 1;
                            return (
                              <th
                                key={`stage-head-${stage?.id || index}`}
                                colSpan={3}
                                className={`px-3 py-3 border-r border-b border-[#D7E6FA] text-center font-bold text-xs uppercase ${
                                  isLast
                                    ? 'bg-[#FFD426] text-[#5D4500]'
                                    : 'bg-[#EEF6FF] text-[#003DB5]'
                                }`}
                              >
                                CD {index + 1}: {getStageName(stage)}
                              </th>
                            );
                          })}
                        </tr>
                        <tr>
                          {headerStages.map((stage, index) => {
                            const isLast = index === headerStages.length - 1;
                            return (
                              <React.Fragment key={`stage-sub-head-${stage?.id || index}`}>
                                <th
                                  className={`w-[160px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${
                                    isLast
                                      ? 'bg-[#FFF9D8] text-[#8A6500]'
                                      : 'bg-white text-[#475467]'
                                  }`}
                                >
                                  {isLast ? 'SL KHO' : 'BTP'}
                                </th>
                                <th
                                  className={`w-[80px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${
                                    isLast
                                      ? 'bg-[#FFF9D8] text-[#8A6500]'
                                      : 'bg-white text-[#475467]'
                                  }`}
                                >
                                  S.Lượng
                                </th>
                                <th
                                  className={`w-[120px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${
                                    isLast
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
                          const productStages = Array.isArray(product?.list_stages)
                            ? product.list_stages
                            : [];
                          return (
                            <tr
                              key={`product-progress-${product?.id || productIndex}`}
                              className='group hover:bg-[#F8FBFF] cursor-pointer transition-colors'
                            >
                              <td className='sticky left-0 z-20 w-[120px] px-3 py-1 border-r border-b border-[#E4E7EC] bg-white group-hover:bg-[#F8FBFF] text-center align-top'>
                                <p className='text-[#141522] font-semibold text-xs uppercase'>
                                  {product?.orderTitle || '-'}
                                </p>
                              </td>
                              <td className='sticky left-[120px] z-20 w-[230px] px-3 py-1 border-r border-b border-[#E4E7EC] bg-white group-hover:bg-[#F8FBFF] align-top shadow-[4px_0_8px_rgba(15,79,158,0.06)]'>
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
                                const stage = productStages[stageIndex] || {};
                                const isLast = stageIndex === headerStages.length - 1;
                                const stageQty = getStageQuantity(stage);
                                const staffAvatars = transformPoiStaffAndGroups(
                                  getStageStaffData(stage)
                                );
                                return (
                                  <React.Fragment
                                    key={`stage-body-${product?.id}-${headerStage?.id || stageIndex}`}
                                  >
                                    <td
                                      className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-center align-top ${
                                        isLast
                                          ? 'bg-[#FFFDF0]'
                                          : 'bg-white group-hover:bg-[#F8FBFF]'
                                      }`}
                                    >
                                    {isLast ? (
                                      <p className='text-[#D0D5DD] font-bold text-xl'>
                                        {stageQty > 0 ? formatNumber(stageQty) : 0}
                                      </p>
                                    ) : getStageProductName(stage) !== '-' ? (
                                      <div className='flex flex-col gap-1 text-left'>
                                        <p className='text-[#141522] font-semibold text-xs leading-4'>
                                          {getStageProductName(stage)}
                                        </p>
                                        {getStageProductCode(stage) ? (
                                          <p className='text-[#667085] font-normal text-[10px] leading-4 uppercase'>
                                            {getStageProductCode(stage)}
                                          </p>
                                        ) : null}
                                      </div>
                                    ) : (
                                      <span className='text-[#141522] font-semibold text-sm'>-</span>
                                    )}
                                    </td>
                                    <td
                                      className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-center align-top ${
                                        isLast
                                          ? 'bg-[#FFFDF0]'
                                          : 'bg-white group-hover:bg-[#F8FBFF]'
                                      }`}
                                    >
                                      {!isLast && stageQty > 0
                                        ? <span className='text-[#141522] font-semibold text-sm'>{formatNumber(stageQty)}</span>
                                        : <span className='text-[#141522] font-semibold text-sm'>-</span>}
                                    </td>
                                    <td
                                      className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-center align-top ${
                                        isLast
                                          ? 'bg-[#FFFDF0]'
                                          : 'bg-white group-hover:bg-[#F8FBFF]'
                                      }`}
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
          ) : (
            <NoData />
          )}

          <div className='flex items-center justify-between gap-2 shrink-0'>
            {productionOrders?.length != 0 && (
              <ContainerPagination>
                <Pagination
                  postsPerPage={limit}
                  totalPosts={Number(countAll)}
                  paginate={paginate}
                  currentPage={router.query?.page || 1}
                />
              </ContainerPagination>
            )}
            <DropdowLimit sLimit={sLimit} limit={limit} dataLang={dataLang} />
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default ProductionInput;

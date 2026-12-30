import ButtonAnimationNew from '@/components/common/button/ButtonAnimationNew';
import SelectComponentNew from '@/components/common/select/SelectComponentNew';
import { MagnifyingGlassIcon } from '@/components/icons';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { AvatarStack } from '@/components/UI/common/user';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import OnResetData from '@/components/UI/btnResetData/btnReset';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import Loading from '@/components/UI/loading/loading';
import MultiValue from '@/components/UI/mutiValue/multiValue';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import { useSearchStaffs } from '@/hooks/common/useStaffs';
import { useLookupStages } from '@/managers/api/piecework-wage/useImportOutput';
import { useInternalPlansSearchCombobox } from '@/hooks/common/useInternalPlans';
import { useItemsVariantSearchCombobox } from '@/hooks/common/useItems';
import { useOrdersSearchCombobox } from '@/hooks/common/useOrder';
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems';
import usePagination from '@/hooks/usePagination';
import useSetingServer from '@/hooks/useConfigNumber';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { AnimatePresence, motion } from 'framer-motion';
import { debounce } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useMemo, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import 'react-datepicker/dist/react-datepicker.css';
import { useProductionOrdersCombobox } from '../productions-orders/hooks/useProductionOrdersCombobox';
import { useProductionOrdersComboboxDetail } from '../productions-orders/hooks/useProductionOrdersComboboxDetail';
import { useProductInput } from './hooks/useProductInput';

const FIXED_ORDER_WIDTH = 120;
const FIXED_REFERENCE_WIDTH = 160;
const FIXED_PRODUCT_WIDTH = 230;
const FIXED_COLUMNS_WIDTH = FIXED_ORDER_WIDTH + FIXED_REFERENCE_WIDTH + FIXED_PRODUCT_WIDTH;
const STAGE_COLUMNS_WIDTH = 360;
const HEADER_SECOND_ROW_TOP = 40;

const getStageName = stage =>
  stage?.stage_name || stage?.name_stage || stage?.name || stage?.title || '-';

const getStageItems = stage => (Array.isArray(stage?.items) ? stage.items : []);

const getStageItemsInfo = stage => {
  const items = getStageItems(stage) || [];
  if (!items.length) return [];

  return items.map(item => ({
    name: item?.product_info?.item_name || item?.item_name || item?.product_name || item?.name || '-',
    code: item?.product_info?.item_code || item?.item_code || item?.product_code || item?.code || '',
    variation: item?.product_info?.variation || item?.product_info?.product_variation || item?.variation || item?.product_variation || '',
  }));
};

const getStageQuantity = stage =>
  getStageItems(stage).reduce(
    (total, item) => total + Number(item?.total_quantity ?? item?.quantity ?? 0),
    0
  );

const getStageStaffData = stage =>
  getStageItems(stage).flatMap(item => {
    if (Array.isArray(item?.staffs)) return item.staffs;
    if (Array.isArray(item?.staff)) return item.staff;
    return [];
  });

const getTotalWorkingMinutes = staffs => {
  if (!Array.isArray(staffs)) return 0;
  const totalSeconds = staffs.reduce((total, staff) => {
    return total + (staff?.total_working_seconds || 0);
  }, 0);
  return Math.round(totalSeconds / 60);
};

const formatWorkingTime = staffs => {
  const totalMinutes = getTotalWorkingMinutes(staffs);

  if (totalMinutes < 60) {
    return `${totalMinutes} phút`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (minutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h${String(minutes).padStart(2, '0')}`;
};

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

const now = new Date();
const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
const productionInputDateRangeCookieKey = 'productionInputDateRange';

// Load stage filter from cookie
const getInitialStages = () => {
  try {
    const savedStages = Cookies.get('productionInputStages');
    if (savedStages) {
      return JSON.parse(savedStages);
    }
  } catch (error) {
    console.error('Error loading stages from cookie:', error);
  }
  return [];
};

const getInitialDateRange = () => {
  try {
    const savedDateRange = Cookies.get(productionInputDateRangeCookieKey);
    if (savedDateRange) {
      const parsedDateRange = JSON.parse(savedDateRange);

      return {
        startDate: parsedDateRange?.startDate ? new Date(parsedDateRange.startDate) : currentMonthStart,
        endDate: parsedDateRange?.endDate ? new Date(parsedDateRange.endDate) : currentMonthEnd,
      };
    }
  } catch (error) {
    console.error('Error loading date range from cookie:', error);
  }

  return { startDate: currentMonthStart, endDate: currentMonthEnd };
};

const initialState = {
  keySearch: '',
  search: '',
  idBranch: null,
  valueOrders: null,
  valuePlan: null,
  valueProductionOrders: null,
  valueProductionOrdersDetail: null,
  valueProducts: [],
  valueStaff: null,
  valueStages: getInitialStages(),
  searchOrders: '',
  searchPlan: '',
  searchPODetail: '',
  searchItemsVariant: '',
  searchProductionOrders: '',
  valueDate: getInitialDateRange(),
};

const ProductionInput = props => {
  const dataLang = props.dataLang;
  const router = useRouter();
  const { paginate } = usePagination();
  const dataSeting = useSetingServer();
  const { limit, updateLimit: sLimit } = useLimitAndTotalItems();
  const [isState, setIsState] = useState(initialState);

  // Save stage filter to cookie whenever it changes
  useEffect(() => {
    try {
      if (Array.isArray(isState.valueStages) && isState.valueStages.length > 0) {
        Cookies.set('productionInputStages', JSON.stringify(isState.valueStages), { expires: 30 });
      } else {
        Cookies.remove('productionInputStages');
      }
    } catch (error) {
      console.error('Error saving stages to cookie:', error);
    }
  }, [isState.valueStages]);

  useEffect(() => {
    try {
      if (isState.valueDate?.startDate || isState.valueDate?.endDate) {
        Cookies.set(
          productionInputDateRangeCookieKey,
          JSON.stringify({
            startDate: isState.valueDate?.startDate || null,
            endDate: isState.valueDate?.endDate || null,
          }),
          { expires: 30 }
        );
      } else {
        Cookies.remove(productionInputDateRangeCookieKey);
      }
    } catch (error) {
      console.error('Error saving date range to cookie:', error);
    }
  }, [isState.valueDate]);

  const queryState = key => setIsState(prev => ({ ...prev, ...key }));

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

  // radio filter removed — both Orders and Plan are shown

  const params = {
    search: isState.keySearch,
    limit: limit,
    page: router.query?.page || 1,
    // branch filter removed
    date_start: isState.valueDate?.startDate != null ? formatMoment(isState.valueDate?.startDate, 'DD/MM/YYYY') : null,
    date_end: isState.valueDate?.endDate != null ? formatMoment(isState.valueDate?.endDate, 'DD/MM/YYYY') : null,
    status: router.query?.tab !== 'all' && router.query?.tab != null ? router.query?.tab : null,
    orders_id: isState.valueOrders?.value ? [isState.valueOrders.value] : null,
    internal_plans_id: isState.valuePlan?.value ? [isState.valuePlan.value] : null,
    search_staff_ids: isState.valueStaff?.value ? [isState.valueStaff.value] : [],
    search_stage_ids: isState.valueStages?.length > 0 ? isState.valueStages.map(s => s.value) : [],
    _po_id: isState.valueProductionOrders?.value || null,
    _pod_id: isState.valueProductionOrdersDetail?.value || null,
    item_variation_id: isState.valueProducts?.length > 0 ? isState.valueProducts.map(e => e?.e?.item_variation_id) : null,
  };
  const { data: staffSearchResponse } = useSearchStaffs({ enabled: true });
  const listStaffs = useMemo(() => {
    const staffs = staffSearchResponse?.data?.staffs || [];
    return Array.isArray(staffs)
      ? staffs.map(staff => ({
        label: staff?.full_name || staff?.name || 'Không tên',
        value: staff?.staffid || staff?.staff_id || staff?.id,
      }))
      : [];
  }, [staffSearchResponse]);
  const { data: lookupStages } = useLookupStages();
  const stageList = Array.isArray(lookupStages?.data?.stages)
    ? lookupStages.data.stages
    : Array.isArray(lookupStages?.stages)
      ? lookupStages.stages
      : [];
  const stageOptions = stageList.map(s => ({
    label: s.name || s.code || s.stage_name || s.title || s.name_stage,
    value: s.id || s.stage_id,
  }));
  const { data: listOrders = [] } = useOrdersSearchCombobox(isState.searchOrders);
  const { data: listPlan = [] } = useInternalPlansSearchCombobox(isState.searchPlan);
  const { data: comboboxProductionOrdersDetail = [] } = useProductionOrdersComboboxDetail(isState.searchPODetail);
  const { data: listProducts = [] } = useItemsVariantSearchCombobox(isState.searchItemsVariant);
  const { data: comboboxProductionOrders = [] } = useProductionOrdersCombobox(isState.searchProductionOrders);
  

  const { data: productInputData, isLoading: isLoadingTable, refetch } = useProductInput(params.page, limit, {
    params: {
      search: params.search || '',
      date_start: params.date_start || '',
      date_end: params.date_end || '',
      status: params.status || '',
      orders_id: params.orders_id || '',
      internal_plans_id: params.internal_plans_id || '',
      search_staff_ids: params.search_staff_ids || [],
      search_stage_ids: params.search_stage_ids || [],
      _po_id: params._po_id || '',
      _pod_id: params._pod_id || '',
      item_variation_id: params.item_variation_id || '',
    },
  });

  const productInputPayload = productInputData?.data || productInputData?.result || productInputData || {};

  const productionOrderGroups = useMemo(() => {
    const groups = productInputPayload?.output?.aaData || [];
    return Array.isArray(groups) ? groups : [];
  }, [productInputPayload]);

  const countAll =
    productInputPayload?.output?.iTotalDisplayRecords ||
    productInputPayload?.output?.iTotalRecords ||
    productionOrderGroups.length ||
    0;

  const allProducts = useMemo(() => {
    return productionOrderGroups.flatMap(order => {
      return (order?.listPOItems || []).flatMap(poItem => {
        const products = Array.isArray(poItem?.items_products) ? poItem.items_products : [];

        return products.map(product => ({
          ...product,
          orderTitle:
            poItem?.reference_no ||
            product?.reference_no_detail ||
            product?.reference_no ||
            order?.reference_no ||
            order?.title ||
            '-',
          orderReferenceNo: order?.reference_no || product?.reference_no || product?.reference_no_detail || '-',
          requestedQuantity: product?.quantity ?? product?.total_quantity ?? 0,
          company: product?.company || poItem?.company || order?.company || '',
          orderDate: order?.date || null,
        }));
      });
    });
  }, [productionOrderGroups]);

  const isLoading = isLoadingTable;

  const headerStages = useMemo(() => {
    return productInputPayload?.headers || [];
  }, [allProducts, productInputPayload]);

  const resolveStageForHeader = (product, headerStage) => {
    const allStages = [
      ...(Array.isArray(product?.stages_semi) ? product.stages_semi : []),
      ...(Array.isArray(product?.stages_finish) ? product.stages_finish : []),
      ...(Array.isArray(product?.stages) ? product.stages : []),
    ];

    return (
      allStages.find(stage => String(stage?.stage_id ?? stage?.id) === String(headerStage?.id)) ||
      allStages.find(stage => String(stage?.name_stage || '').trim() === String(headerStage?.name || '').trim()) ||
      {}
    );
  };

  const minTableWidth = Math.max(
    900,
    FIXED_COLUMNS_WIDTH + headerStages.length * STAGE_COLUMNS_WIDTH
  );

  const formatNumber = num => formatNumberConfig(+num, dataSeting);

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
                          } relative border  bg-white pl-2 3xl:h-9 h-8 text-base-default 3xl:w-[230px] w-[200px] focus:outline-none placeholder:text-[#3A3E4C] 3xl:placeholder:text-sm placeholder:text-xs placeholder:font-normal`}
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
                    <div className='3xl:size-5 size-4'>
                      <MagnifyingGlassIcon className='size-full' />
                    </div>
                  }
                  hideTitle={true}
                  className={`${isOpenSearch ? 'rounded-r-lg bg-[#1760B9] text-white border-[#3276FA]' : 'rounded-lg text-[#9295A4] border-[#D0D5DD]'
                    } flex items-center justify-center 3xl:w-9 w-8 3xl:h-9 h-8 shrink-0 border`}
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
                    startDate: value?.startDate || null,
                    endDate: value?.endDate || null,
                  },
                });
              }}
              className='text-base-default w-[100px] z-[51] min-w-[120px] 2xl:min-w-[150px]'
            />

            <div className='space-y-1 w-[150px] min-w-[150px] 2xl:w-[170px] 2xl:min-w-[170px]'>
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
              />
            </div>

            <div className='space-y-1 w-[200px] min-w-[200px]'>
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
              />
            </div>

            {/* <div className='space-y-1 w-[185px] min-w-[185px]'>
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
            </div> */}

            {/* <div className='space-y-1 w-[180px] min-w-[180px]'>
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
            </div> */}

            <div className='space-y-1 w-[160px] min-w-[160px] xl:w-[170px] 2xl:min-w-[170px]'>
              <SelectComponentNew
                isClearable={true}
                value={isState.valueStaff}
                options={listStaffs}
                onChange={e => handleFilter('valueStaff', e)}
                classParent='ml-0 text-sm'
                classNamePrefix={'productionSmoothing'}
                placeholder={dataLang?.productions_orders_filter_staff || 'Nhân viên'}
              />
            </div>

            <div className='space-y-1 w-[180px] min-w-[180px] 2xl:w-[250px] 2xl:min-w-[250px]'>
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

            <div className='ml-auto flex items-center gap-2 shrink-0'>
              <div className='shrink-0'>
                <OnResetData
                  sOnFetching={() => { }}
                  onClick={() => refetch()}
                  className='h-9 3xl:h-9 py-0 px-3 text-xs'
                />
              </div>
              <div className='relative space-y-1 w-[170px] min-w-[170px] 2xl:w-[180px] 2xl:min-w-[180px]'>
                {Array.isArray(isState.valueStages) && isState.valueStages.length > 0 && (
                  <span className='absolute -top-2 -right-2 z-[2] min-w-5 h-5 px-1.5 bg-[#EE1E1E] text-white text-[10px] font-bold flex items-center justify-center shadow'>
                    {isState.valueStages.length}
                  </span>
                )}

                <SelectComponentNew
                  isClearable={true}
                  isMulti={true}
                  value={isState.valueStages}
                  options={stageOptions}
                  onChange={e => handleFilter('valueStages', e)}
                  classParent='ml-0 text-sm'
                  classNamePrefix='stageFilterSelect'
                  placeholder={dataLang?.productions_orders_filter_stage || 'Công đoạn'}
                  components={{ MultiValue }}
                  maxShowMuti={1}
                  menuPlacement='auto'
                  menuPosition='fixed'
                  styles={{
                    control: (provided, state) => ({
                      ...provided,
                      minHeight: '36px',
                      borderRadius: '10px',
                      borderColor: isState.valueStages?.length > 0 ? '#1760B9' : '#D0D5DD',
                      background: isState.valueStages?.length > 0 ? '#EEF6FF' : '#FFFFFF',
                      boxShadow: state.isFocused
                        ? '0 0 0 3px rgba(23, 96, 185, 0.16)'
                        : isState.valueStages?.length > 0
                          ? '0 4px 12px rgba(15, 79, 158, 0.12)'
                          : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: '#1760B9',
                        background: '#F5FAFF',
                      },
                    }),
                    valueContainer: provided => ({
                      ...provided,
                      flexWrap: 'nowrap',
                      overflow: 'hidden',
                      paddingLeft: '10px',
                    }),
                    placeholder: provided => ({
                      ...provided,
                      color: '#0F4F9E',
                      fontWeight: 700,
                      fontSize: '13px',
                    }),
                    singleValue: provided => ({
                      ...provided,
                      color: '#0F4F9E',
                      fontWeight: 700,
                    }),
                    multiValue: provided => ({
                      ...provided,
                      backgroundColor: '#D6E7FF',
                      borderRadius: '999px',
                      border: '1px solid #B7D6FF',
                    }),
                    multiValueLabel: provided => ({
                      ...provided,
                      color: '#0F4F9E',
                      fontWeight: 700,
                      fontSize: '12px',
                      paddingLeft: '8px',
                    }),
                    multiValueRemove: provided => ({
                      ...provided,
                      color: '#0F4F9E',
                      borderRadius: '999px',
                      ':hover': {
                        backgroundColor: '#B7D6FF',
                        color: '#0F4F9E',
                      },
                    }),
                    dropdownIndicator: provided => ({
                      ...provided,
                      color: '#0F4F9E',
                      ':hover': {
                        color: '#1760B9',
                      },
                    }),
                    clearIndicator: provided => ({
                      ...provided,
                      color: '#EE1E1E',
                      ':hover': {
                        color: '#C10007',
                      },
                    }),
                    menu: provided => ({
                      ...provided,
                      zIndex: 9999,
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: '0 12px 32px rgba(15, 79, 158, 0.18)',
                    }),
                    option: (provided, state) => ({
                      ...provided,
                      fontSize: '13px',
                      fontWeight: state.isSelected ? 700 : 500,
                      color: state.isSelected ? '#0F4F9E' : '#344054',
                      backgroundColor: state.isSelected
                        ? '#D6E7FF'
                        : state.isFocused
                          ? '#EEF6FF'
                          : '#FFFFFF',
                      cursor: 'pointer',
                    }),
                  }}
                />
              </div>
            </div>
          </div>

          {/* <div className='grid w-full shrink-0 grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 3xl:grid-cols-4 gap-3'>
            <div className='space-y-1'>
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

            <div className='space-y-1'>
              <RadioDropdown />
            </div>

            <div className='space-y-1'>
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

            <div className='space-y-1'>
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

            <div className='space-y-1'>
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

            <div className='space-y-1'>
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

            <div className='space-y-1 md:col-span-2 2xl:col-span-3 3xl:col-span-2'>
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
          </div> */}

          {isLoading ? (
            <Loading className='h-80' color='#0f4f9e' />
          ) : allProducts.length > 0 ? (
            <div className='flex-1 min-h-0 overflow-hidden'>
              <div className='border border-[#B7D6FF] rounded-lg overflow-hidden bg-white h-full flex flex-col'>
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
                      <thead className='sticky top-0 z-50 bg-[#EEF6FF]'>
                        <tr className='bg-[#EEF6FF]'>
                          <th
                            rowSpan={2}
                            className='sticky top-0 left-0 z-50 w-[120px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-center text-[#141522] font-semibold text-xs'
                          >
                            Mã Lệnh SX
                          </th>
                          <th
                            rowSpan={2}
                            className='sticky top-0 left-[120px] z-50 w-[160px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-left text-[#141522] font-semibold text-xs shadow-[inset_-1px_0_0_#D7E6FA,4px_0_8px_rgba(15,79,158,0.08)]'
                          >
                            Số đơn hàng
                          </th>
                          <th
                            rowSpan={2}
                            className='sticky top-0 left-[280px] z-50 w-[230px] px-3 py-4 border-b border-[#D7E6FA] bg-[#EEF6FF] text-left text-[#141522] font-semibold text-xs shadow-[inset_-1px_0_0_#D7E6FA,4px_0_8px_rgba(15,79,158,0.08)]'
                          >
                            Thành phẩm
                          </th>
                          {headerStages.map((stage, index) => {
                            const isProductStage = Number(stage?.is_product) === 1;
                            return (
                              <th
                                key={`stage-head-${stage?.id || index}`}
                                colSpan={isProductStage ? 2 : 3}
                                className={`sticky top-0 z-30 px-3 py-3 border-r border-b border-[#D7E6FA] text-center font-bold text-xs uppercase ${isProductStage
                                  ? 'bg-[#FFD426] text-[#5D4500]'
                                  : 'bg-[#EEF6FF] text-[#003DB5]'
                                  }`}
                              >
                                {getStageName(stage)}
                              </th>
                            );
                          })}
                        </tr>
                        <tr>
                          {headerStages.map((stage, index) => {
                            const isProductStage = Number(stage?.is_product) === 1;
                            return (
                              <React.Fragment key={`stage-sub-head-${stage?.id || index}`}>
                                {!isProductStage && (
                                  <th
                                    style={{ top: `${HEADER_SECOND_ROW_TOP}px` }}
                                    className={`sticky z-30 w-[160px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] bg-[#EEF6FF] text-[#475467]`}
                                  >
                                    BTP
                                  </th>
                                )}
                                <th
                                  style={{ top: `${HEADER_SECOND_ROW_TOP}px` }}
                                  className={`sticky z-30 w-[80px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${isProductStage
                                    ? 'bg-[#FFF9D8] text-[#8A6500]'
                                    : 'bg-[#EEF6FF] text-[#475467]'
                                    }`}
                                >
                                  S.Lượng
                                </th>
                                <th
                                  style={{ top: `${HEADER_SECOND_ROW_TOP}px` }}
                                  className={`sticky z-30 w-[120px] px-3 py-2 border-r border-b border-[#D7E6FA] text-center font-semibold text-[11px] ${isProductStage
                                    ? 'bg-[#FFF9D8] text-[#8A6500]'
                                    : 'bg-[#EEF6FF] text-[#475467]'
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
                                <div className='flex flex-col gap-0'>
                                  <p className='text-[#141522] font-semibold text-xs uppercase'>
                                    {product?.orderReferenceNo || '-'}
                                  </p>
                                </div>
                              </td>
                              <td className='sticky left-[120px] z-20 w-[160px] px-3 py-1 border-r border-b border-[#E4E7EC] bg-white group-hover:bg-[#F8FBFF] align-top shadow-[4px_0_8px_rgba(15,79,158,0.06)]'>
                                <div className='flex flex-col gap-0'>
                                  <p className='text-[#141522] font-semibold text-xs uppercase'>
                                    {product?.orderTitle || '-'}
                                  </p>
                                  {product?.company?.trim() ? (
                                    <p className='text-[#667085] font-normal text-[10px] leading-4'>
                                      {product.company}
                                    </p>
                                  ) : null}
                                  {Number(product?.requestedQuantity || 0) > 0 ? (
                                    <p className='text-[#16A34A] font-medium text-[10px] leading-4'>
                                      SL Yêu cầu: {formatNumber(product.requestedQuantity)}
                                    </p>
                                  ) : null}
                                </div>
                              </td>
                              <td className='sticky left-[280px] z-20 w-[230px] px-3 py-1 border-r border-b border-[#E4E7EC] bg-white group-hover:bg-[#F8FBFF] align-top shadow-[4px_0_8px_rgba(15,79,158,0.06)]'>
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
                                const stage = resolveStageForHeader(product, headerStage);
                                const isProductStage = Number(headerStage?.is_product) === 1;
                                const stageQty = getStageQuantity(stage);
                                const stageStaffData = getStageStaffData(stage);
                                const staffAvatars = transformPoiStaffAndGroups(stageStaffData);
                                const stageItems = getStageItems(stage) || [];
                                return (
                                  <React.Fragment
                                    key={`stage-body-${product?.id}-${headerStage?.id || stageIndex}`}
                                  >
                                    {!isProductStage && (
                                      <td
                                        className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-left align-top bg-white group-hover:bg-[#F8FBFF]`}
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
                                                      <p className='text-[#48495b] font-normal text-xs leading-4'>
                                                        {it.name}
                                                      </p>
                                                      {hasCode ? (
                                                        <p className='text-[#667085] font-normal text-[10px] leading-4 uppercase'>
                                                          {it.code}{!hasVariation && !isLast ? <span className='text-[#141522] font-semibold'>,</span> : null}
                                                        </p>
                                                      ) : null}
                                                      {hasVariation ? (
                                                        <p className='text-[#667085] font-normal text-[10px] leading-4'>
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
                                      className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-center align-top ${isProductStage
                                        ? 'bg-[#FFFDF0]'
                                        : 'bg-white group-hover:bg-[#F8FBFF]'
                                        }`}
                                    >
                                      {isProductStage ? (
                                        <p className='text-[#D0D5DD] font-bold text-xl text-center'>
                                          {stageQty > 0 ? formatNumber(stageQty) : 0}
                                        </p>
                                      ) : (
                                        (() => {
                                          if (!Array.isArray(stageItems) || stageItems.length === 0) {
                                            return <span className='block w-full text-center text-[#141522] font-semibold text-sm'>-</span>;
                                          }

                                          return (
                                            <div className='flex flex-col items-center gap-2'>
                                              {stageItems.map((it, i) => {
                                                const qty = Number(it?.total_quantity ?? it?.quantity ?? 0);
                                                return (
                                                  <div key={`qty-${i}`} className='min-h-[70px] py-1 flex items-center justify-center'>
                                                    <div className='text-[#141522] font-semibold text-sm text-center'>
                                                      {qty > 0 ? formatNumber(qty) : '-'}
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          );
                                        })()
                                      )}
                                    </td>
                                    <td
                                      className={`px-3 py-4 border-r border-b border-[#E4E7EC] text-left align-top ${isProductStage
                                        ? 'bg-[#FFFDF0]'
                                        : 'bg-white group-hover:bg-[#F8FBFF]'
                                        }`}
                                    >
                                      {(() => {
                                        if (!Array.isArray(stageItems) || stageItems.length === 0) {
                                          return <span className='block w-full text-center text-[#141522] text-sm'>-</span>;
                                        }

                                        return (
                                          <div className='flex flex-col items-start gap-2'>
                                            {stageItems.map((it, i) => {
                                              const itemStaffs = Array.isArray(it?.staffs)
                                                ? it.staffs
                                                : Array.isArray(it?.staff)
                                                  ? it.staff
                                                  : [];
                                              const people = transformPoiStaffAndGroups(itemStaffs);

                                              return (
                                                <div key={`staff-${i}`} className='flex items-start gap-3 min-h-[64px] py-1'>
                                                  <div className='flex flex-col items-start gap-1'>
                                                    {people?.length > 0 ? (
                                                      <AvatarStack
                                                        people={people}
                                                        size={24}
                                                        className='!p-1'
                                                        showSingleName={false}
                                                      />
                                                    ) : (
                                                      <span className='text-[#141522] font-semibold text-sm'>-</span>
                                                    )}
                                                    <div className='text-[#667085] font-semibold text-xs px-2 py-1 bg-[#E4E7EC] rounded'>
                                                      {formatWorkingTime(itemStaffs)}
                                                    </div>
                                                  </div>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        );
                                      })()}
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
            {Number(countAll) !== 0 && (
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

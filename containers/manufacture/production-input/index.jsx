import apiProductionsOrders from '@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders';
import TabFilter from '@/components/UI/TabFilter';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { AvatarStack } from '@/components/UI/common/user';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import { optionsQuery } from '@/configs/optionsQuery';
import { useBranchList } from '@/hooks/common/useBranch';
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems';
import usePagination from '@/hooks/usePagination';
import useSetingServer from '@/hooks/useConfigNumber';
import useTab from '@/hooks/useTab';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { useQuery } from '@tanstack/react-query';
import { debounce } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useMemo, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';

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
  idBranch: null,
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

  const params = {
    search: isState.keySearch,
    limit: limit,
    page: router.query?.page || 1,
    branch_id: isState.idBranch != null ? isState.idBranch.value : null,
    date_start: isState.valueDate?.startDate != null ? formatMoment(isState.valueDate?.startDate, 'DD/MM/YYYY') : null,
    date_end: isState.valueDate?.endDate != null ? formatMoment(isState.valueDate?.endDate, 'DD/MM/YYYY') : null,
    status: router.query?.tab !== 'all' && router.query?.tab != null ? router.query?.tab : null,
  };

  const { data: listBranch = [] } = useBranchList();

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

  const _HandleOnChangeKeySearch = debounce(({ target: { value } }) => {
    queryState({ keySearch: value });
    router.replace({ pathname: router.route, query: { tab: router.query?.tab } });
  }, 500);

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
          <div className='w-full items-center flex justify-between gap-2 shrink-0'>
            <div className='flex gap-3 items-center w-full'>
              <SearchComponent
                colSpan={1}
                dataLang={dataLang}
                placeholder={dataLang?.branch_search || 'Tìm kiếm...'}
                onChange={_HandleOnChangeKeySearch.bind(this)}
              />
              <DateToDateComponent
                colSpan={1}
                value={isState.valueDate}
                onChange={e => queryState({ valueDate: e })}
              />
              <SelectComponent
                options={[
                  { value: '', label: dataLang?.purchase_order_table_branch || 'Chi nhánh', isDisabled: true },
                  ...listBranch,
                ]}
                onChange={e => queryState({ idBranch: e })}
                value={isState.idBranch}
                placeholder={dataLang?.purchase_order_table_branch || 'Chi nhánh'}
                isClearable={true}
                colSpan={1}
              />
            </div>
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

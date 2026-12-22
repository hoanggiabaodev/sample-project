import apiUnitPrice from '@/Api/apiPieceworkWage/unit-price/apiUnitPrice';
import { TrashIcon } from '@/components/icons';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import OnResetData from '@/components/UI/btnResetData/btnReset';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { LayOutTableDynamic } from '@/components/UI/common/layout';
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table';
import { TagColorLime, TagColorSky } from '@/components/UI/common/Tag/TagStatus';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import MultiValue from '@/components/UI/mutiValue/multiValue';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import PopupConfirmSimple from '@/components/UI/popupConfim/popupConfirmSimple';
import { CONFIRM_DELETION, TITLE_DELETE } from '@/constants/delete/deleteTable';
import { WARNING_ACTION_STATUS_ROLE, WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus';
import { useStageLookup } from '@/hooks/common/useStages';
import useSetingServer from '@/hooks/useConfigNumber';
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems';
import usePagination from '@/hooks/usePagination';
import useActionRole from '@/hooks/useRole';
import useStatusExprired from '@/hooks/useStatusExprired';
import useToast from '@/hooks/useToast';
import formatMoneyConfig from '@/utils/helpers/formatMoney';
import { useQuery } from '@tanstack/react-query';
import { debounce } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import EditIcon from '@/components/icons/common/EditIcon';
import PopupFormUnitPrice from './components/PopupFormUnitPrice';
import PopupImportUnitPrice from './components/PopupImportUnitPrice';

const BREADCRUMB_ITEMS = [
  { label: 'Lương sản lượng' },
  { label: 'Bảng đơn giá sản lượng' },
];

const TYPE_TABS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'products', label: 'Thành phẩm' },
  { key: 'semi_products', label: 'Bán thành phẩm' },
];

const PieceworkUnitPrice = props => {
  const dataLang = props?.dataLang;
  const dataSeting = useSetingServer();
  const isShow = useToast();
  const router = useRouter();
  const statusExprired = useStatusExprired();
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkAdd, checkEdit, checkDelete } = useActionRole(auth, 'production_output_prices');
  const modulePermission = auth?.production_output_prices || Object.values(auth || {}).find(item => item?.module === 'production_output_prices');
  const hasPermissionConfig = Boolean(auth && Object.keys(auth).length > 0);
  const canView = role == true || !hasPermissionConfig || Number(modulePermission?.is_view) === 1;
  const canCreate = role == true || checkAdd || Number(modulePermission?.is_create) === 1;
  const canEdit = role == true || checkEdit || Number(modulePermission?.is_edit) === 1;
  const canDelete = role == true || checkDelete || Number(modulePermission?.is_delete) === 1;
  const canImport = canCreate || canEdit;
  const { paginate } = usePagination();
  const { limit, updateLimit: sLimit } = useLimitAndTotalItems();
  const effectiveLimit = useMemo(() => (limit && Number(limit) > 0 ? Number(limit) : 15), [limit]);
  const currentPage = useMemo(() => Number(router.query?.page) || 1, [router.query?.page]);

  const [keySearch, setKeySearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedStages, setSelectedStages] = useState([]);
  const [stageSearch, setStageSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: listStage = [] } = useStageLookup(stageSearch ? { search: stageSearch } : {});

  const handleSearchStage = useMemo(() => debounce(val => setStageSearch(val || ''), 300), []);
  const handleSearchItem = useMemo(
    () =>
      debounce(event => {
        const value = event?.target?.value ?? '';
        setKeySearch(value);
      }, 300),
    []
  );

  const stageIds = useMemo(
    () => (selectedStages || []).map(item => item?.value).filter(v => v !== '' && v !== null && v !== undefined),
    [selectedStages]
  );

  const {
    data: listResponse,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['api_piecework_unit_prices', currentPage, effectiveLimit, keySearch, stageIds, activeTab],
    queryFn: async () => {
      return await apiUnitPrice.apiList({
        page: currentPage,
        limit: effectiveLimit,
        search: keySearch || undefined,
        stage_id: stageIds.length > 0 ? stageIds : undefined,
        type_products: activeTab,
      });
    },
    enabled: canView,
    keepPreviousData: true,
  });

  const { data: countsResponse, refetch: refetchCounts } = useQuery({
    queryKey: ['api_piecework_unit_prices_counts', keySearch, stageIds],
    queryFn: async () => {
      return await apiUnitPrice.apiCounts({
        search: keySearch || undefined,
        stage_id: stageIds.length > 0 ? stageIds : undefined,
      });
    },
    enabled: canView,
    keepPreviousData: true,
  });

  const tabCounts = countsResponse?.data?.counts || { all: 0, products: 0, semi_products: 0 };
  const handleRefreshAll = () => {
    refetch();
    refetchCounts();
  };

  const rows = listResponse?.data?.rResult || [];
  const totalRecords = Number(listResponse?.data?.output?.iTotalDisplayRecords || 0);

  const handleReset = () => {
    setKeySearch('');
    setSelectedStages([]);
    setStageSearch('');
    handleRefreshAll();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (!canDelete) {
      isShow('error', WARNING_ACTION_STATUS_ROLE);
      return;
    }
    setIsDeleting(true);
    try {
      const res = await apiUnitPrice.apiDelete(deleteTarget);
      if (Number(res?.result) === 1 || Number(res?.isSuccess) === 1) {
        isShow('success', res?.message || 'Xóa thành công');
        handleRefreshAll();
      } else {
        isShow('error', res?.message || 'Xóa thất bại');
      }
    } catch (error) {
      isShow('error', error?.response?.data?.message || 'Có lỗi xảy ra khi xóa');
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  if (!canView) {
    return (
      <div className='min-h-screen relative p-5'>
        <Breadcrumb items={BREADCRUMB_ITEMS} className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]' />
        <h2 className='mt-3 text-title-section text-[#52575E] capitalize font-medium'>
          Bảng đơn giá sản lượng
        </h2>
        <div className='mt-6 rounded-lg bg-white p-6 text-center text-[#667085]'>
          {WARNING_STATUS_ROLE}
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen relative'>
      <LayOutTableDynamic
        head={
          <Head>
            <title>Bảng đơn giá sản lượng</title>
          </Head>
        }
        breadcrumb={
          statusExprired ? (
            <EmptyExprired />
          ) : (
            <Breadcrumb
              items={BREADCRUMB_ITEMS}
              className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]'
            />
          )
        }
        titleButton={
          <>
            <h2 className='text-title-section text-[#52575E] capitalize font-medium'>
              Bảng đơn giá sản lượng
            </h2>
            <div className='flex items-center justify-end gap-2'>
              {canImport ? (
                <PopupImportUnitPrice onSuccess={handleRefreshAll} />
              ) : (
                <button
                  type='button'
                  onClick={() => isShow('error', WARNING_ACTION_STATUS_ROLE)}
                  className='!py-3 3xl:py-3 3xl:px-4 px-3 rounded-lg border border-blue-fmrp text-blue-fmrp responsive-text-sm font-medium'
                >
                  Import
                </button>
              )}
              {canCreate ? (
                <PopupFormUnitPrice onSuccess={handleRefreshAll} />
              ) : (
                <button
                  type='button'
                  onClick={() => isShow('error', WARNING_ACTION_STATUS_ROLE)}
                  className='responsive-text-sm 3xl:py-3 3xl:px-4 py-2 px-3 text-sm font-normal rounded-md bg-blue-fmrp text-white'
                >
                  + Tạo mới
                </button>
              )}
            </div>
          </>
        }
        table={
          <div className='flex flex-col h-full'>
            <div className='flex items-center gap-4 border-b border-[#E4E7EC] mb-3'>
              {TYPE_TABS.map(tab => {
                const isActive = activeTab === tab.key;
                const count = Number(tabCounts?.[tab.key] ?? 0);
                return (
                  <button
                    key={tab.key}
                    type='button'
                    onClick={() => setActiveTab(tab.key)}
                    className={`group inline-flex items-center gap-2 px-3 py-2.5 text-[16px] border-b-2 transition whitespace-nowrap ${isActive
                      ? 'border-blue-fmrp text-blue-fmrp font-semibold'
                      : 'border-transparent text-[#667085] font-medium hover:text-blue-fmrp'
                      }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`inline-flex items-center justify-center min-w-[22px] h-[20px] px-1.5 rounded-full text-xs font-medium text-white transition ${isActive
                        ? 'bg-blue-fmrp'
                        : 'bg-[#9295A4] group-hover:bg-blue-fmrp'
                        }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className='w-full items-center flex justify-between gap-2'>
              <div className='flex gap-3 items-center w-full'>
                <SearchComponent
                  alwaysOpen={true}
                  placeholder='Tìm kiếm mặt hàng...'
                  onChange={handleSearchItem}
                  colSpan={1}
                />
                <SelectComponent
                  options={listStage}
                  colSpan={1}
                  onChange={selected => setSelectedStages(selected || [])}
                  onInputChange={val => handleSearchStage(val)}
                  filterOption={() => true}
                  value={selectedStages}
                  placeholder='Công đoạn'
                  styles={{
                    control: base => ({
                      ...base,
                      minHeight: 42,
                      height: 42,
                      borderRadius: '8px',
                    }),
                  }}
                  isClearable={true}
                  isMulti={true}
                  closeMenuOnSelect={false}
                  components={{ MultiValue }}
                />
              </div>

              <div className='flex items-center justify-end space-x-2'>
                <OnResetData sOnFetching={() => { }} onClick={handleReset} />
              </div>
            </div>

            <Customscrollbar className='h-full overflow-y-auto'>
              <div className='w-full'>
                <HeaderTable gridCols={12}>
                  <ColumnTable colSpan={0.5} textAlign='center'>
                    STT
                  </ColumnTable>
                  <ColumnTable colSpan={3.5} textAlign='left'>
                    Mặt hàng
                  </ColumnTable>
                  <ColumnTable colSpan={2} textAlign='center'>
                    Loại
                  </ColumnTable>
                  <ColumnTable colSpan={2.5} textAlign='left'>
                    Công đoạn
                  </ColumnTable>
                  <ColumnTable colSpan={2} textAlign='right'>
                    Đơn giá sản lượng
                  </ColumnTable>
                  <ColumnTable colSpan={1.5} textAlign='center'>
                    Tác vụ
                  </ColumnTable>
                </HeaderTable>

                {isLoading || isFetching ? (
                  <Loading className='h-80' color='#0f4f9e' />
                ) : rows.length > 0 ? (
                  <div className='divide-y divide-slate-200 h-[100%]'>
                    {rows.map((item, index) => (
                      <RowTable key={item?.id ?? index} gridCols={12}>
                        <RowItemTable colSpan={0.5} textAlign='center'>
                          {(currentPage - 1) * effectiveLimit + index + 1}
                        </RowItemTable>
                        <RowItemTable colSpan={3.5} textAlign='left'>
                          <div className='flex items-center gap-3'>
                            <img
                              src={item?.product_images || '/icon/noimagelogo.png'}
                              alt={item?.product_name || 'product'}
                              className='size-12 rounded-lg object-cover shrink-0 bg-[#F2F4F7]'
                            />
                            <div className='flex flex-col gap-0.5 min-w-0'>
                              <span className='font-semibold text-[#171717] text-sm leading-tight'>
                                {item?.product_name || '-'}
                              </span>
                              <span className='text-xs text-[#667085]'>
                                {item?.unit_name ? `ĐVT: ${item.unit_name}` : '(None)'}
                              </span>
                              <span className='text-xs text-[#3276FA]'>
                                {item?.product_code || ''}
                              </span>
                            </div>
                          </div>
                        </RowItemTable>
                        <RowItemTable colSpan={2} className='flex items-center justify-center'>
                          {item?.type_products === 'products' ? (
                            <TagColorLime name={dataLang?.[item?.type_products_name] || 'Thành phẩm'} />
                          ) : (
                            <TagColorSky name={dataLang?.[item?.type_products_name] || 'Bán thành phẩm'} />
                          )}
                        </RowItemTable>
                        <RowItemTable colSpan={2.5} textAlign='left'>
                          {item?.stage_name || '-'}
                        </RowItemTable>
                        <RowItemTable colSpan={2} textAlign='right'>
                          {formatMoneyConfig(Number(item?.price || 0), dataSeting)}
                        </RowItemTable>
                        <RowItemTable colSpan={1.5} className='flex items-center justify-center space-x-2 text-center'>
                          {canEdit ? (
                            <PopupFormUnitPrice editData={item} onSuccess={handleRefreshAll} />
                          ) : (
                            <button
                              type='button'
                              onClick={() => isShow('error', WARNING_ACTION_STATUS_ROLE)}
                              className='group rounded-lg p-1.5 border border-transparent flex items-center justify-center'
                              title='Sửa'
                            >
                              <EditIcon className='size-4 text-[#003DA0]' />
                            </button>
                          )}
                          <button
                            type='button'
                            onClick={() => (canDelete ? setDeleteTarget(item?.id) : isShow('error', WARNING_ACTION_STATUS_ROLE))}
                            className='group hover:border-red-01 hover:bg-red-02 rounded-lg p-1.5 border border-transparent transition-all ease-in-out flex items-center justify-center'
                            title='Xóa'
                          >
                            <TrashIcon className='size-4 text-[#EE1E1E]' />
                          </button>
                        </RowItemTable>
                      </RowTable>
                    ))}
                  </div>
                ) : (
                  <NoData />
                )}
              </div>
            </Customscrollbar>
          </div>
        }
        pagination={
          <div className='flex items-center justify-between gap-2'>
            <ContainerPagination>
              <Pagination
                postsPerPage={effectiveLimit}
                totalPosts={totalRecords}
                paginate={paginate}
                currentPage={currentPage}
              />
            </ContainerPagination>

            <DropdowLimit sLimit={sLimit} limit={effectiveLimit} dataLang={dataLang} />
          </div>
        }
      />
      {deleteTarget && (
        <PopupConfirmSimple
          type='warning'
          isOpen={!!deleteTarget}
          onClose={() => !isDeleting && setDeleteTarget(null)}
          cancel={() => !isDeleting && setDeleteTarget(null)}
          save={handleConfirmDelete}
          title={TITLE_DELETE}
          subtitle={CONFIRM_DELETION}
        />
      )}
    </div>
  );
};

export default PieceworkUnitPrice;

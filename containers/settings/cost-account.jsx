import apiCategory from '@/Api/apiSettings/apiCategory';
import { BtnAction } from '@/components/UI/BtnAction';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import TitlePagination from '@/components/UI/common/ContainerPagination/TitlePagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table';
import { Container, ContainerBody } from '@/components/UI/common/layout';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import { useBranchList } from '@/hooks/common/useBranch';
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems';
import usePagination from '@/hooks/usePagination';
import useActionRole from '@/hooks/useRole';
import useStatusExprired from '@/hooks/useStatusExprired';
import useToast from '@/hooks/useToast';
import { WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus';
import formatNumber from '@/utils/helpers/formatnumber';
import { ArrowDown2 as IconDown, Minus as IconMinus } from 'iconsax-react';
import { debounce } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import PopupCategory from './components/popupCategory';
import PopupImportCostAccount from './components/PopupImportCostAccount';
import { useCategoryList } from './hooks/useCategory';
import { ListBtn_Setting } from './information';

const CostAccount = props => {
  const dataLang = props.dataLang;

  const router = useRouter();

  const statusExprired = useStatusExprired();

  const isShow = useToast();

  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const hasLoadedAuth = Boolean(auth && Object.keys(auth).length > 0);
  const checkView = Boolean(
    role || (auth && Object.values(auth).some(item => item?.module === 'costs' && Number(item?.is_view) === 1))
  );

  useEffect(() => {
    if (hasLoadedAuth && !checkView) {
      router.replace('/error/403');
    }
  }, [hasLoadedAuth, checkView, router]);

  const { paginate } = usePagination();

  const [keySearch, sKeySearch] = useState('');

  const { refetch: refetchBranch } = useBranchList();

  const { limit, updateLimit: sLimit } = useLimitAndTotalItems();

  const url = '/api_web/Api_cost/cost/?csrf_protection=true';

  const { data, isFetching, refetch } = useCategoryList(url, { search: keySearch, limit: limit, page: router.query?.page || 1 });

  const _HandleOnChangeKeySearch = debounce(({ target: { value } }) => {
    sKeySearch(value);
    router.replace({
      pathname: '/settings/cost-account',
      query: { tab: router.query?.tab },
    });
  }, 500);

  const dataSetting = useSelector(state => state.setings);

  return (
    <React.Fragment>
      <Head>
        <title>Hệ thống tài khoản</title>
      </Head>
      <Container>
        {statusExprired ? (
          <EmptyExprired />
        ) : (
          <div className='flex space-x-1 mt-4 3xl:text-sm 2xl:text-[11px] xl:text-[10px] lg:text-[10px]'>
            <h6 className='text-[#141522]/40'>{dataLang?.branch_seting || 'branch_seting'}</h6>
            <span className='text-[#141522]/40'>/</span>
            <h6>Hệ thống tài khoản</h6>
          </div>
        )}
        <div className='grid grid-cols-9 gap-5 h-[99%]'>
          <div className='col-span-2 sticky '>
            <div className='h-fit p-5 rounded bg-[#E2F0FE] space-y-3 mb-3'>
              <ListBtn_Setting dataLang={dataLang} />
            </div>
            <p className='w-full text-center text-[#667085] font-normal text-sm'>Phiên bản V{dataSetting?.versions}</p>
          </div>
          <ContainerBody>
            <div className='space-y-3 h-[96%] overflow-hidden'>
              <div className='flex items-center justify-between  mt-1 mr-2'>
                <h2 className=' 2xl:text-lg text-base text-[#52575E] capitalize'>Hệ thống tài khoản</h2>
                <div className='flex justify-end items-center gap-2'>
                  <PopupImportCostAccount dataLang={dataLang} onSuccess={refetch} />
                  <PopupCategory
                    onRefresh={refetch.bind(this)}
                    dataLang={dataLang}
                    className='responsive-text-sm xl:px-5 px-3 xl:py-2.5 py-1.5 bg-blue-fmrp text-white rounded-lg btn-animation hover:scale-105'
                  />
                </div>
              </div>
              <div className='h-[93%] flex flex-col gap-2'>
                <div className='bg-slate-100 w-full rounded flex items-center justify-between xl:p-3 p-2'>
                  <SearchComponent alwaysOpen dataLang={dataLang} onChange={_HandleOnChangeKeySearch.bind(this)} />
                  <div className=''>
                    <DropdowLimit sLimit={sLimit} limit={limit} dataLang={dataLang} />
                  </div>
                </div>
                <Customscrollbar className='flex-1 min-h-0 pb-10'>
                  <div className={`w-full`}>
                    <HeaderTable gridCols={14}>
                      <ColumnTable colSpan={1} textAlign={'center'}>
                        {'#'}
                      </ColumnTable>
                      <ColumnTable colSpan={2} textAlign={'left'}>
                        {'Mã tài khoản'}
                      </ColumnTable>
                      <ColumnTable colSpan={3} textAlign={'left'}>
                        {'Tên tài khoản'}
                      </ColumnTable>
                      <ColumnTable colSpan={1} textAlign={'center'}>
                        {dataLang?.expense_grant || 'expense_grant'}
                      </ColumnTable>
                      <ColumnTable colSpan={2} textAlign={'center'}>
                        {'Tài khoản chi phí'}
                      </ColumnTable>
                      <ColumnTable colSpan={2} textAlign={'right'}>
                        {dataLang?.branch_popup_payment_balance || 'Số dư đầu kỳ'}
                      </ColumnTable>
                      {/* <ColumnTable colSpan={2} textAlign={'left'}>
                        {dataLang?.expense_branch || 'expense_branch'}
                      </ColumnTable> */}
                      <ColumnTable colSpan={2} textAlign={'left'}>
                        {dataLang?.note || 'Ghi chú'}
                      </ColumnTable>
                      <ColumnTable colSpan={1} textAlign={'center'}>
                        {dataLang?.branch_popup_properties}
                      </ColumnTable>
                    </HeaderTable>
                    {isFetching ? (
                      <Loading className='h-80' color='#0f4f9e' />
                    ) : (
                      <React.Fragment>
                        {data?.rResult?.length == 0 && <NoData />}
                        <div className='divide-y divide-slate-200 min:h-[400px] h-[100%] max:h-[600px]'>
                          {data?.rResult?.map(e => (
                            <Items
                              onRefresh={refetch.bind(this)}
                              onRefreshOpt={refetchBranch.bind(this)}
                              dataLang={dataLang}
                              dataSetting={dataSetting}
                              key={e.id}
                              data={e}
                            />
                          ))}
                        </div>
                      </React.Fragment>
                    )}
                  </div>
                </Customscrollbar>
              </div>
            </div>
            {data?.rResult?.length != 0 && (
              <ContainerPagination>
                <TitlePagination dataLang={dataLang} totalItems={data?.output?.iTotalDisplayRecords} />
                <Pagination postsPerPage={limit} totalPosts={Number(data?.output?.iTotalDisplayRecords)} paginate={paginate} currentPage={router.query?.page || 1} />
              </ContainerPagination>
            )}
          </ContainerBody>
        </div>
      </Container>
    </React.Fragment>
  );
};

const Items = React.memo(props => {
  const [hasChild, sHasChild] = useState(false);

  const _ToggleHasChild = () => sHasChild(!hasChild);

  useEffect(() => {
    sHasChild(false);
  }, [props.data?.children?.length]);

  return (
    <div key={props.data?.id}>
      <RowTable gridCols={14}>
        <RowItemTable colSpan={1} className='flex justify-center'>
          <button
            disabled={props.data?.children?.length > 0 ? false : true}
            onClick={_ToggleHasChild.bind(this)}
            className={`${hasChild ? 'bg-red-600' : 'bg-green-600 disabled:bg-slate-300'
              } hover:opacity-80 hover:disabled:opacity-100 transition relative flex flex-col justify-center items-center h-5 w-5 rounded-full text-white outline-none`}
          >
            <IconMinus size={16} />
            <IconMinus size={16} className={`${hasChild ? '' : 'rotate-90'} transition absolute`} />
          </button>
        </RowItemTable>
        <RowItemTable colSpan={2}>{props.data?.code}</RowItemTable>
        <RowItemTable colSpan={3}>{props.data?.name}</RowItemTable>
        <RowItemTable colSpan={1} textAlign={'center'}>
          {props.data?.level}
        </RowItemTable>
        <RowItemTable colSpan={2} className='flex justify-center items-center'>
          <CostAccountToggle
            id={`cost-account-${props.data?.id}`}
            itemId={props.data?.id}
            defaultChecked={Boolean(Number(props.data?.is_cost ?? props.data?.is_cost_account))}
            onRefresh={props.onRefresh}
          />
        </RowItemTable>
        <RowItemTable colSpan={2} textAlign={'right'}>
          {Number(props.data?.opening_balance ?? props.data?.beginning_balance ?? 0) !== 0
            ? formatNumber(Number(props.data?.opening_balance ?? props.data?.beginning_balance ?? 0), props.dataSetting)
            : ''}
        </RowItemTable>
        {/* <RowItemTable colSpan={2} className='flex flex-wrap gap-1 items-center content-center'>
          {props.data?.branch?.map(e => (
            <TagBranch key={e?.id.toString()} className='w-fit h-fit'>
              {e?.name}
            </TagBranch>
          ))}
        </RowItemTable> */}
        <RowItemTable colSpan={2} className='flex flex-wrap gap-1 items-center content-center'>
          {props?.data?.note}
        </RowItemTable>
        <RowItemTable colSpan={1} className='flex justify-center items-center gap-1 mx-auto'>
          <PopupCategory onRefresh={props.onRefresh} onRefreshOpt={props.onRefreshOpt} dataLang={props.dataLang} data={props.data} dataOption={props.dataOption} />
          <BtnAction onRefresh={props.onRefresh} onRefreshGroup={props.onRefreshOpt} dataLang={props.dataLang} id={props.data?.id} type={'costs'} />
        </RowItemTable>
      </RowTable>
      {hasChild && (
        <div className='bg-slate-50/50'>
          {props.data?.children?.map(e => (
            <ItemsChild
              onRefresh={props.onRefresh}
              onRefreshOpt={props.onRefreshOpt}
              dataLang={props.dataLang}
              dataSetting={props.dataSetting}
              key={e.id}
              data={e}
              grandchild='0'
              children={e?.children?.map(e => (
                <ItemsChild
                  onRefresh={props.onRefresh}
                  onRefreshOpt={props.onRefreshOpt}
                  dataLang={props.dataLang}
                  dataSetting={props.dataSetting}
                  key={e.id}
                  data={e}
                  grandchild='1'
                  children={e?.children?.map(e => (
                    <ItemsChild onRefresh={props.onRefresh} onRefreshOpt={props.onRefreshOpt} dataLang={props.dataLang} dataSetting={props.dataSetting} key={e.id} data={e} grandchild='2' />
                  ))}
                />
              ))}
            />
          ))}
        </div>
      )}
    </div>
  );
});

const ItemsChild = React.memo(props => {
  // Chuẩn hóa level từ DB (1,2,3,4) về UI (0,1,2,3)
  const uiLevel = Math.max(0, Number(props.data?.level ?? 1) - 1);

  return (
    <React.Fragment key={props.data?.id}>
      <RowTable gridCols={14}>
        {uiLevel === 3 && (
          <RowItemTable colSpan={1} className='h-full flex justify-center items-center pl-24'>
            <IconDown className='rotate-45' />
          </RowItemTable>
        )}
        {uiLevel === 2 && (
          <RowItemTable colSpan={1} className=' h-full flex justify-center items-center pl-12'>
            <IconDown className='rotate-45' />
            <IconMinus className='mt-1.5' />
            <IconMinus className='mt-1.5' />
          </RowItemTable>
        )}
        {uiLevel === 1 && (
          <RowItemTable colSpan={1} className='h-full flex justify-center items-center '>
            <IconDown className='rotate-45' />
            <IconMinus className='mt-1.5' />
            <IconMinus className='mt-1.5' />
            <IconMinus className='mt-1.5' />
            <IconMinus className='mt-1.5' />
          </RowItemTable>
        )}
        <RowItemTable colSpan={2}>{props.data?.code}</RowItemTable>
        <RowItemTable colSpan={3} className={'truncate'} textAlign={'left'}>
          {props.data?.name}
        </RowItemTable>
        <RowItemTable
          colSpan={1}
          className='truncate'
          textAlign='center'
        >
          <span className='text-neutral-02 font-semibold'>
            {props.data?.level}
          </span>
        </RowItemTable>
        <RowItemTable colSpan={2} className='flex justify-center items-center'>
          <CostAccountToggle
            id={`cost-account-child-${props.data?.id}`}
            itemId={props.data?.id}
            defaultChecked={Boolean(Number(props.data?.is_cost ?? props.data?.is_cost_account))}
            onRefresh={props.onRefresh}
          />
        </RowItemTable>
        <RowItemTable colSpan={2} textAlign={'right'}>
          {Number(props.data?.opening_balance ?? props.data?.beginning_balance ?? 0) !== 0
            ? formatNumber(Number(props.data?.opening_balance ?? props.data?.beginning_balance ?? 0), props.dataSetting)
            : ''}
        </RowItemTable>
        {/* <RowItemTable colSpan={2} className='flex flex-wrap gap-1 items-center content-center'>
          {props.data?.branch?.map(e => (
            <TagBranch key={e?.id.toString()} className='w-fit h-fit'>
              {e?.name}
            </TagBranch>
          ))}
        </RowItemTable> */}
        <RowItemTable colSpan={2} className='flex flex-wrap gap-1 items-center content-center'>
          {props?.data?.note}
        </RowItemTable>
        <RowItemTable colSpan={1} className='flex justify-center gap-1 items-center mx-auto'>
          <PopupCategory onRefresh={props.onRefresh} dataLang={props.dataLang} data={props.data} />
          <BtnAction onRefresh={props.onRefresh} onRefreshGroup={props.onRefreshOpt} dataLang={props.dataLang} id={props.data?.id} type={'costs'} />
        </RowItemTable>
      </RowTable>
      {props.children}
    </React.Fragment>
  );
});

const CostAccountToggle = ({ id, itemId, defaultChecked = false, onRefresh }) => {
  const isShow = useToast();
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkEdit } = useActionRole(auth, 'costs');
  const [checked, setChecked] = useState(defaultChecked);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setChecked(defaultChecked);
  }, [defaultChecked]);

  const handleToggle = async () => {
    if (!role && !checkEdit) {
      isShow('error', WARNING_STATUS_ROLE);
      return;
    }
    if (!itemId || isLoading) return;
    const nextValue = !checked;
    setChecked(nextValue);
    setIsLoading(true);
    try {
      const res = await apiCategory.apiToggleIsCost(itemId, { is_cost: nextValue ? 1 : 0 });
      if (res?.isSuccess === false) {
        setChecked(!nextValue);
      }
    } catch (error) {
      setChecked(!nextValue);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <label htmlFor={id} className={`relative inline-flex items-center ${isLoading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}>
      <input
        type='checkbox'
        id={id}
        className='sr-only peer'
        checked={checked}
        disabled={isLoading}
        onChange={handleToggle}
      />
      <div className="w-11 h-6 bg-gray-200 rounded-full dark:bg-[#D1D5DB] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
    </label>
  );
};

export default CostAccount;

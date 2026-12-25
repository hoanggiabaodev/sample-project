import { BtnAction } from '@/components/UI/BtnAction';
import BreadcrumbCustom from '@/components/UI/breadcrumb/BreadcrumbCustom';
import ButtonWarehouse from '@/components/UI/btnWarehouse/btnWarehouse';
import ButtonAddNew from '@/components/UI/button/buttonAddNew';
import OnResetData from '@/components/UI/btnResetData/btnReset';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table';
import { ContainerTotal, LayOutTableDynamic } from '@/components/UI/common/layout';
import CustomAvatar from '@/components/UI/common/user/CustomAvatar';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import ExcelFileComponent from '@/components/UI/filterComponents/excelFilecomponet';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import PopupConfim from '@/components/UI/popupConfim/popupConfim';
import TabFilter from '@/components/UI/TabFilter';
import { CONFIRMATION_OF_CHANGES, TITLE_STATUS } from '@/constants/changeStatus/changeStatus';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import { WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus';
import { useBranchList } from '@/hooks/common/useBranch';
import {
  useWarehouseComboboxByManufacture,
  useWarehouseComboboxByManufactureByBranch,
} from '@/hooks/common/useWarehouses';
import useActionRole from '@/hooks/useRole';
import useSetingServer from '@/hooks/useConfigNumber';
import useStatusExprired from '@/hooks/useStatusExprired';
import useToast from '@/hooks/useToast';
import { useToggle } from '@/hooks/useToggle';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumber from '@/utils/helpers/formatnumber';
import { PrinterIcon } from '@/components/icons';
import { debounce } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import PopupDetail from './components/PopupDetail';
import {
  useImportToOtherConfirmWarehouse,
  useImportToOtherCounts,
  useImportToOtherDetail,
  useImportToOtherList,
} from './hooks/useImportToOther';
import { printImportToOtherPDF } from './utils/printImportToOtherPDF';

const ImportToOther = props => {
  const router = useRouter();
  const dataLang = props.dataLang || {};
  const statusExprired = useStatusExprired();
  const isShow = useToast();
  const dataSeting = useSetingServer();
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkAdd, checkBrowser } = useActionRole(auth, 'importToOther');

  const [openPrintPdf, setOpenPrintPdf] = useState(false);
  const [selectedPrintId, setSelectedPrintId] = useState(null);

  const [activeTab, setActiveTab] = useState('all');
  const [keySearch, setKeySearch] = useState('');
  const [valueDate, setValueDate] = useState({ startDate: null, endDate: null });
  const [idBranch, setIdBranch] = useState(null);
  const [idWarehouse, setIdWarehouse] = useState(null);
  const [limit, setLimit] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);

  const { data: listBranch = [] } = useBranchList();
  const { data: allWarehouses = [] } = useWarehouseComboboxByManufacture();
  const { data: branchWarehouses = [] } = useWarehouseComboboxByManufactureByBranch(idBranch, undefined);
  const listWarehouse = idBranch ? branchWarehouses : allWarehouses;

  const warehouseStatusParam =
    activeTab === 'all' ? 'all' : activeTab === '1' ? 'warehouse_confirmed' : 'warehouse_unconfirmed';

  const filterParams = useMemo(
    () => ({
      search: keySearch.trim() || undefined,
      branch_id: idBranch?.value || undefined,
      warehouse_id: idWarehouse?.value || undefined,
      start_date: valueDate?.startDate
        ? formatMoment(valueDate.startDate, FORMAT_MOMENT.DATE_LONG)
        : undefined,
      end_date: valueDate?.endDate
        ? formatMoment(valueDate.endDate, FORMAT_MOMENT.DATE_LONG)
        : undefined,
    }),
    [keySearch, idBranch, idWarehouse, valueDate]
  );

  const queryParams = useMemo(
    () => ({
      ...filterParams,
      page: currentPage,
      limit,
      warehouse_status: warehouseStatusParam,
    }),
    [filterParams, currentPage, limit, warehouseStatusParam]
  );

  const { data, isLoading, refetch } = useImportToOtherList(queryParams);
  const { data: countsRes, refetch: refetchCounts } = useImportToOtherCounts(filterParams);
  const { data: printData, isFetching: isFetchingPrint } = useImportToOtherDetail(
    openPrintPdf,
    selectedPrintId
  );
  const { mutate: confirmWarehouse } = useImportToOtherConfirmWarehouse();
  const { isOpen, isKeyState, handleQueryId } = useToggle();

  const handlePrintClick = id => {
    setSelectedPrintId(id);
    setOpenPrintPdf(true);
  };

  useEffect(() => {
    if (openPrintPdf && selectedPrintId && printData && !isFetchingPrint) {
      (async () => {
        await printImportToOtherPDF({
          data: printData,
          dataLang,
          dataSeting,
        });
      })();
      setOpenPrintPdf(false);
      setSelectedPrintId(null);
    }
  }, [openPrintPdf, selectedPrintId, printData, isFetchingPrint, dataLang, dataSeting]);

  const handleOpenConfirmWarehouse = (id, confirm) => {
    if (!(role || checkBrowser)) {
      isShow('error', WARNING_STATUS_ROLE);
      return;
    }
    handleQueryId({
      status: true,
      initialKey: { id, confirm },
    });
  };

  const handleSaveStatus = () => {
    if (!isKeyState?.id) return;
    confirmWarehouse(
      { id: Number(isKeyState.id), confirm: isKeyState.confirm },
      {
        onSuccess: res => {
          if (res?.result === 1 || res?.isSuccess === 1) {
            isShow(
              'success',
              res?.message || (isKeyState.confirm === 1 ? 'Duyệt kho thành công' : 'Bỏ duyệt kho thành công')
            );
          } else {
            isShow('error', res?.message || 'Thao tác duyệt kho thất bại');
          }
          handleQueryId({ status: false });
        },
        onError: err => {
          isShow('error', err?.response?.data?.message || 'Có lỗi xảy ra khi duyệt kho');
          handleQueryId({ status: false });
        },
      }
    );
  };

  const rows = data?.data?.rResult || data?.rResult || [];
  const output = data?.data?.output || data?.output || {};
  const totalRecords = Number(output?.iTotalDisplayRecords ?? output?.iTotalRecords ?? rows.length);

  const totalQuantity = useMemo(
    () => rows.reduce((sum, item) => sum + Number(item.total_quantity || 0), 0),
    [rows]
  );

  const handleSearch = useMemo(
    () =>
      debounce(e => {
        setKeySearch(e?.target?.value || '');
        setCurrentPage(1);
      }, 400),
    []
  );

  const countsPayload = countsRes?.data ?? countsRes;
  const getTabCount = (keys, fallback = 0) => {
    if (Array.isArray(countsPayload)) {
      const found = countsPayload.find(item =>
        keys.some(k => String(item?.id ?? item?.status_bar ?? item?.key) === String(k))
      );
      return found ? Number(found.count ?? found.total ?? 0) : fallback;
    }
    if (countsPayload && typeof countsPayload === 'object') {
      for (const k of keys) {
        if (countsPayload[k] !== undefined && countsPayload[k] !== null) {
          return Number(countsPayload[k]);
        }
      }
    }
    return fallback;
  };

  const countAll = getTabCount(['all', 'total'], Number(output?.iTotalRecords ?? 0));
  const countUnconfirmed = getTabCount(['0', 'warehouse_unconfirmed', 'unconfirmed'], 0);
  const countConfirmed = getTabCount(['1', 'warehouse_confirmed', 'confirmed'], 0);

  const tabItems = [
    { id: 'all', name: 'Tất cả', count: countAll },
    { id: '0', name: 'Chưa duyệt kho', count: countUnconfirmed },
    { id: '1', name: 'Đã duyệt kho', count: countConfirmed },
  ];

  const handleReset = () => {
    refetch();
    refetchCounts();
  };

  const excelHeaderStyle = {
    fill: { fgColor: { rgb: 'C7DFFB' } },
    font: { bold: true },
  };

  const multiDataSet = [
    {
      columns: [
        { title: 'ID', width: { wch: 8 }, style: excelHeaderStyle },
        { title: dataLang?.import_day_vouchers || 'Ngày chứng từ', width: { wpx: 110 }, style: excelHeaderStyle },
        { title: dataLang?.import_code_vouchers || 'Mã chứng từ', width: { wch: 24 }, style: excelHeaderStyle },
        { title: 'Kho nhập', width: { wch: 28 }, style: excelHeaderStyle },
        { title: 'Tổng số lượng', width: { wch: 18 }, style: excelHeaderStyle },
        { title: dataLang?.import_from_note || 'Ghi chú', width: { wch: 32 }, style: excelHeaderStyle },
        { title: dataLang?.production_warehouse_creator || 'Người tạo', width: { wch: 24 }, style: excelHeaderStyle },
        { title: dataLang?.production_warehouse_browse || 'Duyệt kho', width: { wch: 20 }, style: excelHeaderStyle },
        { title: dataLang?.import_branch || 'Chi nhánh', width: { wch: 22 }, style: excelHeaderStyle },
      ],
      data: rows.map(e => [
        { value: e?.id != null ? String(e.id) : '' },
        { value: e.date ? formatMoment(e.date, FORMAT_MOMENT.DATE_SLASH_LONG) : '' },
        { value: e.code || '' },
        { value: e.warehouse?.name || e.warehouse_name || '' },
        { value: formatNumber(e?.total_quantity || 0) },
        { value: e.note || '' },
        { value: e.created_by?.name || '' },
        { value: Number(e.is_warehouse_confirmed) === 1 ? 'Đã duyệt kho' : 'Chưa duyệt kho' },
        { value: e.branch?.name || e.branch_name || '' },
      ]),
    },
  ];

  const breadcrumbItems = [
    { label: dataLang?.Warehouse_title || 'Kho hàng' },
    { label: 'Nhập kho khác' },
  ];

  return (
    <React.Fragment>
      <LayOutTableDynamic
        head={
          <Head>
            <title>Nhập kho khác</title>
          </Head>
        }
        breadcrumb={
          statusExprired ? (
            <EmptyExprired />
          ) : (
            <BreadcrumbCustom
              items={breadcrumbItems}
              className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]'
            />
          )
        }
        titleButton={
          <>
            <h2 className='text-title-section text-[#52575E] capitalize font-medium'>
              Nhập kho khác
            </h2>
            <ButtonAddNew
              onClick={() => {
                if (role || checkAdd) {
                  router.push('/manufacture/import-to-other/form');
                } else {
                  isShow('error', WARNING_STATUS_ROLE);
                }
              }}
              dataLang={dataLang}
            />
          </>
        }
        fillterTab={
          <>
            {tabItems.map(e => (
              <TabFilter
                dataLang={dataLang}
                key={e.id}
                onClick={() => {
                  setActiveTab(e.id);
                  setCurrentPage(1);
                }}
                total={e.count}
                active={activeTab === e.id ? e.id : ''}
              >
                {e.name}
              </TabFilter>
            ))}
          </>
        }
        table={
          <div className='flex flex-col h-full'>
            <div className='w-full items-center flex justify-between gap-2'>
              <div className='flex gap-3 items-center w-full'>
                <SearchComponent
                  colSpan={1}
                  dataLang={dataLang}
                  placeholder={dataLang?.branch_search || 'Tìm kiếm mã chứng từ, ghi chú...'}
                  onChange={handleSearch}
                />
                <DateToDateComponent
                  value={valueDate}
                  onChange={e => {
                    setValueDate(e);
                    setCurrentPage(1);
                  }}
                  colSpan={1}
                />
                <SelectComponent
                  options={[
                    { value: '', label: 'Chi nhánh', isDisabled: true },
                    ...listBranch,
                  ]}
                  onChange={e => {
                    setIdBranch(e);
                    setIdWarehouse(null);
                    setCurrentPage(1);
                  }}
                  value={idBranch}
                  placeholder='Chi nhánh'
                  hideSelectedOptions={false}
                  isClearable={true}
                  colSpan={1}
                  className='w-[150px] 3xl:w-[200px]'
                />
                <SelectComponent
                  options={[
                    { value: '', label: 'Kho nhập', isDisabled: true },
                    ...listWarehouse,
                  ]}
                  onChange={e => {
                    setIdWarehouse(e);
                    setCurrentPage(1);
                  }}
                  value={idWarehouse}
                  placeholder='Kho nhập'
                  hideSelectedOptions={false}
                  isClearable={true}
                  colSpan={1}
                  className='w-[180px] 3xl:w-[220px]'
                />
              </div>
              <div className='col-span-1 xl:col-span-2 lg:col-span-2'>
                <div className='flex items-center justify-end gap-2'>
                  <OnResetData sOnFetching={() => {}} onClick={handleReset} />
                  {rows.length > 0 && (
                    <ExcelFileComponent
                      dataLang={dataLang}
                      filename='Danh sách nhập kho khác'
                      title='DSNKK'
                      multiDataSet={multiDataSet}
                    />
                  )}
                </div>
              </div>
            </div>

            <Customscrollbar className='h-full overflow-y-auto'>
              <div className='w-full'>
                <HeaderTable gridCols={12} display='grid'>
                  <ColumnTable colSpan={0.5} textAlign='center'>
                    {dataLang?.stt || 'STT'}
                  </ColumnTable>
                  <ColumnTable colSpan={1} textAlign='left'>
                    {dataLang?.import_day_vouchers || 'Ngày chứng từ'}
                  </ColumnTable>
                  <ColumnTable colSpan={1.5} textAlign='left'>
                    {dataLang?.import_code_vouchers || 'Mã chứng từ'}
                  </ColumnTable>
                  <ColumnTable colSpan={2} textAlign='left'>
                    Kho nhập
                  </ColumnTable>
                  <ColumnTable colSpan={1} textAlign='center'>
                    Tổng SL
                  </ColumnTable>
                  <ColumnTable colSpan={2} textAlign='left'>
                    {dataLang?.production_warehouse_note || 'Ghi chú'}
                  </ColumnTable>
                  <ColumnTable colSpan={1} textAlign='left'>
                    {dataLang?.production_warehouse_creator || 'Người tạo'}
                  </ColumnTable>
                  <ColumnTable colSpan={1} textAlign='center'>
                    {dataLang?.production_warehouse_browse || 'Duyệt kho'}
                  </ColumnTable>
                  <ColumnTable colSpan={1} textAlign='left'>
                    {dataLang?.import_branch || 'Chi nhánh'}
                  </ColumnTable>
                  <ColumnTable colSpan={1} textAlign='center'>
                    {dataLang?.import_action || 'Tác vụ'}
                  </ColumnTable>
                </HeaderTable>

                {isLoading ? (
                  <Loading className='h-80' color='#0f4f9e' />
                ) : rows.length > 0 ? (
                  <div className='h-full divide-y divide-slate-200'>
                    {rows.map((e, index) => (
                      <RowTable gridCols={12} key={e.id}>
                        <RowItemTable colSpan={0.5} textAlign='center'>
                          {(currentPage - 1) * limit + index + 1}
                        </RowItemTable>
                        <RowItemTable colSpan={1} textAlign='left'>
                          {e?.date ? formatMoment(e.date, FORMAT_MOMENT.DATE_SLASH_LONG) : ''}
                        </RowItemTable>
                        <RowItemTable colSpan={1.5} textAlign='left'>
                          <PopupDetail id={e.id} name={e.code} dataLang={dataLang} />
                        </RowItemTable>
                        <RowItemTable colSpan={2} textAlign='left'>
                          {e?.warehouse?.name || e?.warehouse_name || '-'}
                        </RowItemTable>
                        <RowItemTable colSpan={1} textAlign='center'>
                          {formatNumber(e?.total_quantity)}
                        </RowItemTable>
                        <RowItemTable colSpan={2} textAlign='left'>
                          {e?.note}
                        </RowItemTable>
                        <RowItemTable colSpan={1}>
                          <CustomAvatar
                            fullName={e?.created_by?.name}
                            profileImage={e?.created_by?.profile_image}
                            data={e}
                          />
                        </RowItemTable>
                        <RowItemTable colSpan={1} textAlign='center'>
                          <ButtonWarehouse
                            warehouseman_id={String(e?.is_warehouse_confirmed ?? e?.warehouse_status?.id ?? 0)}
                            _HandleChangeInput={() => handleOpenConfirmWarehouse(e?.id, 1)}
                            _HandleUnapprove={() => handleOpenConfirmWarehouse(e?.id, 0)}
                            id={e?.id}
                          />
                        </RowItemTable>
                        <RowItemTable colSpan={1} textAlign='left'>
                          {e?.branch?.name || e?.branch_name || '-'}
                        </RowItemTable>
                        <RowItemTable colSpan={1} className='flex justify-center gap-1'>
                          <button
                            type='button'
                            onClick={() => handlePrintClick(e?.id)}
                            title='In PDF'
                            className='group transition-all duration-200 ease-in-out flex items-center gap-2 2xl:text-sm xl:text-sm text-[8px] text-left cursor-pointer rounded-lg p-1 border border-transparent hover:border-[#003DA0] hover:bg-primary-05 text-neutral-03 hover:text-neutral-07 font-normal whitespace-nowrap'
                          >
                            <PrinterIcon className='size-5 text-[#003DA0]' />
                          </button>
                          <BtnAction
                            onRefresh={() => {
                              refetch();
                              refetchCounts();
                            }}
                            dataLang={dataLang}
                            warehouseman_id={String(e?.is_warehouse_confirmed ?? e?.warehouse_status?.id ?? 0)}
                            id={e?.id}
                            type='importToOther'
                            className='bg-slate-100 xl:px-4 px-2 xl:py-1.5 py-1 rounded 2xl:text-base xl:text-xs text-[9px]'
                          />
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
        showTotal={true}
        total={
          <ContainerTotal className='!block !p-0'>
            <RowTable gridCols={12} className='items-center'>
              <RowItemTable colSpan={3} />
              <RowItemTable colSpan={2} textAlign='right' className='p-2 font-medium'>
                Tổng số lượng
              </RowItemTable>
              <RowItemTable colSpan={1} textAlign='center' className='p-2 font-bold'>
                {formatNumber(totalQuantity)}
              </RowItemTable>
              <RowItemTable colSpan={6} />
            </RowTable>
          </ContainerTotal>
        }
        pagination={
          <div className='flex items-center justify-between gap-2'>
            {totalRecords > 0 && (
              <ContainerPagination>
                <Pagination
                  postsPerPage={limit}
                  totalPosts={totalRecords}
                  paginate={setCurrentPage}
                  currentPage={currentPage}
                />
              </ContainerPagination>
            )}
            <DropdowLimit
              sLimit={val => {
                setLimit(val);
                setCurrentPage(1);
              }}
              limit={limit}
              dataLang={dataLang}
            />
          </div>
        }
      />
      <PopupConfim
        dataLang={dataLang}
        type='warning'
        nameModel='importToOther'
        title={TITLE_STATUS}
        subtitle={CONFIRMATION_OF_CHANGES}
        isOpen={isOpen}
        save={handleSaveStatus}
        cancel={() => handleQueryId({ status: false })}
      />
    </React.Fragment>
  );
};

export default ImportToOther;

import apiDeliveryReceipt from '@/Api/apiSalesExportProduct/deliveryReceipt/apiDeliveryReceipt'
import { BtnAction } from '@/components/UI/BtnAction'
import TabFilter from '@/components/UI/TabFilter'
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom'
import OnResetData from '@/components/UI/btnResetData/btnReset'
import ButtonWarehouse from '@/components/UI/btnWarehouse/btnWarehouse'
import ButtonAddNew from '@/components/UI/button/buttonAddNew'
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination'
import { Customscrollbar } from '@/components/UI/common/Customscrollbar'
import { TagColorProduct } from '@/components/UI/common/Tag/TagStatus'
import { EmptyExprired } from '@/components/UI/common/EmptyExprired'
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table'
import { ContainerTotal, LayOutTableDynamic } from '@/components/UI/common/layout'
import CustomAvatar from '@/components/UI/common/user/CustomAvatar'
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit'
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent'
import ExcelFileComponent from '@/components/UI/filterComponents/excelFilecomponet'
import SearchComponent from '@/components/UI/filterComponents/searchComponent'
import SelectComponent from '@/components/UI/filterComponents/selectComponent'
import Loading from '@/components/UI/loading/loading'
import NoData from '@/components/UI/noData/nodata'
import Pagination from '@/components/UI/pagination'
import PopupConfim from '@/components/UI/popupConfim/popupConfim'
import { CONFIRMATION_OF_CHANGES, TITLE_STATUS } from '@/constants/changeStatus/changeStatus'
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate'
import { WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus'
import { useBranchList } from '@/hooks/common/useBranch'
import { useClientCombobox } from '@/hooks/common/useClients'
import useSetingServer from '@/hooks/useConfigNumber'
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems'
import usePagination from '@/hooks/usePagination'
import useActionRole from '@/hooks/useRole'
import useStatusExprired from '@/hooks/useStatusExprired'
import useTab from '@/hooks/useTab'
import useToast from '@/hooks/useToast'
import { useToggle } from '@/hooks/useToggle'
import { formatMoment } from '@/utils/helpers/formatMoment'
import formatMoneyConfig from '@/utils/helpers/formatMoney'
import { Grid6 } from 'iconsax-react'
import { debounce } from 'lodash'
import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import 'react-datepicker/dist/react-datepicker.css'
import { useSelector } from 'react-redux'
// import PopupDetailProduct from '../sales-order/components/PopupDetailProduct'
import { useDeliveryReceipCombobox } from './hooks/useDeliveryReceipCombobox'
import { useDeliveryReceiptFilterbar } from './hooks/useDeliveryReceiptFilterbar'
import { useDeliveryReceiptList } from './hooks/useDeliveryReceiptList'
import ProgressCircle from '@/containers/manufacture/productions-orders/components/ui/ProgressCircle'
import { routerDiscount } from '@/routers/sellingGoods'
import { ButtonEdit } from '../../../components/UI/button/buttonEdit'
import { ButtonDelete } from '../../../components/UI/button/buttonDelete'
import { useGetDiscountPriceList } from './hooks/useDiscountPrice'

const initialState = {
  keySearch: '',
  keySearchCode: '',
  keySearchClient: '',
  idBranch: null,
  idDelivery: null,
  idCustomer: null,
  refreshing: false,
  valueDate: { startDate: null, endDate: null },
}

const breadcrumbItems = [
  { label: 'Bán & Xuất hàng', },
  { label: 'Bảng giá - chiết khấu', },
]

const Discount = (props) => {
  const dataLang = props.dataLang
  const router = useRouter()
  const isShow = useToast()
  const dataSeting = useSetingServer()
  const { paginate } = usePagination()
  const statusExprired = useStatusExprired()
  const [checkedWare, sCheckedWare] = useState({})
  const [isState, sIsState] = useState(initialState)
  const { handleTab: _HandleSelectTab } = useTab('-1')
  const { isOpen, isKeyState, handleQueryId } = useToggle()
  const { limit, updateLimit: sLimit } = useLimitAndTotalItems()
  const queryState = (key) => sIsState((prev) => ({ ...prev, ...key }))
  const { is_admin: role, permissions_current: auth } = useSelector((state) => state.auth)
  const { checkAdd, checkExport } = useActionRole(auth, 'deliveryReceipt')

  const params = {
    limit: limit,
    search: isState.keySearch,
    page: router.query?.page || 1,
    status: router.query?.tab ? router.query?.tab : -1,
    branch_id: isState.idBranch != null ? isState.idBranch.value : null,
    delivery_id: isState.idDelivery != null ? isState.idDelivery?.value : null,
    customer_id: isState.idCustomer != null ? isState.idCustomer.value : null,
    start_date: isState.valueDate?.startDate != null ? isState.valueDate?.startDate : null,
    end_date: isState.valueDate?.endDate != null ? isState.valueDate?.endDate : null,
  }

  const { data: listBranch = [] } = useBranchList({})
  // const { data, isFetching, refetch } = useDeliveryReceiptList(params)
  const { data: listClient = [] } = useClientCombobox(isState.keySearchClient)
  const { data: listDelivery = [] } = useDeliveryReceipCombobox(isState.keySearchCode)
  const { data: dataFilterbar, refetch: refetchFilterBar } = useDeliveryReceiptFilterbar(params)
  const { data, isFetching, refetch } = useGetDiscountPriceList(params)
  console.log(data)
  const handleSearchApiClient = debounce(async (value) => {
    queryState({ keySearchClient: value })
  }, 500)

  const handleSearchApiOrders = debounce(async (value) => {
    queryState({ keySearchCode: value })
  }, 500)

  const handleOnChangeKeySearch = debounce(({ target: { value } }) => {
    queryState({ keySearch: value })
    router.replace({
      pathname: router.route,
      query: {
        tab: router.query?.tab,
      },
    })
  }, 500)

  const formatMoney = (number) => {
    return formatMoneyConfig(+number, dataSeting)
  }

  // excel
  const multiDataSet = [
    {
      columns: [
        {
          title: 'ID',
          width: { wch: 4 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_date || 'delivery_receipt_date'}`,
          width: { wpx: 100 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_code || 'delivery_receipt_code'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.customer || 'customer'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_address1 || 'delivery_receipt_address1'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_OrderNumber || 'delivery_receipt_OrderNumber'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_intoMoney || 'delivery_receipt_intoMoney'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_Creator || 'delivery_receipt_Creator'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.delivery_receipt_BrowseStorekeepers || 'delivery_receipt_BrowseStorekeepers'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.note || 'note'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
        {
          title: `${dataLang?.branch || 'branch'}`,
          width: { wch: 40 },
          style: {
            fill: { fgColor: { rgb: 'C7DFFB' } },
            font: { bold: true },
          },
        },
      ],
      data: data?.rResult?.map((e) => [
        { value: `${e?.id ? e.id : ''}`, style: { numFmt: '0' } },
        { value: `${e?.date ? e?.date : ''}` },
        { value: `${e?.reference_no ? e?.reference_no : ''}` },
        { value: `${e?.name_client ? e?.name_client : ''}` },
        { value: `${e?.name_address_delivery ? e?.name_address_delivery : ''}` },
        { value: `${e?.reference_no_order ? e?.reference_no_order : ''}` },
        { value: `${e?.grand_total ? formatMoney(e?.grand_total) : 0}` },
        { value: `${e?.created_by_full_name ? e?.created_by_full_name : ''}` },
        { value: `${e?.warehouseman_id === '0' ? 'Chưa duyệt kho' : 'Đã duyệt kho'}` },
        { value: `${e?.note ? e?.note : ''}` },
        { value: `${e?.name_branch ? e?.name_branch : ''}` },
      ]),
    },
  ]

  const handleSaveStatus = () => {
    if (isKeyState?.type === 'browser') {
      const checked = isKeyState.value.target.checked
      const warehousemanId = isKeyState.value.target.value
      const dataChecked = {
        checked: checked,
        warehousemanId: warehousemanId,
        id: isKeyState?.id,
        checkedpost: isKeyState?.checkedUn,
      }
      sCheckedWare(dataChecked)
      queryState({ data: [...data?.rResult] })
    }

    handleQueryId({ status: false })
  }

  const _ServerSending = async () => {
    let data = new FormData()
    data.append('warehouseman_id', checkedWare?.checkedpost != '0' ? checkedWare?.checkedpost : '')
    data.append('id', checkedWare?.id)

    try {
      const { isSuccess, message, alert_type } = await apiDeliveryReceipt.apiHandingWarehouse(data)

      if (isSuccess) {
        isShow(alert_type, dataLang[message] || message)
        queryState({ refreshing: true })
        await refetch()
        await refetchFilterBar()
        queryState({ refreshing: false })
      } else {
        isShow(alert_type, dataLang[message] || message)
      }
      queryState({ onSending: false })
    } catch (error) {
      throw error
    }
  }

  useEffect(() => {
    isState.onSending && _ServerSending()
  }, [isState.onSending])

  useEffect(() => {
    checkedWare.id != null && queryState({ onSending: true })
  }, [checkedWare])

  useEffect(() => {
    checkedWare.id != null && queryState({ onSending: true })
  }, [checkedWare.id != null])

  return (
    <React.Fragment>
      <LayOutTableDynamic
        head={
          <Head>
            <title>Bảng giá - chiết khấu </title>
          </Head>
        }
        breadcrumb={
          <>
            {statusExprired ? (
              <EmptyExprired />
            ) : (
              <Breadcrumb items={breadcrumbItems} className="3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]" />
            )}
          </>
        }
        titleButton={
          <>
            <h2 className="text-title-section text-[#52575E] capitalize font-medium">
              Bảng giá - chiết khấu
            </h2>
            <ButtonAddNew
              onClick={() => {
                if (role) {
                  router.push(routerDiscount.form)
                } else {
                  isShow('error', WARNING_STATUS_ROLE)
                }
              }}
              dataLang={dataLang}
            />
          </>
        }
        fillterTab={
          <>
            {dataFilterbar &&
              dataFilterbar?.map((e) => {
                return (
                  <TabFilter
                    key={e?.id}
                    dataLang={dataLang}
                    onClick={_HandleSelectTab.bind(this, `${e?.id}`)}
                    total={e?.count}
                    active={e?.id}
                  >
                    {e?.name}
                  </TabFilter>
                )
              })}
          </>
        }
        table={
          <div className="flex flex-col h-full">
            <div className="w-full items-center flex justify-between gap-2">
              <div className="flex gap-3 items-center w-full">
                <SearchComponent
                  colSpan={1}
                  dataLang={dataLang}
                  placeholder={dataLang?.branch_search}
                  onChange={handleOnChangeKeySearch.bind(this)}
                />
                <DateToDateComponent
                  colSpan={1}
                  value={isState.valueDate}
                  onChange={(e) => queryState({ valueDate: e })}
                />
                <SelectComponent
                  options={[
                    {
                      value: '',
                      label: dataLang?.price_quote_branch || 'price_quote_branch',
                      isDisabled: true,
                    },
                    ...listBranch,
                  ]}
                  onChange={(e) => queryState({ idBranch: e })}
                  value={isState.idBranch}
                  placeholder={dataLang?.price_quote_branch || 'price_quote_branch'}
                  isClearable={true}
                  colSpan={1}
                />
                <SelectComponent
                  options={[
                    {
                      value: '',
                      label: dataLang?.delivery_receipt_code || 'delivery_receipt_code',
                      isDisabled: true,
                    },
                    ...listDelivery,
                  ]}
                  onInputChange={(e) => {
                    handleSearchApiOrders(e)
                  }}
                  onChange={(e) => queryState({ idDelivery: e })}
                  value={isState.idDelivery}
                  placeholder={dataLang?.delivery_receipt_code || 'delivery_receipt_code'}
                  isClearable={true}
                  colSpan={1}
                />
                <SelectComponent
                  options={[
                    {
                      value: '',
                      label: dataLang?.price_quote_customer || 'price_quote_customer',
                      isDisabled: true,
                    },
                    ...listClient,
                  ]}
                  onChange={(e) => queryState({ idCustomer: e })}
                  value={isState.idCustomer}
                  onInputChange={(e) => {
                    handleSearchApiClient(e)
                  }}
                  placeholder={dataLang?.price_quote_customer || 'price_quote_customer'}
                  isClearable={true}
                  colSpan={1}
                />
              </div>
              <div className="col-span-1 xl:col-span-2 lg:col-span-2">
                <div className="flex items-center justify-end gap-2">
                  <OnResetData onClick={refetch.bind(this)} sOnFetching={(e) => { }} />
                  {role == true || checkExport ? (
                    <div className={``}>
                      {data?.rResult?.length > 0 && (
                        <ExcelFileComponent
                          dataLang={dataLang}
                          filename={dataLang?.delivery_receipt_list || 'delivery_receipt_list'}
                          title={'DSPGH'}
                          multiDataSet={multiDataSet}
                        />
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => isShow('error', WARNING_STATUS_ROLE)}
                      className={`xl:px-4 px-3 xl:py-2.5 py-1.5 2xl:text-xs xl:text-xs text-[7px] flex items-center space-x-2 bg-[#C7DFFB] rounded hover:scale-105 transition`}
                    >
                      <Grid6 className="scale-75 2xl:scale-100 xl:scale-100" size={18} />
                      <span>{dataLang?.client_list_exportexcel}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
            <Customscrollbar className="h-full overflow-y-auto">
              <HeaderTable gridCols={13}>
                <ColumnTable colSpan={0.5} textAlign={'center'}>
                  {dataLang?.stt || 'stt'}
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Mã bảng giá
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Tên bảng giá
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Chi tiết đối tượng
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Nhóm khách hàng
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Thời gian hiệu lực
                </ColumnTable>
                <ColumnTable colSpan={1.5}>
                  Trạng thái
                </ColumnTable>
                <ColumnTable textAlign='center'>
                  Tác vụ
                </ColumnTable>
              </HeaderTable>
              {isFetching && !isState.refreshing ? (
                <Loading className="h-80" color="#0f4f9e" />
              ) : data?.output?.aaData?.length > 0 ? (
                <>
                  <div className="divide-y divide-slate-200 min:h-[400px] h-[100%] max:h-[800px] ">
                    {data?.output?.aaData?.map((e, index) => (
                      <RowTable key={e?.id} gridCols={13}>
                        <RowItemTable colSpan={0.5} textAlign={'center'}>
                          {index + 1}
                        </RowItemTable>
                        <RowItemTable colSpan={2} textAlign="left">
                          {e.price_list_code}
                        </RowItemTable>
                        <RowItemTable colSpan={2}>
                          {e.price_list_name}
                        </RowItemTable>
                        <RowItemTable colSpan={2} textAlign={'left'}>
                          <TagColorProduct
                            lang={false}
                            name={
                              e.apply_type == 3
                                ? 'Nhóm khách hàng'
                                : e.apply_type == 2
                                ? 'Khách hàng'
                                : 'Tất cả'
                            }
                            dataKey={e.apply_type == 3 ? 2 : e.apply_type == 2 ? 1 : 0}
                          />
                        </RowItemTable>
                        <RowItemTable colSpan={2} textAlign={'left'}>
                          {e.name_address_delivery}
                        </RowItemTable>
                        <RowItemTable colSpan={2}>
                          {e?.start_date != null ? formatMoment(e?.start_date, FORMAT_MOMENT.DATE_SLASH_LONG) : ''}
                          {e?.end_date && e?.end_date !== "0000-00-00" ? ` - ${formatMoment(e?.end_date, FORMAT_MOMENT.DATE_SLASH_LONG)}` : ''}
                        </RowItemTable>
                        <RowItemTable colSpan={1.5} textAlign={'left'} className="flex items-center space-x-1">
                          bật/tắt
                        </RowItemTable>
                        <RowItemTable colSpan={1} className="flex items-center justify-center gap-1">
                          <ButtonEdit
                          // onClick={() => isShow("error", WARNING_STATUS_ROLE)}
                          />
                          <ButtonDelete
                          // onClick={() => setDeleteId(e.id)}
                          />
                        </RowItemTable>
                      </RowTable>
                    ))}
                  </div>
                </>
              ) : (
                <NoData />
              )}
            </Customscrollbar>
          </div>
        }
        pagination={
          <div className="flex items-center justify-between gap-2">
            {data?.rResult?.length != 0 && (
              <ContainerPagination>
                <Pagination
                  postsPerPage={limit}
                  totalPosts={Number(data?.output?.iTotalDisplayRecords)}
                  paginate={paginate}
                  currentPage={router.query?.page ? router.query?.page : 1}
                />
              </ContainerPagination>
            )}
            <DropdowLimit sLimit={sLimit} limit={limit} dataLang={dataLang} />
          </div>
        }
      />
      <PopupConfim
        dataLang={dataLang}
        type="warning"
        nameModel={'deliveryReceipt'}
        title={TITLE_STATUS}
        subtitle={CONFIRMATION_OF_CHANGES}
        isOpen={isOpen}
        save={handleSaveStatus}
        cancel={() => handleQueryId({ status: false })}
      />
    </React.Fragment>
  )
}

export default Discount

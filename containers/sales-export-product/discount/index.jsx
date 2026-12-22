import apiDeliveryReceipt from '@/Api/apiSalesExportProduct/deliveryReceipt/apiDeliveryReceipt'
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom'
import OnResetData from '@/components/UI/btnResetData/btnReset'
import ButtonAddNew from '@/components/UI/button/buttonAddNew'
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination'
import { Customscrollbar } from '@/components/UI/common/Customscrollbar'
import { EmptyExprired } from '@/components/UI/common/EmptyExprired'
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table'
import { TagColorProduct } from '@/components/UI/common/Tag/TagStatus'
import { LayOutTableDynamic } from '@/components/UI/common/layout'
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit'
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
import { useClientCombobox } from '@/hooks/common/useClients'
import useSetingServer from '@/hooks/useConfigNumber'
import { useLimitAndTotalItems } from '@/hooks/useLimitAndTotalItems'
import usePagination from '@/hooks/usePagination'
import useActionRole from '@/hooks/useRole'
import useStatusExprired from '@/hooks/useStatusExprired'
import useTab from '@/hooks/useTab'
import useToast from '@/hooks/useToast'
import { useToggle } from '@/hooks/useToggle'
import { routerDiscount } from '@/routers/sellingGoods'
import { formatMoment } from '@/utils/helpers/formatMoment'
import formatMoneyConfig from '@/utils/helpers/formatMoney'
import { Grid6 } from 'iconsax-react'
import { debounce } from 'lodash'
import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import 'react-datepicker/dist/react-datepicker.css'
import { useSelector } from 'react-redux'
import { ButtonDelete } from '../../../components/UI/button/buttonDelete'
import { ButtonEdit } from '../../../components/UI/button/buttonEdit'
import { useChangeStatusDiscountPriceList, useDeleteDiscountPriceList, useGetDiscountPriceList } from './hooks/useDiscountPrice'
import { useGroupClientList } from '@/containers/clients/groups/hooks/useGroupClientList'

const initialState = {
  keySearch: '',
  keySearchClient: '',
  keySearchGroup: '',
  idBranch: null,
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
  const { checkExport } = useActionRole(auth, 'deliveryReceipt')

  const params = {
    limit: limit,
    search: isState.keySearch,
    page: router.query?.page || 1,
    customer_ids: Array.isArray(isState.idCustomer)
      ? isState.idCustomer.map((item) => item?.value)
      : isState.idCustomer != null
        ? [isState.idCustomer.value]
        : null,
    customer_group_ids: Array.isArray(isState.idBranch)
      ? isState.idBranch.map((item) => item?.value)
      : isState.idBranch != null
        ? [isState.idBranch.value]
        : null,
  }

  const { data: listClient = [] } = useClientCombobox(isState.keySearchClient)
  const { data: listGroupClientData } = useGroupClientList({
    ...(isState.keySearchGroup ? { search: isState.keySearchGroup } : {}),
  })

  const listGroupClient = (listGroupClientData?.rResult || []).map((item) => ({
    value: item?.id,
    label: item?.name,
  }))
  const { data, isFetching, refetch } = useGetDiscountPriceList(params)
  const { mutateAsync: changeStatusDiscountPriceList } = useChangeStatusDiscountPriceList()
  const { mutateAsync: deleteDiscountPriceList } = useDeleteDiscountPriceList()

  const handleSearchApiClient = debounce(async (value) => {
    queryState({ keySearchClient: value })
  }, 500)

  const handleSearchApiGroup = debounce(async (value) => {
    queryState({ keySearchGroup: value })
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

  const confirmTitle = isKeyState?.type === 'delete' ? 'Xác nhận xóa' : TITLE_STATUS
  const confirmSubtitle = isKeyState?.type === 'delete'
    ? 'Bạn có chắc chắn muốn xóa bảng giá này không?'
    : CONFIRMATION_OF_CHANGES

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

  const handleSaveStatus = async () => {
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

    if (isKeyState?.type === 'change-status' && isKeyState?.id) {
      await handleChangeStatus(isKeyState.id)
    }

    if (isKeyState?.type === 'delete' && isKeyState?.id) {
      await handleDeleteDiscountPriceList(isKeyState.id)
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

  const handleChangeStatus = async (id) => {
    try {
      const response = await changeStatusDiscountPriceList(id)
      if (response?.isSuccess) {
        isShow('success', response?.message || 'Cập nhật trạng thái thành công')
        await refetch()
      } else {
        isShow('error', response?.message || 'Cập nhật trạng thái thất bại')
      }
    } catch (error) {
      isShow('error', 'Có lỗi xảy ra, vui lòng thử lại')
    }
  }

  const handleDeleteDiscountPriceList = async (id) => {
    try {
      const response = await deleteDiscountPriceList(id)
      if (response?.isSuccess) {
        isShow('success', response?.message || 'Xóa bảng giá thành công')
        await refetch()
      } else {
        isShow('error', response?.message || 'Xóa bảng giá thất bại')
      }
    } catch (error) {
      isShow('error', 'Có lỗi xảy ra, vui lòng thử lại')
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
        table={
          <div className="flex flex-col h-full">
            <div className="w-full items-center flex justify-between gap-2">
              <div className="flex gap-3 items-center w-full">
                <SearchComponent
                  colSpan={1}
                  alwaysOpen
                  dataLang={dataLang}
                  placeholder={dataLang?.branch_search}
                  onChange={handleOnChangeKeySearch.bind(this)}
                />
                <SelectComponent
                  options={listGroupClient}
                  onChange={(e) => queryState({ idBranch: e })}
                  value={isState.idBranch}
                  onInputChange={(e) => {
                    handleSearchApiGroup(e)
                  }}
                  placeholder={"Nhóm khách hàng"}
                  isClearable={true}
                  isMulti={true}
                  colSpan={1}
                />
                <SelectComponent
                  options={listClient}
                  filterOption={() => true}
                  onChange={(e) => queryState({ idCustomer: e })}
                  value={isState.idCustomer}
                  onInputChange={(e) => {
                    handleSearchApiClient(e)
                  }}
                  placeholder={dataLang?.price_quote_customer || 'price_quote_customer'}
                  isClearable={true}
                  isMulti={true}
                  colSpan={1}
                />
              </div>
              <div className="col-span-1 xl:col-span-2 lg:col-span-2">
                <div className="flex items-center justify-end gap-2">
                  <OnResetData onClick={refetch.bind(this)} sOnFetching={() => { }} />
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
                <ColumnTable colSpan={1.5}>
                  Mã bảng giá
                </ColumnTable>
                <ColumnTable colSpan={2.5}>
                  Tên bảng giá
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Chi tiết đối tượng
                </ColumnTable>
                <ColumnTable colSpan={2.5}>
                  Nhóm khách hàng
                </ColumnTable>
                <ColumnTable colSpan={2}>
                  Thời gian hiệu lực
                </ColumnTable>
                <ColumnTable colSpan={1} textAlign={'center'}>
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
                        <RowItemTable colSpan={1.5} textAlign="left">
                          {e.price_list_code}
                        </RowItemTable>
                        <RowItemTable colSpan={2.5}>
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
                        <RowItemTable colSpan={2.5} textAlign={'left'}>
                          {(() => {
                            const groups = Array.isArray(e.customer_group_names) ? e.customer_group_names : []
                            const customers = Array.isArray(e.customer_names) ? e.customer_names : []
                            const names = e.apply_type == 3 ? groups : e.apply_type == 2 ? customers : []

                            return names.length ? names.join(', ') : ''
                          })()}
                        </RowItemTable>
                        <RowItemTable colSpan={2}>
                          {e?.start_date != null ? formatMoment(e?.start_date, FORMAT_MOMENT.DATE_SLASH_LONG) : ''}
                          {e?.end_date && e?.end_date !== "0000-00-00" ? ` - ${formatMoment(e?.end_date, FORMAT_MOMENT.DATE_SLASH_LONG)}` : ''}
                        </RowItemTable>
                        <RowItemTable colSpan={1} textAlign={'center'} className="flex items-center justify-center">
                          <label
                            htmlFor={e.id}
                            className="relative inline-flex items-center cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              value={e.active}
                              id={e.id}
                              checked={e.is_active == "0" ? false : true}
                              onChange={(event) => handleQueryId({ status: true, initialKey: { type: 'change-status', id: e?.id, value: event } })}
                            />
                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                          </label>
                        </RowItemTable>
                        <RowItemTable colSpan={1} className="flex items-center justify-center gap-1">
                          <ButtonEdit
                            onClick={() => router.push({ pathname: routerDiscount.form, query: { id: e?.id } })}
                          />
                          <ButtonDelete
                            onClick={() => handleQueryId({ status: true, initialKey: { type: 'delete', id: e?.id } })}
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
        title={confirmTitle}
        subtitle={confirmSubtitle}
        isOpen={isOpen}
        save={handleSaveStatus}
        cancel={() => handleQueryId({ status: false })}
      />
    </React.Fragment>
  )
}

export default Discount

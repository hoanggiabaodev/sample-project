import ButtonDelete from '@/components/common/orderManagement/ButtonDelete';
import InfoFormLabel from '@/components/common/orderManagement/InfoFormLabel';
import OrderFormTabs from '@/components/common/orderManagement/OrderFormTabs';
import SelectSearch from '@/components/common/orderManagement/SelectSearch';
import TableHeader from '@/components/common/orderManagement/TableHeader';
import SelectSearchableRadio from '@/components/common/select/SelectSearchableRadio';
import { CalendarIcon, UsersIcon } from '@/components/icons';
import LayoutForm from '@/components/layout/LayoutForm';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { TagColorProduct } from '@/components/UI/common/Tag/TagStatus';
import EmptyData from '@/components/UI/emptyData';
import InPutMoneyFormat from '@/components/UI/inputNumericFormat/inputMoneyFormat';
import InPutNumericFormat from '@/components/UI/inputNumericFormat/inputNumericFormat';
import { useGroupClientList } from '@/containers/clients/groups/hooks/useGroupClientList';
import { useGetDiscountPriceDetail, useImportCustomerDiscountPriceList, useSaveCustomerDiscountPriceList } from '@/containers/sales-export-product/discount/hooks/useDiscountPrice';
import { useItemsVariant } from '@/containers/sales-export-product/sales-order/hooks/useItemsVariant';
import { useClientCombobox } from '@/hooks/common/useClients';
import useToast from '@/hooks/useToast';
import { routerDiscount } from '@/routers/sellingGoods';
import formatNumber from '@/utils/helpers/formatnumber';
import { Button, ConfigProvider, DatePicker } from 'antd';
import viVN from 'antd/lib/locale/vi_VN';
import dayjs from 'dayjs';
import { debounce } from 'lodash';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { PiHash } from 'react-icons/pi';

const DiscountForm = (props) => {
  const router = useRouter()
  const id = router.query?.id
  const dataLang = props?.dataLang
  const isShow = useToast()

  const [priceCode, setPriceCode] = useState('')
  const [priceName, setPriceName] = useState('')
  const [errPriceCode, setErrPriceCode] = useState(false)
  const [errPriceName, setErrPriceName] = useState(false)
  const [errClientGroup, setErrClientGroup] = useState(false)
  const [errClient, setErrClient] = useState(false)
  const [errEndDate, setErrEndDate] = useState(false)
  const [startDate, setStartDate] = useState(new Date())
  const [endDate, setEndDate] = useState(null)
  const [searchGroup, setSearchGroup] = useState('')
  const [searchCustomer, setSearchCustomer] = useState('')
  const [searchItems, setSearchItems] = useState('')
  const [clientType, setClientType] = useState('group')
  const [clientGroupValue, setClientGroupValue] = useState([])
  const [clientValue, setClientValue] = useState([])
  const [note, setNote] = useState('')
  const [listData, setListData] = useState([])
  console.log(listData)
  const { data: clientList = [] } = useClientCombobox(searchCustomer)
  const { data } = useGroupClientList({
    ...(searchGroup ? { search: searchGroup } : {}),
  })
  const { data: itemsVariant = [] } = useItemsVariant(true, {
    term: searchItems,
    is_discount_price: 1
  })

  const { data: discountDetail } = useGetDiscountPriceDetail(id)
  const { mutateAsync: saveDiscountPriceList } = useSaveCustomerDiscountPriceList()
  const { mutateAsync: importDiscountPriceListExcel } = useImportCustomerDiscountPriceList()
  const fileInputRef = useRef(null)

  const handleSearchItems = debounce((inputValue) => {
    setSearchItems(inputValue)
  }, 500)

  const handleSearchGroup = debounce((inputValue) => {
    setSearchGroup(inputValue)
  }, 500)

  const handleSearchCustomer = debounce((inputValue) => {
    setSearchCustomer(inputValue)
  }, 500)

  const handleDownloadTemplate = () => {
    const url = `${process.env.NEXT_PUBLIC_URL_API}/file/discount_price/mau_import_mathang_banggia.xlsx`
    window.open(url, '_blank')
  }

  const handleImportExcelClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
      fileInputRef.current.click()
    }
  }

  const mapImportLines = (lines = []) => {
    return lines.map((line, index) => {
      const isPercent = String(line?.discount_type) === '1'
      const basePrice = Number(line?.price || line?.item_price || 0)
      const originalKey = line?.composite_item_id
        || (line?.item_id ? `${line.item_id}__${line?.item_variation_id || ''}__${line?.type_item || ''}` : line?.item_id)
        || index
      const rowKey = `${originalKey}_${Date.now()}_${index}`

      return {
        id: rowKey,
        rowKey,
        originalKey,
        matHang: {
          value: originalKey,
          label: `${line?.item_name || ''} ${line?.variant_name ? `(${line.variant_name})` : ''}`.trim(),
          e: {
            ...line,
            id: line?.item_id,
            name: line?.item_name,
            code: line?.item_code,
            product_variation: line?.variant_name,
            images: line?.image || '/icon/noimagelogo.png',
            unit_name: line?.unit_name,
            price_sell: basePrice,
          },
        },
        price: isPercent ? 0 : Number(line?.discount_value || 0),
        discount: isPercent ? Number(line?.discount_value || 0) : 0,
        discountType: isPercent ? 'percent' : 'price',
        minQuantity: Number(line?.min_quantity || 0),
        basePrice,
      }
    })
  }

  const handleImportExcelChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const validExtensions = ['.xlsx', '.xls']
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!validExtensions.includes(fileExtension)) {
      isShow('error', 'Vui lòng chọn file Excel (.xlsx hoặc .xls)')
      event.target.value = ''
      return
    }

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      isShow('error', 'File không được vượt quá 10MB')
      event.target.value = ''
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await importDiscountPriceListExcel(formData)
      if (response?.isSuccess) {
        const nextList = mapImportLines(response?.data || response?.lines || [])
        if (nextList.length > 0) {
          setListData(nextList)
        }
        isShow('success', response?.message || 'Import thành công')
      } else {
        isShow('error', response?.message || 'Import thất bại')
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Có lỗi xảy ra khi import file'
      isShow('error', message)
    } finally {
      event.target.value = ''
    }
  }

  const groupOptions = (data?.rResult || []).map((item) => ({
    value: item?.id,
    label: item?.name,
  }))
  const clientOptions = (clientList || []).map((item) => ({
    value: item?.value,
    label: item?.label,
    code: item?.code || '',
  }))
  const itemsVariantOptions = (itemsVariant?.result || []).map(s => ({
    value: s.id,
    label: s.full_name || '',
    e: s
  }));

  const getTypeDataKey = textType => {
    const typeMap = {
      products: 0,
      material: 1,
      semi_products: 2,
    };
    return typeMap[textType] ?? 0;
  };

  const breadcrumbItems = [
    { label: `Bán & Xuất hàng`, },
    {
      label: `Bảng giá - chiết khấu`,
      href: routerDiscount.home,
    },
    {
      label: `${id
        ? 'Sửa bảng giá - chiết khấu'
        : 'Thêm bảng giá - chiết khấu'
        }`,
    },
  ]

  useEffect(() => {
    if (!discountDetail?.price_list) return

    const priceList = discountDetail.price_list

    setPriceCode(priceList?.price_list_code || '')
    setPriceName(priceList?.price_list_name || '')
    setNote(priceList?.notes || '')

    const applyTypeMap = {
      '1': 'all',
      '2': 'client',
      '3': 'group',
    }
    const nextClientType = applyTypeMap[String(priceList?.apply_type)] || 'all'
    setClientType(nextClientType)

    const nextStartDate = priceList?.start_date && priceList?.start_date !== '0000-00-00'
      ? new Date(priceList.start_date)
      : new Date()
    setStartDate(nextStartDate)

    const nextEndDate = priceList?.end_date && priceList?.end_date !== '0000-00-00'
      ? new Date(priceList.end_date)
      : null
    setEndDate(nextEndDate)

    if (nextClientType === 'group') {
      setClientGroupValue(priceList?.customer_group_ids || [])
      setClientValue([])
    }

    if (nextClientType === 'client') {
      setClientValue(priceList?.customer_ids || [])
      setClientGroupValue([])
    }

    if (nextClientType === 'all') {
      setClientValue([])
      setClientGroupValue([])
    }

    const nextListData = mapImportLines(priceList?.lines || [])

    setListData(nextListData)
  }, [discountDetail])

  const handleSelectItem = (value) => {
    const selectedItems = Array.isArray(value) ? value : value ? [value] : []

    setListData((prev) => {
      const prevByKey = new Map(prev.map((item) => [item.originalKey, item]))

      return selectedItems.map((selectedItem, index) => {
        const originalKey = selectedItem.value
        const existing = prevByKey.get(originalKey)

        if (existing) {
          return {
            ...existing,
            matHang: {
              ...selectedItem,
              value: originalKey,
            },
          }
        }

        const basePrice = +selectedItem?.e?.price_sell || 0
        const rowKey = `${originalKey}_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 11)}`

        return {
          id: rowKey,
          rowKey,
          originalKey,
          matHang: {
            ...selectedItem,
            value: originalKey,
          },
          price: 0,
          discount: 0,
          discountType: 'price',
          minQuantity: 0,
          basePrice,
        }
      })
    })
  }

  const handleChangeDiscountType = (itemId, type) => {
    setListData((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item
        return {
          ...item,
          discountType: type,
          ...(type === 'price' ? { discount: 0 } : { price: 0 }),
        }
      })
    )
  }

  const handleChangeDiscountValue = (itemId, field, value) => {
    const normalizedValue =
      value && typeof value === 'object' && value.floatValue !== undefined ? value.floatValue : value

    setListData((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item
        return {
          ...item,
          [field]: normalizedValue,
        }
      })
    )
  }

  const handleDiscountPercentChange = (itemId, event) => {
    const rawValue = event.target.value
    if (rawValue === '') {
      handleChangeDiscountValue(itemId, 'discount', '')
      return
    }

    const numericValue = Number(rawValue)
    if (Number.isNaN(numericValue)) return

    if (numericValue > 100) {
      isShow('error', 'Giá trị % không được lớn hơn 100')
      handleChangeDiscountValue(itemId, 'discount', 100)
      return
    }

    handleChangeDiscountValue(itemId, 'discount', numericValue)
  }

  const handleDiscountPercentBlur = (itemId) => {
    const current = Number(listData.find((item) => item.id === itemId)?.discount || 0)
    if (current > 100) {
      isShow('error', 'Giá trị % không được lớn hơn 100')
      handleChangeDiscountValue(itemId, 'discount', 100)
    }
  }

  const handleMinQuantityChange = (itemId, event) => {
    const rawValue = event.target.value
    if (rawValue === '') {
      handleChangeDiscountValue(itemId, 'minQuantity', '')
      return
    }

    const numericValue = Number(rawValue)
    if (Number.isNaN(numericValue)) return

    if (numericValue < 0) {
      handleChangeDiscountValue(itemId, 'minQuantity', 0)
      return
    }

    handleChangeDiscountValue(itemId, 'minQuantity', numericValue)
  }

  const selectItemsLabel = option => (
    <div className='flex p-2 rounded-md cursor-pointer items-center justify-between font-deca'>
      <div className='flex gap-2 items-center w-[calc(100%-80px)]'>
        <img src={option.e?.images ?? '/icon/noimagelogo.png'} alt={option.e?.name} className='xl:size-16 size-12 object-cover rounded-md' />
        <div className='flex flex-col 3xl:text-[10px] text-[9px] overflow-hidden w-full'>
          <div className='font-semibold responsive-text-sm truncate text-black'>{option.e?.name}</div>
          <div className='text-blue-600 truncate'>
            {option.e?.code} - {option.e?.product_variation}
          </div>
          <div className='text-gray-500'>
            ĐVT: {option.e?.unit_name} - Tồn sẵn: {formatNumber(option.e?.qty_warehouse)}
          </div>
          {option.e?.text_type && <TagColorProduct dataLang={dataLang} dataKey={getTypeDataKey(option.e?.text_type)} name={option.e?.text_type} className='!px-1' textSize='text-[11px]' />}
        </div>
      </div>
      <div className='text-red-500 responsive-text-sm min-w-[80px] text-right whitespace-nowrap'>{formatNumber(+option.e?.price_sell)} đ</div>
    </div>
  );

  const buildPayload = () => {
    const applyTypeMap = {
      all: 1,
      client: 2,
      group: 3,
    }

    const applyType = applyTypeMap[clientType] || 1

    const customerIds = clientType === 'client' && Array.isArray(clientValue) ? clientValue : []
    const customerGroupIds = clientType === 'group' && Array.isArray(clientGroupValue) ? clientGroupValue : []

    const lines = listData.map((item) => {
      const originalKey = item?.originalKey || ''
      const originalKeyParts = String(originalKey).split('__')
      const typeItem = originalKeyParts.length > 1
        ? originalKeyParts.pop()
        : (item?.matHang?.e?.type_item || '')
      const itemId = originalKey || item?.matHang?.e?.id || ''

      const discountType = item?.discountType === 'percent' ? 1 : 2
      const discountValue = item?.discountType === 'percent'
        ? Number(item?.discount || 0)
        : Number(item?.price || 0)

      return {
        type_item: typeItem,
        item_id: itemId,
        min_quantity: Number(item?.minQuantity || 0),
        discount_type: discountType,
        discount_value: discountValue,
      }
    })

    return {
      ...(id ? { id } : {}),
      price_list_code: priceCode?.trim(),
      price_list_name: priceName?.trim(),
      apply_type: applyType,
      customer_group_ids: customerGroupIds,
      customer_ids: customerIds,
      start_date: startDate ? dayjs(startDate).format('YYYY-MM-DD') : null,
      end_date: endDate ? dayjs(endDate).format('YYYY-MM-DD') : null,
      notes: note?.trim(),
      is_active: 1,
      lines,
    }
  }

  const handleSave = async () => {
    const isPriceCodeValid = !!priceCode?.trim()
    const isPriceNameValid = !!priceName?.trim()
    const isClientGroupValid = clientType !== 'group' || (Array.isArray(clientGroupValue) && clientGroupValue.length > 0)
    const isClientValid = clientType !== 'client' || (Array.isArray(clientValue) && clientValue.length > 0)
    const isEndDateValid = !endDate || dayjs(endDate).isAfter(dayjs(startDate), 'day')

    setErrPriceCode(!isPriceCodeValid)
    setErrPriceName(!isPriceNameValid)
    setErrClientGroup(!isClientGroupValid)
    setErrClient(!isClientValid)
    setErrEndDate(!isEndDateValid)

    if (!isPriceCodeValid || !isPriceNameValid || !isClientGroupValid || !isClientValid || !isEndDateValid) {
      return
    }

    try {
      const payload = buildPayload()
      const response = await saveDiscountPriceList(payload)
      if (response?.isSuccess) {
        isShow('success', response?.message || 'Lưu thành công')
        router.push(routerDiscount.home)
      } else {
        isShow('error', response?.message || 'Lưu thất bại')
      }
    } catch (error) {
      isShow('error', 'Có lỗi xảy ra, vui lòng thử lại')
    }
  }

  return (
    <LayoutForm
      title={id ? 'Sửa bảng giá - chiết khấu' : 'Thêm bảng giá - chiết khấu'}
      heading={id ? 'Sửa bảng giá - chiết khấu' : 'Thêm bảng giá - chiết khấu'}
      breadcrumbItems={breadcrumbItems}
      onExit={() => router.back()}
      onSave={handleSave}
      loading={false}
      buttonAction={
        <div className='flex flex-wrap items-center justify-end gap-2'>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleImportExcelChange}
          />
          <Button
            type="default"
            onClick={handleDownloadTemplate}
            className="!border-blue-fmrp !text-blue-fmrp hover:!border-blue-fmrp"
          >
            Tải file mẫu
          </Button>
          <Button
            type="primary"
            onClick={handleImportExcelClick}
            className="!bg-blue-fmrp hover:!bg-blue-fmrp/80"
          >
            Import excel
          </Button>
        </div>
      }
      leftContent={
        <>
          <div className='flex items-center justify-between'>
            <h2 className='responsive-text-xl font-medium text-brand-color w-full capitalize'>Thông tin mặt hàng</h2>
            <div className="w-full">
              <SelectSearch
                options={itemsVariantOptions}
                onChange={handleSelectItem}
                value={listData?.map(item => item?.matHang)}
                placeholder={'Chọn nhanh mặt hàng'}
                noDataMessage={'Không có dữ liệu'}
                formatOptionLabel={option => selectItemsLabel(option)}
                setSearch={handleSearchItems}
              />
            </div>
          </div>
          {listData.length === 0 ? (
            <EmptyData />
          ) : (
            <div>
              <div className="grid grid-cols-18 gap-2 items-center sticky top-0 z-10 mb-2 border-b border-gray-100">
                <TableHeader className="col-span-7">{dataLang?.import_from_items || 'import_from_items'}</TableHeader>
                <TableHeader className="col-span-3">Loại</TableHeader>
                <TableHeader className="text-center col-span-4">Giá trị</TableHeader>
                <TableHeader className="text-center col-span-3">SL tối thiểu</TableHeader>
                {/* <TableHeader className="text-right col-span-3">Giá gốc</TableHeader> */}
                {/* <TableHeader className="text-right col-span-3">Giá sau CK</TableHeader> */}
                <TableHeader className="text-right">
                </TableHeader>
              </div>

              <Customscrollbar className="max-h-[780px] pb-2">
                <div className="w-full h-full">
                  {false ? (
                    <Loading className="w-full h-10" color="#0f4f9e" />
                  ) : (
                    <>
                      {listData?.map((e, index) => {
                        const option = e?.matHang
                        const isLast = index === listData.length - 1
                        // const basePrice = e?.basePrice ?? 0
                        // const discountAmount = e?.discountType === 'price'
                        //   ? Number(e?.price || 0)
                        //   : basePrice * (Number(e?.discount || 0) / 100)
                        // const finalPrice = Math.max(basePrice - discountAmount, 0)

                        return (
                          <div
                            key={(e?.rowKey || e?.id || index)?.toString()}
                            className={`grid grid-cols-18 gap-2 items-center py-2 ${isLast ? '' : 'border-b border-[#F3F3F4]'
                              }`}
                          >
                            <div className="col-span-7 flex items-center gap-2">
                              <img
                                src={option?.e?.images ?? '/icon/noimagelogo.png'}
                                alt={option?.e?.name}
                                className="size-16 flex-shrink-0 object-cover rounded-md"
                              />
                              <div className="flex flex-col gap-1">
                                <span className="font-semibold responsive-text-sm text-brand-color">{option?.e?.name}</span>
                                <span className="responsive-text-xs text-neutral-03">
                                  <span className='text-blue-fmrp'>
                                    {option?.e?.code}{" "}
                                  </span>
                                  - {option?.e?.product_variation}
                                </span>
                                <span className="responsive-text-xs text-neutral-03">ĐVT: {option?.e?.unit_name}</span>
                              </div>
                            </div>
                            <div className="col-span-3 flex flex-col justify-center gap-2 responsive-text-sm">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`discount_type_${e?.id}`}
                                  checked={e?.discountType === 'price'}
                                  onChange={() => handleChangeDiscountType(e?.id, 'price')}
                                />
                                <span className={`text-xs ${e?.discountType === 'price' ? 'text-blue-600' : 'text-neutral-05'}`}>
                                  Theo giá
                                </span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`discount_type_${e?.id}`}
                                  checked={e?.discountType === 'percent'}
                                  onChange={() => handleChangeDiscountType(e?.id, 'percent')}
                                />
                                <span className={`text-xs ${e?.discountType === 'percent' ? 'text-blue-600' : 'text-neutral-05'}`}>
                                  Theo %
                                </span>
                              </label>
                            </div>
                            <div className="col-span-4 text-center text-sm">
                              {e?.discountType === 'price' ? (
                                <div className='relative w-full'>
                                  <InPutMoneyFormat
                                    value={e?.price}
                                    placeholder='Nhập giá'
                                    onValueChange={(val) => handleChangeDiscountValue(e?.id, 'price', val)}
                                    readOnly={false}
                                    className={`${(e?.price < 0 && 'border-red-500') || (e?.price === '' && 'border-red-500')
                                      } rounded-lg appearance-none text-right py-2 pr-5 2xl:pr-6 pl-2 text-neutral-07 !responsive-text-sm font-semibold w-full focus:outline-none focus:border-brand-color hover:border-brand-color border border-neutral-N400`}
                                  />
                                  <span className='absolute right-2 top-1/2 -translate-y-1/2 text-neutral-07 responsive-text-sm font-semibold underline'>đ</span>
                                </div>
                              ) : (
                                <div className='relative w-full'>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    min={0}
                                    max={100}
                                    value={e?.discount}
                                    onChange={(event) => handleDiscountPercentChange(e?.id, event)}
                                    onBlur={() => handleDiscountPercentBlur(e?.id)}
                                    readOnly={false}
                                    className={`rounded-lg appearance-none text-right py-2 pr-5 2xl:pr-6 pl-2 text-neutral-07 responsive-text-sm font-semibold w-full focus:outline-none focus:border-brand-color hover:border-brand-color border border-neutral-N400`}
                                  />
                                  <span className='absolute right-2 top-1/2 -translate-y-1/2 text-neutral-07 responsive-text-sm font-semibold'>%</span>
                                </div>
                              )}
                            </div>
                            <div className="col-span-3 text-center responsive-text-sm">
                              <div className="relative w-full">
                                <InPutNumericFormat
                                  value={e?.minQuantity ?? 0}
                                  onValueChange={(value) => handleMinQuantityChange(e?.id, { target: { value: value?.value } })}
                                  allowNegative={false}
                                  className="rounded-lg appearance-none text-right py-2 pr-3 pl-2 text-neutral-07 responsive-text-sm font-semibold w-full focus:outline-none focus:border-brand-color hover:border-brand-color border border-neutral-N400"
                                />
                              </div>
                            </div>
                            {/* <div className="col-span-3 text-right responsive-text-sm">{formatNumber(basePrice)}</div> */}
                            {/* <div className="col-span-3 text-right responsive-text-sm">{formatNumber(finalPrice)}</div> */}
                            <div className='col-span-1 flex items-center justify-center'>
                              <ButtonDelete onDelete={() => {
                                setListData((prev) => prev.filter((item) => item?.rowKey !== e?.rowKey))
                              }} />
                            </div>
                          </div>
                        )
                      })}
                    </>
                  )}
                </div>
              </Customscrollbar>
            </div>
          )}
        </>
      }
      info={
        <OrderFormTabs
          info={
            <div className="flex flex-col gap-4 relative">
              <div className="flex flex-col gap-2">
                <InfoFormLabel isRequired={true} label="Mã bảng giá - chiết khấu" />
                <div className="w-full relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10 text-neutral-02">
                    <PiHash />
                  </span>
                  <input
                    value={priceCode}
                    onChange={(event) => {
                      setPriceCode(event.target.value)
                      setErrPriceCode(false)
                    }}
                    type="text"
                    placeholder="Nhập mã"
                    className={`responsive-text-base text-gray-600 font-normal placeholder:responsive-text-base z-10 pl-8 hover:border-[#0F4F9E] focus:border-[#0F4F9E] w-full border p-2 rounded-lg outline-none cursor-text ${errPriceCode ? 'border-red-500' : 'border-[#d0d5dd]'}`}
                  />
                </div>
                {errPriceCode && (
                  <label className='text-sm text-red-500 -mt-1 block'>Vui lòng nhập mã bảng giá - chiết khấu</label>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <InfoFormLabel isRequired={true} label="Tên bảng giá - chiết khấu" />
                <div className="w-full relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10 text-neutral-02">
                    <PiHash />
                  </span>
                  <input
                    value={priceName}
                    onChange={(event) => {
                      setPriceName(event.target.value)
                      setErrPriceName(false)
                    }}
                    type="text"
                    placeholder="Nhập tên"
                    className={`responsive-text-base text-gray-600 font-normal placeholder:responsive-text-base z-10 pl-8 hover:border-[#0F4F9E] focus:border-[#0F4F9E] w-full border p-2 rounded-lg outline-none cursor-text ${errPriceName ? 'border-red-500' : 'border-[#d0d5dd]'}`}
                  />
                </div>
                {errPriceName && (
                  <label className='text-sm text-red-500 -mt-1 block'>Vui lòng nhập tên bảng giá - chiết khấu</label>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <InfoFormLabel isRequired={true} label="Loại" />
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="client_type"
                      checked={clientType === 'group'}
                      onChange={() => {
                        setClientType('group')
                        setErrClientGroup(false)
                        setErrClient(false)
                      }}
                    />
                    <span className={`text-sm ${clientType === 'group' ? 'text-blue-600' : 'text-neutral-05'}`}>
                      Nhóm khách hàng
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="client_type"
                      checked={clientType === 'client'}
                      onChange={() => {
                        setClientType('client')
                        setErrClientGroup(false)
                        setErrClient(false)
                      }}
                    />
                    <span className={`text-sm ${clientType === 'client' ? 'text-blue-600' : 'text-neutral-05'}`}>
                      Khách hàng
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="client_type"
                      checked={clientType === 'all'}
                      onChange={() => {
                        setClientType('all')
                        setErrClientGroup(false)
                        setErrClient(false)
                      }}
                    />
                    <span className={`text-sm ${clientType === 'all' ? 'text-blue-600' : 'text-neutral-05'}`}>
                      Tất cả
                    </span>
                  </label>
                </div>
              </div>

              {clientType === 'group' && (
                <SelectSearchableRadio
                  isRequired={true}
                  title="Nhóm khách hàng"
                  placeholder="Chọn nhóm khách hàng"
                  options={groupOptions}
                  value={clientGroupValue}
                  mode="multiple"
                  onChange={(value) => {
                    setClientGroupValue(value)
                    setErrClientGroup(false)
                  }}
                  isError={errClientGroup}
                  onSearch={handleSearchGroup}
                  icon={<UsersIcon className="size-4 text-neutral-02" />}
                  errMess={dataLang?.sales_product_err_customer || 'sales_product_err_customer'}
                />
              )}

              {clientType === 'client' && (
                <SelectSearchableRadio
                  isRequired={true}
                  title="Khách hàng"
                  placeholder="Chọn khách hàng"
                  options={clientOptions}
                  value={clientValue}
                  mode="multiple"
                  onChange={(value) => {
                    setClientValue(value)
                    setErrClient(false)
                  }}
                  isError={errClient}
                  onSearch={handleSearchCustomer}
                  icon={<UsersIcon className="size-4 text-neutral-02" />}
                  errMess={dataLang?.sales_product_err_customer || 'sales_product_err_customer'}
                />
              )}

              <div className="flex flex-col flex-wrap items-center gap-y-2">
                <InfoFormLabel isRequired={true} label="Ngày bắt đầu" />
                <div className="relative w-full flex flex-row custom-date-picker date-form">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
                    <CalendarIcon color="#7a7a7a" className="size-4 opacity-60" />
                  </span>
                  <ConfigProvider locale={viVN}>
                    <DatePicker
                      className="sales-product-date pl-9 placeholder:text-secondary-color-text-disabled cursor-pointer"
                      allowClear={false}
                      placeholder="Chọn ngày"
                      format="DD/MM/YYYY"
                      suffixIcon={null}
                      value={dayjs(startDate)}
                      onChange={(date) => {
                        if (date) {
                          const dateString = date.toDate().toString()
                          setStartDate(dateString)
                        }
                      }}
                    />
                  </ConfigProvider>
                </div>
              </div>

              <div className="flex flex-col flex-wrap items-center gap-y-2">
                <InfoFormLabel label="Ngày kết thúc (Tùy chọn)" />
                <div className="relative w-full flex flex-row custom-date-picker date-form">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
                    <CalendarIcon color="#7a7a7a" className="size-4 opacity-60" />
                  </span>
                  <ConfigProvider locale={viVN}>
                    <DatePicker
                      className="sales-product-date pl-9 placeholder:text-secondary-color-text-disabled cursor-pointer"
                      allowClear={true}
                      placeholder="Chọn ngày"
                      format="DD/MM/YYYY"
                      suffixIcon={null}
                      value={endDate ? dayjs(endDate) : null}
                      status={errEndDate ? 'error' : ''}
                      onChange={(date) => {
                        if (date) {
                          const dateString = date.toDate().toString()
                          setEndDate(dateString)
                          setErrEndDate(false)
                        } else {
                          setEndDate(null)
                          setErrEndDate(false)
                        }
                      }}
                    />
                  </ConfigProvider>
                </div>
                {errEndDate && (
                  <label className='text-sm text-red-500'>Ngày kết thúc phải sau ngày bắt đầu</label>
                )}
              </div>
            </div>
          }
          note={
            <div className='flex flex-col gap-4'>
              <div className='text-typo-gray-4 font-normal responsive-text-base'>{dataLang?.purchase_order_note || 'purchase_order_note'}</div>
              <textarea
                value={note}
                placeholder='Nhập ghi chú'
                onChange={(event) => setNote(event.target.value)}
                name='fname'
                type='text'
                className='responsive-text-base placeholder:responsive-text-base focus:border-[#92BFF7] border-[#919EAB3D] placeholder:text-slate-300 w-full min-h-[220px] bg-[#ffffff] rounded-[5.5px] font-normal p-2 border outline-none text-gray-600'
              />
            </div>
          }
        />

      }
    />
  )
}

export default DiscountForm

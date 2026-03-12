import ButtonDelete from '@/components/common/orderManagement/ButtonDelete';
import InfoFormLabel from '@/components/common/orderManagement/InfoFormLabel';
import LayoutForm from '@/components/layout/LayoutForm';
import SelectSearch from '@/components/common/orderManagement/SelectSearch';
import SelectWithRadio from '@/components/common/orderManagement/SelectWithRadio';
import TableHeader from '@/components/common/orderManagement/TableHeader';
import { CalendarIcon, UsersIcon } from '@/components/icons';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import EmptyData from '@/components/UI/emptyData';
import InPutMoneyFormat from '@/components/UI/inputNumericFormat/inputMoneyFormat';
import { useClientComboboxByFilterBranch } from '@/hooks/common/useClients';
import useToast from '@/hooks/useToast';
import { routerDeliveryReceipt } from '@/routers/sellingGoods';
import formatNumber from '@/utils/helpers/formatnumber';
import { ConfigProvider, DatePicker } from 'antd';
import viVN from 'antd/lib/locale/vi_VN';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { PiHash } from 'react-icons/pi';
import formatMoney from '@/utils/helpers/formatMoney';

const DiscountForm = (props) => {
  const router = useRouter()
  const id = router.query?.id
  const dataLang = props?.dataLang
  const isShow = useToast()

  const [priceName, setPriceName] = useState('')
  const [startDate, setStartDate] = useState(new Date())
  const [endDate, setEndDate] = useState(null)
  const [idClient, setIdClient] = useState(null)
  const [searchClient, setSearchClient] = useState(null)
  const [listData, setListData] = useState([])
  const [itemAll, setItemAll] = useState([])
  const mockItems = [
    {
      value: 1,
      label: 'Áo thun Basic - ATB01',
      basePrice: 120000,
      e: {
        name: 'Áo thun Basic',
        code: 'ATB01',
        product_variation: 'Size M - Trắng',
        unit_name: 'Cái',
        images: '/icon/noimagelogo.png',
      },
    },
    {
      value: 2,
      label: 'Quần jeans Slimfit - QJS02',
      basePrice: 250000,
      e: {
        name: 'Quần jeans Slimfit',
        code: 'QJS02',
        product_variation: 'Size 32 - Xanh đậm',
        unit_name: 'Cái',
        images: '/icon/noimagelogo.png',
      },
    },
    {
      value: 3,
      label: 'Giày sneaker Classic - GSC03',
      basePrice: 320000,
      e: {
        name: 'Giày sneaker Classic',
        code: 'GSC03',
        product_variation: 'Size 41 - Đen',
        unit_name: 'Đôi',
        images: '/icon/noimagelogo.png',
      },
    },
  ]

  const { data: dataClient = [] } = useClientComboboxByFilterBranch(null, {
    ...(searchClient !== null && { search: searchClient }),
  })
  const breadcrumbItems = [
    { label: `Bán & Xuất hàng`, },
    {
      label: `Bảng giá - chiết khấu`,
      href: routerDeliveryReceipt.home,
    },
    {
      label: `${id
        ? 'Sửa bảng giá - chiết khấu'
        : 'Thêm bảng giá - chiết khấu'
        }`,
    },
  ]

  const handleSelectItem = (value) => {
    const selectedValue = value?.value ?? value
    const selectedItem = mockItems.find((item) => item.value === selectedValue)

    if (!selectedItem) {
      setItemAll(value)
      return
    }

    setListData((prev) => {
      const exists = prev.some((item) => item?.matHang?.value === selectedItem.value)
      if (exists) {
        return prev
      }

      return [
        ...prev,
        {
          id: selectedItem.value,
          matHang: selectedItem,
          child: [
            {
              id: Date.now(),
              note: '',
              warehouse: null,
              dataWarehouse: [],
              quantity: 1,
              quantityDelive: 0,
              quantityStock: 0,
              price: 0,
              discount: 0,
              discountType: 'price',
              minQuantity: 0,
              basePrice: selectedItem.basePrice ?? 0,
              tax: { tax_rate: 0, label: '0%' },
            },
          ],
        },
      ]
    })

    setItemAll(selectedItem)
  }

  const handleChangeDiscountType = (itemId, type) => {
    setListData((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item
        return {
          ...item,
          child: item.child.map((child) => ({
            ...child,
            discountType: type,
            ...(type === 'price' ? { discount: 0 } : { price: 0 }),
          })),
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
          child: item.child.map((child) => ({
            ...child,
            [field]: normalizedValue,
          })),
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
    const current = Number(listData.find((item) => item.id === itemId)?.child?.[0]?.discount || 0)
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

  const totals = listData.reduce(
    (acc, item) => {
      const child = item?.child?.[0]
      if (!child) return acc

      const basePrice = child?.basePrice ?? 0
      const discountAmount = child?.discountType === 'price'
        ? Number(child?.price || 0)
        : basePrice * (Number(child?.discount || 0) / 100)
      const finalPrice = Math.max(basePrice - discountAmount, 0)

      return {
        baseTotal: acc.baseTotal + basePrice,
        finalTotal: acc.finalTotal + finalPrice,
        discountTotal: acc.discountTotal + Math.max(basePrice - finalPrice, 0),
      }
    },
    { baseTotal: 0, finalTotal: 0, discountTotal: 0 }
  )

  return (
    <LayoutForm
      title={id ? 'Sửa bảng giá - chiết khấu' : 'Thêm bảng giá - chiết khấu'}
      heading={id ? 'Sửa bảng giá - chiết khấu' : 'Thêm bảng giá - chiết khấu'}
      breadcrumbItems={breadcrumbItems}
      onExit={() => router.back()}
      onSave={() => { }}
      loading={false}
      leftContent={
        <>
          <div className='flex items-center justify-between'>
            <h2 className='responsive-text-xl font-medium text-brand-color w-full capitalize'>Thông tin mặt hàng</h2>
            <div className="w-full">
              <SelectSearch
                options={mockItems}
                onChange={handleSelectItem}
                value={itemAll}
                placeholder={'Chọn nhanh mặt hàng'}
                noDataMessage={'Không có dữ liệu'}
                showCheckbox={false}
                multiple={false}
              />
            </div>
          </div>
          {listData.length === 0 ? (
            <EmptyData />
          ) : (
            <div>
              <div className="grid grid-cols-24 gap-2 items-center sticky top-0 z-10 mb-2 border-b border-gray-100">
                <TableHeader className="col-span-7">{dataLang?.import_from_items || 'import_from_items'}</TableHeader>
                <TableHeader className="col-span-3">Loại</TableHeader>
                <TableHeader className="text-center col-span-4">Giá trị</TableHeader>
                <TableHeader className="text-center col-span-3">Số lượng tối thiểu</TableHeader>
                <TableHeader className="text-right col-span-3">Giá gốc</TableHeader>
                <TableHeader className="text-right col-span-3">Giá sau CK</TableHeader>
                <TableHeader className="text-right">
                </TableHeader>
              </div>

              {/* Thông tin mặt hàng Body */}
              <Customscrollbar className="max-h-[780px] pb-2">
                <div className="w-full h-full">
                  {false ? (
                    <Loading className="w-full h-10" color="#0f4f9e" />
                  ) : (
                    <>
                      {listData?.map((e, index) => {
                        const option = e?.matHang
                        const firstChild = e?.child[0]
                        const isLast = index === listData.length - 1
                        const basePrice = firstChild?.basePrice ?? 0
                        const discountAmount = firstChild?.discountType === 'price'
                          ? Number(firstChild?.price || 0)
                          : basePrice * (Number(firstChild?.discount || 0) / 100)
                        const finalPrice = Math.max(basePrice - discountAmount, 0)

                        return (
                          <div
                            key={e?.id?.toString()}
                            className={`grid grid-cols-24 gap-2 items-center py-2 ${isLast ? '' : 'border-b border-[#F3F3F4]'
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
                                  {option?.e?.code}: {option?.e?.product_variation}
                                </span>
                                <span className="responsive-text-xs text-neutral-03">ĐVT: {option?.e?.unit_name}</span>
                              </div>
                            </div>
                            <div className="col-span-3 flex flex-col justify-center gap-2 responsive-text-sm">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`discount_type_${e?.id}`}
                                  checked={firstChild?.discountType === 'price'}
                                  onChange={() => handleChangeDiscountType(e?.id, 'price')}
                                />
                                <span className={`text-xs ${firstChild?.discountType === 'price' ? 'text-blue-600' : 'text-neutral-05'}`}>
                                  Theo giá
                                </span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`discount_type_${e?.id}`}
                                  checked={firstChild?.discountType === 'percent'}
                                  onChange={() => handleChangeDiscountType(e?.id, 'percent')}
                                />
                                <span className={`text-xs ${firstChild?.discountType === 'percent' ? 'text-blue-600' : 'text-neutral-05'}`}>
                                  Theo %
                                </span>
                              </label>
                            </div>
                            <div className="col-span-4 text-center text-sm">
                              {firstChild?.discountType === 'price' ? (
                                <div className='relative w-full'>
                                  <InPutMoneyFormat
                                    value={firstChild?.price}
                                    placeholder='Nhập giá'
                                    onValueChange={(val) => handleChangeDiscountValue(e?.id, 'price', val)}
                                    readOnly={false}
                                    className={`${(firstChild?.price < 0 && 'border-red-500') || (firstChild?.price === '' && 'border-red-500')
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
                                    value={firstChild?.discount}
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
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  min={0}
                                  value={firstChild?.minQuantity ?? 0}
                                  onChange={(event) => handleMinQuantityChange(e?.id, event)}
                                  className="rounded-lg appearance-none text-right py-2 pr-3 pl-2 text-neutral-07 responsive-text-sm font-semibold w-full focus:outline-none focus:border-brand-color hover:border-brand-color border border-neutral-N400"
                                />
                              </div>
                            </div>
                            <div className="col-span-3 text-right responsive-text-sm">{formatNumber(basePrice)}</div>
                            <div className="col-span-3 text-right responsive-text-sm">{formatNumber(finalPrice)}</div>
                            <div className='col-span-1 flex items-center justify-center'>
                              <ButtonDelete onDelete={() => {
                                setListData((prev) => prev.filter((item) => item?.id !== e?.id))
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
        <div className="flex flex-col gap-4 relative">
          <div className="flex flex-col gap-2">
            <InfoFormLabel isRequired={true} label="Tên bảng giá - chiết khấu" />
            <div className="w-full relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10 text-neutral-02">
                <PiHash />
              </span>
              <input
                value={priceName}
                onChange={(event) => setPriceName(event.target.value)}
                type="text"
                placeholder="Nhập tên bảng giá - chiết khấu"
                className="responsive-text-base text-gray-600 font-normal placeholder:responsive-text-base z-10 pl-8 hover:border-[#0F4F9E] focus:border-[#0F4F9E] w-full border border-[#d0d5dd] p-2 rounded-lg outline-none cursor-text"
              />
            </div>
          </div>

          <SelectWithRadio
            isRequired={true}
            label="Nhóm khách hàng"
            placeholderText="Chọn nhóm khách hàng"
            options={dataClient}
            value={idClient}
            onChange={(value) => {
              const newValue = dataClient.find((item) => item.value === value)
              setIdClient(newValue)
            }}
            isError={false}
            sSearch={setSearchClient}
            dataLang={dataLang}
            icon={<UsersIcon className="size-4 text-neutral-02" />}
            errMess={dataLang?.sales_product_err_customer || 'sales_product_err_customer'}
          />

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
                  format="DD/MM/YYYY HH:mm"
                  showTime={{
                    defaultValue: dayjs('00:00', 'HH:mm'),
                    format: 'HH:mm',
                  }}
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
                  format="DD/MM/YYYY HH:mm"
                  showTime={{
                    defaultValue: dayjs('00:00', 'HH:mm'),
                    format: 'HH:mm',
                  }}
                  suffixIcon={null}
                  value={endDate ? dayjs(endDate) : null}
                  onChange={(date) => {
                    if (date) {
                      const dateString = date.toDate().toString()
                      setEndDate(dateString)
                    } else {
                      setEndDate(null)
                    }
                  }}
                />
              </ConfigProvider>
            </div>
          </div>
        </div>
      }
      total={
        <div className="flex flex-col">
          {/* <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Tổng tiền</span>
            <span className="text-sm font-semibold text-neutral-900">{formatNumber(totals.baseTotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Tiền chiết khấu</span>
            <span className="text-sm font-semibold text-red-600">-{formatNumber(totals.discountTotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Tiền sau chiết khấu</span>
            <span className="text-sm font-semibold text-green-600">{formatNumber(totals.finalTotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Thành tiền</span>
            <span className="text-sm font-semibold text-green-600">{formatNumber(totals.finalTotal)}</span>
          </div> */}
          <div className="flex justify-between items-center mb-4 responsive-text-base font-normal text-black-color">
            <h4 className="w-full">{dataLang?.price_quote_total || 'price_quote_total'}</h4>
            {/* <span>{isTotalMoney?.totalPrice != null ? formatMoney(isTotalMoney.totalPrice) : '-'}</span> */}
          </div>
          {/* Tiền chiết khấu */}
          <div className="flex justify-between items-center mb-4 responsive-text-base font-normal text-secondary-color-text">
            <h4 className="w-full">{dataLang?.sales_product_discount || 'sales_product_discount'}</h4>
            <span>
              {/* {isTotalMoney?.totalDiscountPrice != null ? formatMoney(isTotalMoney.totalDiscountPrice) : '-'} */}
            </span>
          </div>
          {/* Tiền sau chiết khấu */}
          <div className="flex justify-between items-center mb-4 responsive-text-base font-normal text-secondary-color-text">
            <h4 className="w-full">
              {dataLang?.sales_product_total_money_after_discount || 'sales_product_total_money_after_discount'}
            </h4>
            {/* <span>
                    {isTotalMoney?.totalDiscountAfterPrice != null
                      ? formatMoney(isTotalMoney.totalDiscountAfterPrice)
                      : '-'}
                  </span> */}
          </div>
          {/* Tiền thuế */}
          <div className="flex justify-between items-center mb-4 responsive-text-base font-normal text-secondary-color-text">
            <h4 className="w-full">{dataLang?.sales_product_total_tax || 'sales_product_total_tax'}</h4>
            {/* <span>{isTotalMoney?.totalTax != null ? formatMoney(isTotalMoney.totalTax) : '-'}</span> */}
          </div>
          {/* Thành tiền */}
          <div className="flex justify-between responsive-text-base items-center mb-4">
            <h4 className="w-full text-black font-semibold">
              {dataLang?.sales_product_total_into_money || 'sales_product_total_into_money'}
            </h4>
            <span className="text-blue-fmrp font-semibold">
              {/* {isTotalMoney?.totalAmount != null ? formatMoney(isTotalMoney.totalAmount) : '-'} */}
            </span>
          </div>
          {/* <div className='flex flex-col gap-3 justify-between text-right '>
            <div className='flex justify-between '>
              <div className='font-normal'>
                <h3>{dataLang?.purchase_order_table_total || 'purchase_order_table_total'}</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatMoney(totals.baseTotal)}</h3>
              </div>
            </div>
            <div className='flex justify-between '>
              <div className='font-normal'>
                <h3>{dataLang?.purchase_order_detail_discounty || 'purchase_order_detail_discounty'}</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatMoney(totalMoney.totalDiscount)}</h3>
              </div>
            </div>
            <div className='flex justify-between '>
              <div className='font-normal'>
                <h3>{dataLang?.purchase_order_detail_money_after_discount || 'purchase_order_detail_money_after_discount'}</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatMoney(totalMoney.totalAfftertDiscount)}</h3>
              </div>
            </div>
            <div className='flex justify-between '>
              <div className='font-normal'>
                <h3>{dataLang?.purchase_order_detail_tax_money || 'purchase_order_detail_tax_money'}</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatMoney(totalMoney.totalTax)}</h3>
              </div>
            </div>
            <div className='flex justify-between '>
              <div className='font-normal'>
                <h3>{dataLang?.purchase_order_detail_into_money || 'purchase_order_detail_into_money'}</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatMoney(totalMoney.totalMoney)}</h3>
              </div>
            </div>
          </div> */}
        </div>
      }
    />
  )
}

export default DiscountForm

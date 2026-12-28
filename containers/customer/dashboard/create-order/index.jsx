import InfoFormLabel from '@/components/common/orderManagement/InfoFormLabel';
import ItemTotalAndDelete from '@/components/common/orderManagement/ItemTotalAndDelete';
import OrderFormTabs from '@/components/common/orderManagement/OrderFormTabs';
import SelectSearch from '@/components/common/orderManagement/SelectSearch';
import TableHeader from '@/components/common/orderManagement/TableHeader';
import { CalendarIcon } from '@/components/icons';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { TagColorProduct } from '@/components/UI/common/Tag/TagStatus';
import EmptyData from '@/components/UI/emptyData';
import InPutNumericFormat from '@/components/UI/inputNumericFormat/inputNumericFormat';
import useSetingServer from '@/hooks/useConfigNumber';
import useToast from '@/hooks/useToast';
import formatMoneyConfig from '@/utils/helpers/formatMoney';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { ConfigProvider, DatePicker } from 'antd';
import viVN from 'antd/lib/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { Add, Minus } from 'iconsax-react';
import { debounce } from 'lodash';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { PiHash } from 'react-icons/pi';
import { v4 as uuidv4 } from 'uuid';
import PageLayout from '../components/PageLayout';
import { useCustomerOrderDetail } from '../my-orders/hooks/useCustomerOrderDetail';
import { getItemKey, useCalculateCustomerPrice } from './hooks/useCalculateCustomerPrice';
import { useCreateCustomerOrder } from './hooks/useCreateCustomerOrder';
import { useCustomerBranches } from './hooks/useCustomerBranches';
import { useCustomerContacts } from './hooks/useCustomerContacts';
import { useCustomerPriceLists } from './hooks/useCustomerPriceLists';
import { useCustomerProducts } from './hooks/useCustomerProducts';
import { useCustomerTaxes } from './hooks/useCustomerTaxes';
import { useUpdateCustomerOrder } from './hooks/useUpdateCustomerOrder';

dayjs.extend(customParseFormat);
dayjs.locale('vi');

const GRID_COLS =
  'grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.6fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,0.2fr)]';

const TYPE_ITEM_LABELS = {
  product: 'Thành phẩm',
  products: 'Thành phẩm',
  finished_product: 'Thành phẩm',
  semi_product: 'Bán thành phẩm',
  semi_products: 'Bán thành phẩm',
  semi_products_outside: 'Bán thành phẩm',
  material: 'Nguyên vật liệu',
  materials: 'Nguyên vật liệu',
};

const getTypeDataKey = typeItem => {
  const normalized = String(typeItem ?? '').toLowerCase();
  if (normalized.startsWith('semi')) return 2;
  if (normalized.startsWith('material')) return 1;
  return 0;
};

const getTypeItemLabel = item => {
  if (item?.str_type_item) return item.str_type_item;
  const raw = item?.type_item ?? item?.text_type ?? '';
  return TYPE_ITEM_LABELS[String(raw).toLowerCase()] ?? raw;
};

const buildProductOption = product => {
  const typeItem = product?.type_item ?? product?.text_type ?? 'product';
  const e = {
    id: product?.item_id ?? product?.id,
    item_id: product?.item_id ?? product?.id,
    item_variation_id:
      product?.item_variation_id ??
      product?.item_variation_option_value_id ??
      product?.variation_id ??
      0,
    type_item: typeItem,
    name: product?.name ?? product?.item_name ?? product?.full_name,
    code: product?.code ?? product?.item_code,
    product_variation:
      product?.variation_text ??
      product?.variation_name ??
      product?.product_variation ??
      product?.variation ??
      '',
    unit_name: product?.unit_name ?? product?.unit ?? '',
    qty_warehouse: product?.qty_warehouse ?? product?.stock ?? product?.inventory ?? 0,
    price_sell:
      product?.unit_price ??
      product?.base_price ??
      product?.price_sell ??
      product?.price ??
      0,
    text_type: typeItem,
    text_type_label: getTypeItemLabel({ ...product, type_item: typeItem }),
    images: product?.images ?? product?.image ?? null,
  };
  e.item_key =
    product?.item_key ??
    product?.composite_item_id ??
    (typeof product?.id === 'string' && product.id.includes('__') ? product.id : getItemKey(e));

  return {
    label: `${e.name} <span style={{display: 'none'}}>${e.code}</span><span style={{display: 'none'}}>${e.product_variation} </span><span style={{display: 'none'}}>${e.text_type} ${e.unit_name}</span>`,
    value: e.item_key,
    e,
  };
};

const buildItem = (option, index = 0, overrides = {}) => {
  const price = Number(option?.e?.price_sell) || 0;

  return {
    id: uuidv4(),
    item: {
      e: option.e,
      label: option.label,
      value: option.value,
    },
    unit: option?.e?.unit_name,
    quantity: 1,
    sortIndex: index,
    price,
    discount: 0,
    price_after_discount: price,
    tax: null,
    total_amount: price,
    note: '',
    delivery_date: null,
    ...overrides,
  };
};

const buildTaxFromCalculation = entry => {
  const taxRate = entry?.tax_rate ?? entry?.tax_percent ?? entry?.tax?.tax_rate ?? entry?.tax?.rate;
  const taxId = entry?.tax_id ?? entry?.tax?.id;
  const taxName = entry?.tax_name ?? entry?.tax?.name ?? entry?.tax?.label;

  if (taxRate == null && taxId == null && !taxName) return null;

  return {
    label: taxName ?? '',
    value: String(taxId ?? ''),
    tax_rate: String(taxRate ?? 0),
  };
};

const recalcItem = item => {
  const price = Number(item?.price) || 0;
  const quantity = Number(item?.quantity) || 0;
  const discount = Number(item?.discount) || 0;
  const taxRate = item?.tax?.tax_rate == undefined ? 0 : Number(item.tax.tax_rate);

  const priceAfterDiscount = price * (1 - discount / 100);
  const totalAmount = priceAfterDiscount * (1 + taxRate / 100) * quantity;

  return {
    ...item,
    price,
    quantity,
    discount,
    price_after_discount: priceAfterDiscount,
    total_amount: Number.isNaN(totalAmount) ? 0 : Number(totalAmount.toFixed(2)),
  };
};

const readProfile = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('customer_profile_fmrp');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const CreateOrder = () => {
  const router = useRouter();
  const isShow = useToast();
  const dataSeting = useSetingServer();
  const sourceOrderId = router.query?.order_id ? String(router.query.order_id) : null;
  const isEditMode =
    Boolean(sourceOrderId) && router.pathname.startsWith('/customer/dashboard/my-orders/form');

  // Cổng khách hàng không nạp settings của admin (state.setings = {}), nên cần
  // cấu hình số dự phòng: ngăn nghìn bằng dấu ",", thập phân bằng dấu ".".
  const numberSetting = useMemo(
    () =>
      dataSeting?.thousand_separator
        ? dataSeting
        : {
          ...dataSeting,
          thousand_separator: ',',
          decimal_separator: '.',
          decimals_number: dataSeting?.decimals_number ?? 0,
          decimals_money: dataSeting?.decimals_money ?? 0,
          remove_decimals_on_zero: dataSeting?.remove_decimals_on_zero ?? 1,
        },
    [dataSeting]
  );

  const [items, setItems] = useState([]);
  const [code, setCode] = useState('');
  const [startDate, setStartDate] = useState(dayjs().toDate());
  const [deliveryDate, setDeliveryDate] = useState(null);
  const [note, setNote] = useState('');
  const [searchProduct, setSearchProduct] = useState('');
  const [profile, setProfile] = useState(null);
  const [hydratedOrderId, setHydratedOrderId] = useState(null);

  const { data: sourceOrderDetail } = useCustomerOrderDetail(Boolean(sourceOrderId), sourceOrderId);

  const { data: taxes } = useCustomerTaxes();
  const { data: priceList } = useCustomerPriceLists();
  const { data: branches } = useCustomerBranches();
  const { data: contacts } = useCustomerContacts();
  const {
    products,
    fetchNextPage: fetchNextProductsPage,
    hasNextPage: hasNextProductsPage,
    isFetchingNextPage: isFetchingNextProductsPage,
    isLoading: isLoadingProducts,
  } = useCustomerProducts(searchProduct, priceList?.id);
  const { data: pricePreview } = useCalculateCustomerPrice({
    price_list_id: priceList?.id,
    items,
  });

  const createOrder = useCreateCustomerOrder({
    onSuccess: response => {
      if (response?.isSuccess === false || response?.result === 0) {
        isShow('error', response?.message || 'Tạo đơn hàng thất bại');
        return;
      }
      isShow('success', response?.message || 'Tạo đơn hàng thành công');
      router.push('/customer/dashboard/my-orders');
    },
    onError: error => {
      isShow('error', error?.response?.data?.message || 'Tạo đơn hàng thất bại');
    },
  });

  const updateOrder = useUpdateCustomerOrder({
    onSuccess: response => {
      if (response?.isSuccess === false || response?.result === 0) {
        isShow('error', response?.message || 'Cập nhật đơn hàng thất bại');
        return;
      }
      isShow('success', response?.message || 'Cập nhật đơn hàng thành công');
      router.push('/customer/dashboard/my-orders');
    },
    onError: error => {
      isShow('error', error?.response?.data?.message || 'Cập nhật đơn hàng thất bại');
    },
  });

  const isSubmitting = createOrder.isPending || updateOrder.isPending;

  const taxOptions = taxes ?? [];
  const defaultTax = taxOptions[0] ?? null;

  const productOptions = useMemo(() => (products ?? []).map(buildProductOption), [products]);

  const handleLoadMoreProducts = () => {
    if (hasNextProductsPage && !isFetchingNextProductsPage) {
      fetchNextProductsPage();
    }
  };

  const searchDebounce = useMemo(() => debounce(value => setSearchProduct(value), 400), []);

  useEffect(() => () => searchDebounce.cancel(), [searchDebounce]);

  useEffect(() => {
    setProfile(readProfile());
  }, []);

  useEffect(() => {
    if (!sourceOrderId || !sourceOrderDetail || hydratedOrderId === sourceOrderId) return;

    const parseOrderDate = raw => {
      if (!raw) return null;
      const parsed = dayjs(raw, ['YYYY-MM-DD HH:mm:ss', 'DD/MM/YYYY HH:mm:ss', 'YYYY-MM-DD', 'DD/MM/YYYY'], true);
      if (parsed.isValid()) return parsed.toDate();
      const fallback = dayjs(raw);
      return fallback.isValid() ? fallback.toDate() : null;
    };

    if (isEditMode) {
      setCode(sourceOrderDetail.order_code || '');
      const parsedStart = parseOrderDate(sourceOrderDetail.order_date);
      if (parsedStart) setStartDate(parsedStart);
      const parsedDelivery = parseOrderDate(sourceOrderDetail.delivery_date);
      if (parsedDelivery) setDeliveryDate(parsedDelivery);
    }
    setNote(sourceOrderDetail.note || '');

    if (Array.isArray(sourceOrderDetail.items)) {
      const mappedItems = sourceOrderDetail.items.map((rawItem, index) => {
        const option = buildProductOption({
          ...rawItem,
          item_id: rawItem?.item_id ?? rawItem?.id,
          name: rawItem?.name ?? rawItem?.item_name,
          code: rawItem?.code ?? rawItem?.item_code,
          variation: rawItem?.variation ?? rawItem?.variation_name,
          unit_price: rawItem?.price ?? rawItem?.unit_price ?? 0,
        });
        const matchedTax =
          taxOptions.find(t => String(t.value) === String(rawItem?.tax_id ?? '')) ||
          (rawItem?.tax_rate != null
            ? {
                label: rawItem?.tax_name ?? `${rawItem.tax_rate}%`,
                value: String(rawItem?.tax_id ?? ''),
                tax_rate: String(rawItem.tax_rate),
              }
            : null);
        return recalcItem(
          buildItem(option, index, {
            quantity: Number(rawItem?.quantity) || 1,
            price: Number(rawItem?.price ?? rawItem?.unit_price) || 0,
            discount: Number(rawItem?.discount_percent ?? rawItem?.discount) || 0,
            tax: matchedTax,
            delivery_date: isEditMode ? parseOrderDate(rawItem?.delivery_date) : null,
            note: rawItem?.note || '',
          })
        );
      });
      setItems(mappedItems);
    }

    setHydratedOrderId(sourceOrderId);
  }, [sourceOrderId, sourceOrderDetail, hydratedOrderId, isEditMode, taxOptions]);

  useEffect(() => {
    const previewItems = pricePreview?.items;

    if (!Array.isArray(previewItems) || previewItems.length === 0) return;

    const priceMap = new Map(previewItems.map(entry => [entry.item_key, entry]));

    setItems(prev => {
      let changed = false;

      const next = prev.map(item => {
        const key = item?.item?.e?.item_key ?? getItemKey(item?.item?.e);
        const calculated = priceMap.get(key);

        if (!calculated) return item;

        const nextPrice = Number(calculated.unit_price) || 0;
        const nextDiscount = Number(calculated.discount_percent) || 0;
        const nextTax = buildTaxFromCalculation(calculated) ?? item.tax;

        const taxUnchanged =
          (nextTax?.value ?? '') === (item?.tax?.value ?? '') &&
          (nextTax?.tax_rate ?? '') === (item?.tax?.tax_rate ?? '');

        if (nextPrice === item.price && nextDiscount === item.discount && taxUnchanged) return item;

        changed = true;
        return recalcItem({
          ...item,
          price: nextPrice,
          discount: nextDiscount,
          tax: nextTax,
        });
      });

      return changed ? next : prev;
    });
  }, [pricePreview]);

  const formatNumber = number => formatNumberConfig(+number, numberSetting);
  const formatMoney = number => formatMoneyConfig(+number, numberSetting);

  const customerName = profile?.name || profile?.company_name || '';

  const selectItemsLabel = option => (
    <div className='flex p-2 hover:bg-gray-100 rounded-md cursor-pointer items-center justify-between gap-2 font-deca'>
      <div className='flex gap-3 items-start flex-1 min-w-0'>
        <img
          src={option.e?.images ?? '/icon/noimagelogo.png'}
          alt={option.e?.name}
          className='xl:size-16 size-12 object-cover rounded-md flex-shrink-0'
        />
        <div className='flex flex-col 3xl:text-[10px] text-[9px] overflow-hidden min-w-0 flex-1'>
          <div className='font-semibold responsive-text-sm truncate text-black'>{option.e?.name}</div>
          {option.e?.product_variation && (
            <div className='text-blue-600 truncate'>
              {option.e?.code} - {option.e?.product_variation}
            </div>
          )}
          <div className='text-gray-500 truncate'>
            ĐVT: {option.e?.unit_name} - Tồn sẵn: {formatNumber(option.e?.qty_warehouse)}
          </div>
          {option.e?.text_type && (
            <TagColorProduct
              dataLang={{}}
              dataKey={getTypeDataKey(option.e?.text_type)}
              name={option.e?.text_type_label ?? option.e?.text_type}
              lang={false}
              className='!px-1'
              textSize='text-[11px]'
            />
          )}
        </div>
      </div>
      <div className='text-red-500 responsive-text-sm min-w-[80px] text-right whitespace-nowrap flex-shrink-0'>
        {formatMoney(option.e?.price_sell)} đ
      </div>
    </div>
  );

  const handleSelectItems = values => {
    const selected = Array.isArray(values) ? values : [];

    if (selected.length === 0) {
      setItems([]);
      return;
    }

    setItems(prev => {
      const next = selected.map((option, index) => {
        const existed = prev.find(item => item?.item?.value === option.value);
        if (existed) return existed;
        return buildItem(option, index, { delivery_date: deliveryDate || null, tax: defaultTax });
      });
      return next;
    });
  };

  const handleChangeItem = (id, type, value) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id !== id) return item;

        if (type === 'quantity') {
          return recalcItem({ ...item, quantity: Number(value?.floatValue ?? value?.value) });
        }
        if (type === 'note') {
          return { ...item, note: value?.target?.value };
        }
        if (type === 'delivery_date') {
          return { ...item, delivery_date: value };
        }
        if (type === 'clear_delivery_date') {
          return { ...item, delivery_date: null };
        }
        return item;
      })
    );
  };

  const handleIncrease = id => {
    setItems(prev =>
      prev.map(item => (item.id === id ? recalcItem({ ...item, quantity: Number(item.quantity) + 1 }) : item))
    );
  };

  const handleDecrease = id => {
    setItems(prev =>
      prev.map(item =>
        item.id === id && Number(item.quantity) > 1
          ? recalcItem({ ...item, quantity: Number(item.quantity) - 1 })
          : item
      )
    );
  };

  const handleDelete = id => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const isTotalMoney = useMemo(() => {
    const totalPrice = items.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);
    const totalDiscountPrice = items.reduce(
      (acc, item) => acc + (Number(item.price) || 0) * ((Number(item.discount) || 0) / 100) * (Number(item.quantity) || 0),
      0
    );
    const totalDiscountAfterPrice = items.reduce(
      (acc, item) => acc + (Number(item.price_after_discount) || 0) * (Number(item.quantity) || 0),
      0
    );
    const totalTaxPrice = items.reduce(
      (acc, item) =>
        acc +
        (Number(item.price_after_discount) || 0) * ((Number(item.tax?.tax_rate) || 0) / 100) * (Number(item.quantity) || 0),
      0
    );
    const totalAmount = items.reduce((acc, item) => acc + (Number(item.total_amount) || 0), 0);

    return {
      totalPrice: totalPrice || 0,
      totalDiscountPrice: totalDiscountPrice || 0,
      totalDiscountAfterPrice: totalDiscountAfterPrice || 0,
      totalTax: totalTaxPrice || 0,
      totalAmount: totalAmount || 0,
    };
  }, [items]);

  const handleSave = () => {
    if (items.length === 0) {
      isShow('error', 'Chưa chọn thông tin mặt hàng!');
      return;
    }

    if (items.some(item => item?.delivery_date === null)) {
      isShow('error', 'Vui lòng chọn ngày cần hàng cho từng mặt hàng');
      return;
    }

    const payload = {
      date: dayjs(startDate).format('YYYY-MM-DD HH:mm:ss'),
      branch_id: branches?.[0]?.id ?? branches?.[0]?.branch_id ?? undefined,
      contact_id: contacts?.[0]?.id ?? undefined,
      price_list_id: priceList?.id ?? 0,
      note: note || undefined,
      delivery_date: deliveryDate ? dayjs(deliveryDate).format('YYYY-MM-DD') : undefined,
      items: items.map(item => ({
        item_id: item?.item?.e?.id,
        item_variation_id: item?.item?.e?.item_variation_id ?? 0,
        type_item: item?.item?.e?.type_item ?? 'product',
        item: item?.item?.e?.item_key ?? getItemKey(item?.item?.e),
        quantity: Number(item.quantity) || 0,
        tax_id: item?.tax?.value ?? 0,
        delivery_date: item?.delivery_date ? dayjs(item.delivery_date).format('YYYY-MM-DD') : undefined,
        note: item?.note || undefined,
      })),
    };

    if (isEditMode) {
      updateOrder.mutate({ id: sourceOrderId, data: payload });
    } else {
      createOrder.mutate(payload);
    }
  };

  const infoContent = (
    <div className='flex flex-col gap-4 relative'>
      {/* Số đơn hàng */}
      <div className='flex flex-col flex-wrap items-center gap-y-3'>
        <InfoFormLabel label='Số đơn hàng' />
        <div className='w-full relative'>
          <span className='absolute left-3 top-1/2 transform -translate-y-1/2 z-10 text-neutral-02'>
            <PiHash />
          </span>
          <input
            value={code}
            onChange={event => setCode(event.target.value)}
            name='fname'
            type='text'
            placeholder='Mã đơn hàng (tự động tạo)'
            className='xl1439:text-[15px] xl1439:leading-6 text-[13px] leading-[20px] text-gray-600 font-normal responsive-text-base placeholder:text-sm z-10 pl-8 focus:border-[#0F4F9E] w-full border border-[#d0d5dd] p-2 rounded-lg outline-none cursor-pointer'
          />
        </div>
      </div>

      {/* Ngày tạo đơn */}
      <div className='flex flex-col flex-wrap items-center gap-y-3 relative'>
        <InfoFormLabel isRequired label='Ngày tạo đơn' />
        <div className='w-full'>
          <div className='relative w-full flex flex-row custom-date-picker date-form'>
            <span className='absolute left-3 top-1/2 transform -translate-y-1/2 z-10'>
              <CalendarIcon color='#7a7a7a' className='size-4 opacity-60' />
            </span>
            <ConfigProvider locale={viVN}>
              <DatePicker
                className='sales-product-date pl-8 placeholder:text-secondary-color-text-disabled cursor-pointer'
                allowClear={false}
                placeholder='Chọn ngày'
                format='DD/MM/YYYY HH:mm'
                showTime={{ format: 'HH:mm' }}
                suffixIcon={null}
                value={dayjs(startDate)}
                onChange={date => {
                  if (date) setStartDate(date.toDate());
                }}
              />
            </ConfigProvider>
          </div>
        </div>
      </div>

      {/* Khách hàng */}
      <div className='flex flex-col flex-wrap items-center gap-y-3'>
        <InfoFormLabel label='Khách hàng' />
        <div className='w-full'>
          <input
            value={customerName}
            readOnly
            disabled
            name='fname'
            type='text'
            className='xl1439:text-[15px] xl1439:leading-6 text-[13px] leading-[20px] text-gray-600 font-normal responsive-text-base z-10 w-full border border-[#d0d5dd] p-2 rounded-lg outline-none bg-[#F7F9FB] cursor-not-allowed disabled:text-gray-500'
          />
        </div>
      </div>

      {/* Bảng giá áp dụng */}
      {/* <div className='flex flex-col flex-wrap items-center gap-y-3'>
        <InfoFormLabel label='Bảng giá áp dụng' />
        <div className='w-full'>
          <input
            value={priceList?.price_list_name ?? 'Giá mặc định sản phẩm'}
            readOnly
            disabled
            name='fname'
            type='text'
            className='xl1439:text-[15px] xl1439:leading-6 text-[13px] leading-[20px] text-gray-600 font-normal responsive-text-base z-10 w-full border border-[#d0d5dd] p-2 rounded-lg outline-none bg-[#F7F9FB] cursor-not-allowed disabled:text-gray-500'
          />
        </div>
      </div> */}
    </div>
  );

  const noteContent = (
    <div className='w-full mx-auto'>
      <h4 className='responsive-text-base font-normal text-secondary-color-text mb-3 capitalize'>Ghi chú</h4>
      <div className='w-full pb-6'>
        <textarea
          value={note}
          placeholder='Nhập ghi chú tại đây'
          onChange={event => setNote(event.target.value)}
          name='fname'
          type='text'
          className='focus:border-brand-color border-gray-200 placeholder-secondary-color-text-disabled placeholder:responsive-text-base w-full h-[80px] max-h-[80px] bg-[#ffffff] rounded-lg text-[#52575E] responsive-text-base font-normal px-3 py-2 border outline-none'
        />
      </div>
    </div>
  );

  return (
    <PageLayout title={isEditMode ? 'Khách hàng | Sửa đơn hàng' : 'Khách hàng | Tạo đơn hàng'}>
      <div className='min-h-full bg-[#F5F9FD] p-4'>
        <h2 className='3xl:text-2xl 2xl:text-xl xl:text-lg text-typo-gray-5 capitalize font-medium mt-1 mb-3'>
          {isEditMode ? 'Sửa đơn hàng' : 'Tạo đơn hàng'}
        </h2>

        <div className='flex flex-row w-full 3xl:gap-x-6 gap-x-4 items-stretch pb-20 relative'>
          {/* Cột trái */}
          <div className='w-full xl:w-3/4'>
            <div className='min-h-full max-h-[1132px] flex flex-col gap-y-6 bg-white border border-[#919EAB3D] rounded-2xl p-4'>
              {/* Thông tin mặt hàng */}
              <div className='flex justify-between items-center gap-4'>
                <h2 className='w-full 2xl:text-[20px] xl:text-lg font-medium text-brand-color capitalize'>
                  Thông tin mặt hàng
                </h2>
                <div className='w-full'>
                  <SelectSearch
                    options={productOptions}
                    setSearch={searchDebounce}
                    onChange={handleSelectItems}
                    value={items?.map(item => item?.item)}
                    formatOptionLabel={option => selectItemsLabel(option)}
                    placeholder='Tìm và chọn mặt hàng'
                    noDataMessage={isLoadingProducts ? 'Đang tải...' : 'Không tìm thấy mặt hàng'}
                    onMenuScroll={handleLoadMoreProducts}
                    isFetchingMore={isFetchingNextProductsPage}
                  />
                </div>
              </div>

              {items.length <= 0 ? (
                <div className='flex flex-1 items-center justify-center [&>div]:!min-h-0'>
                  <EmptyData />
                </div>
              ) : (
                <div>
                  {/* Thông tin mặt hàng Header */}
                  <div className={`grid items-center ${GRID_COLS} gap-x-2 sticky top-0 py-2 border-b border-gray-100`}>
                    <TableHeader className='text-left'>Mặt hàng</TableHeader>
                    <TableHeader className='text-center'>Số lượng</TableHeader>
                    <TableHeader className='text-center'>Đơn giá</TableHeader>
                    <TableHeader className='text-center'>Chiết khấu</TableHeader>
                    <TableHeader className='text-center'>Đơn giá sau CK</TableHeader>
                    <TableHeader className='text-center'>Thuế</TableHeader>
                    <TableHeader className='text-center !whitespace-normal !overflow-visible'>Thời gian YC giao hàng</TableHeader>
                    <TableHeader className='text-right'>Thành tiền</TableHeader>
                  </div>

                  {/* Thông tin mặt hàng Body */}
                  <Customscrollbar className='max-h-[730px] overflow-auto pb-2'>
                    <div className='h-full w-full'>
                      {items.map((item, index) => {
                        const isLast = index === items.length - 1;

                        return (
                          <div
                            className={`grid items-center ${GRID_COLS} gap-x-2 py-1 ${isLast ? '' : 'border-b border-[#F3F3F4]'
                              }`}
                            key={item?.id}
                          >
                            {/* Mặt hàng */}
                            <div className='h-full p-2'>
                              <div className='flex items-center justify-between gap-1 xl:gap-2'>
                                <div className='flex items-start'>
                                  <div className='flex xl:flex-row flex-col items-start gap-3'>
                                    <img
                                      src={item?.item?.e?.images ?? '/icon/noimagelogo.png'}
                                      alt={item?.item?.e?.name}
                                      className='2xl:size-16 size-12 object-cover rounded-md'
                                    />
                                    <div className='flex flex-col gap-[2px] responsive-text-xxs overflow-hidden text-neutral-03 font-normal'>
                                      <h3 className='font-semibold responsive-text-sm text-brand-color'>
                                        {item?.item?.e?.name}
                                      </h3>
                                      <p>{item?.item?.e?.product_variation}</p>
                                      <p>
                                        ĐVT: <span>{item?.unit}</span> - Tồn: {formatNumber(item?.item?.e?.qty_warehouse)}
                                      </p>
                                      {item?.item?.e?.text_type && (
                                        <TagColorProduct
                                          dataLang={{}}
                                          dataKey={getTypeDataKey(item?.item?.e?.text_type)}
                                          name={item?.item?.e?.text_type_label ?? item?.item?.e?.text_type}
                                          lang={false}
                                          className='!px-1'
                                          textSize='text-[11px]'
                                        />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className='flex items-center justify-center'>
                                <Image
                                  src={'/icon/pen.svg'}
                                  alt='icon pen'
                                  width={16}
                                  height={16}
                                  className='size-3 object-cover'
                                />
                                <input
                                  value={item?.note}
                                  onChange={value => handleChangeItem(item?.id, 'note', value)}
                                  placeholder='Ghi chú'
                                  type='text'
                                  className='focus:border-[#92BFF7] placeholder:responsive-text-xs 2xl:h-7 xl:h-5 py-0 px-1 responsive-text-xs placeholder-slate-300 w-full bg-white rounded-[5.5px] text-[#1C252E] font-normal outline-none placeholder:text-typo-gray-4'
                                />
                              </div>
                            </div>

                            {/* Số lượng */}
                            <div className='flex items-center justify-center'>
                              <div
                                className={`flex items-center justify-center h-8 2xl:h-10 3xl:p-2 xl:p-[2px] p-[1px] rounded-3xl cursor-text border ${item?.quantity <= 0 || item?.quantity == ''
                                  ? 'border-red-500'
                                  : 'focus:border-brand-color hover:border-brand-color border-neutral-N400'
                                  }`}
                              >
                                <button
                                  onClick={() => handleDecrease(item?.id)}
                                  className='size-6 flex-shrink-0 bg-primary-05 hover:bg-blue-fmrp/50 font-bold flex items-center justify-center rounded-full'
                                >
                                  <Minus size='16' />
                                </button>
                                <InPutNumericFormat
                                  value={item?.quantity}
                                  onValueChange={value => handleChangeItem(item?.id, 'quantity', value)}
                                  isAllowed={() => true}
                                  allowNegative={false}
                                  thousandSeparator={numberSetting?.thousand_separator}
                                  decimalSeparator={numberSetting?.decimal_separator}
                                  className='appearance-none text-center responsive-text-sm font-normal w-full focus:outline-none'
                                />
                                <button
                                  onClick={() => handleIncrease(item?.id)}
                                  className='size-6 flex-shrink-0 bg-primary-05 hover:bg-blue-fmrp/50 font-bold flex items-center justify-center p-0.5 rounded-full'
                                >
                                  <Add size='16' />
                                </button>
                              </div>
                            </div>

                            {/* Đơn giá */}
                            <div className='flex items-center justify-center text-center font-semibold responsive-text-sm text-black-color'>
                              <h3 className='pl-2'>{formatNumber(item?.price)}</h3>
                              <span className='pl-[2px] 2xl:pl-1 underline'>đ</span>
                            </div>

                            {/* % Chiết khấu */}
                            <div className='flex items-center justify-center text-center font-semibold responsive-text-sm text-black-color'>
                              <h3 className='pl-2'>{formatNumber(item?.discount)}</h3>
                              <span className='pl-[2px] 2xl:pl-1'>%</span>
                            </div>

                            {/* Đơn giá sau chiết khấu */}
                            <div className='flex items-center justify-center text-center font-semibold responsive-text-sm text-black-color'>
                              <h3 className='pl-2'>{formatNumber(item?.price_after_discount)}</h3>
                              <span className='pl-[2px] 2xl:pl-1 underline'>đ</span>
                            </div>

                            {/* % Thuế */}
                            <div className='flex items-center justify-center text-center font-semibold responsive-text-sm text-black-color'>
                              <h3 className='pl-2'>{item?.tax?.label || (item?.tax?.tax_rate ? `${formatNumber(item.tax.tax_rate)} %` : '-')}</h3>
                            </div>

                            {/* Ngày cần hàng */}
                            <div className='w-full'>
                              <ConfigProvider locale={viVN}>
                                <DatePicker
                                  className='sales-product-date h-8 2xl:h-10 w-full placeholder:text-secondary-color-text-disabled cursor-pointer'
                                  placeholder='Chọn ngày'
                                  format='DD/MM/YYYY'
                                  suffixIcon={null}
                                  value={item?.delivery_date ? dayjs(item?.delivery_date) : null}
                                  status={item?.delivery_date === null ? 'error' : ''}
                                  onChange={date => {
                                    if (date) {
                                      handleChangeItem(item?.id, 'delivery_date', date.toDate().toString());
                                    } else {
                                      handleChangeItem(item?.id, 'clear_delivery_date', null);
                                    }
                                  }}
                                />
                              </ConfigProvider>
                            </div>

                            {/* Thành tiền và nút xoá */}
                            <ItemTotalAndDelete
                              total={formatMoney(item?.total_amount)}
                              onDelete={() => handleDelete(item?.id)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </Customscrollbar>
                </div>
              )}
            </div>
          </div>

          {/* Cột phải */}
          <div className='w-full xl:w-1/4 mt-4 xl:mt-0'>
            <div className='flex flex-col gap-y-6'>
              {/* Cột thông tin chung */}
              <div className='w-full mx-auto px-4 bg-white border border-gray-200 rounded-2xl py-6'>
                <h2 className='2xl:text-[20px] xl:text-lg font-medium text-brand-color mb-4 capitalize'>Thông tin</h2>
                <OrderFormTabs info={infoContent} note={noteContent} />
              </div>

              {/* Tổng cộng */}
              <div className='w-full mx-auto px-4 pt-6 pb-4 bg-white border border-gray-200 rounded-2xl'>
                <h2 className='2xl:text-[20px] xl:text-lg font-medium text-brand-color mb-6 capitalize'>Tổng cộng</h2>
                <div className='flex justify-between items-center mb-4 responsive-text-base font-normal text-black-color'>
                  <h4 className='w-full'>Tổng tiền hàng</h4>
                  <span>{isTotalMoney?.totalPrice != null ? formatMoney(isTotalMoney.totalPrice) : '-'}</span>
                </div>
                <div className='flex justify-between items-center mb-4 responsive-text-base font-normal text-secondary-color-text'>
                  <h4 className='w-full'>Chiết khấu</h4>
                  <span>{isTotalMoney?.totalDiscountPrice != null ? formatMoney(isTotalMoney.totalDiscountPrice) : '-'}</span>
                </div>
                <div className='flex justify-between items-center mb-4 responsive-text-base font-normal text-secondary-color-text'>
                  <h4 className='w-full'>Tiền sau chiết khấu</h4>
                  <span>
                    {isTotalMoney?.totalDiscountAfterPrice != null
                      ? formatMoney(isTotalMoney.totalDiscountAfterPrice)
                      : '-'}
                  </span>
                </div>
                <div className='flex justify-between items-center mb-4 responsive-text-base font-normal text-secondary-color-text'>
                  <h4 className='w-full'>Tiền thuế</h4>
                  <span>{isTotalMoney?.totalTax != null ? formatMoney(isTotalMoney.totalTax) : '-'}</span>
                </div>
                <div className='flex justify-between responsive-text-base items-center mb-4'>
                  <h4 className='w-full text-black font-semibold'>Thành tiền</h4>
                  <span className='text-blue-fmrp font-semibold'>
                    {isTotalMoney?.totalAmount != null ? formatMoney(isTotalMoney.totalAmount) : '-'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Nút lưu và thoát */}
        <div className='fixed bottom-0 right-0 left-0 lg:left-[220px] z-[999] w-auto h-[68px] bg-white border-t border-gray-color flex gap-x-6 shadow-[0_-3px_12px_0_rgba(0,0,0,0.1)]'>
          <div className='w-3/4'></div>
          <div className='w-1/4 flex justify-end items-center gap-2 py-4 3xl:px-5 px-3'>
            {isEditMode && (
              <button
                type='button'
                onClick={() => router.push('/customer/dashboard/my-orders')}
                className='flex h-10 min-w-20 items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-5 text-sm font-medium text-[#344054] transition hover:bg-gray-50 2xl:text-base'
              >
                Thoát
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={isSubmitting}
              className='sale-order-btn-submit flex h-10 min-w-20 items-center justify-center rounded-lg bg-blue-fmrp px-5 text-sm font-medium text-white transition-all duration-300 ease-in-out hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 2xl:text-base'
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default CreateOrder;

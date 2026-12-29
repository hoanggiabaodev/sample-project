import InputCustom from '@/components/common/input/InputCustom';
import ButtonDelete from '@/components/common/orderManagement/ButtonDelete';
import { DocumentDate, DocumentNumber } from '@/components/common/orderManagement/GeneralInfo';
import OrderFormTabs from '@/components/common/orderManagement/OrderFormTabs';
import SelectSearch from '@/components/common/orderManagement/SelectSearch';
import SelectWithRadio from '@/components/common/orderManagement/SelectWithRadio';
import { EditIcon } from '@/components/icons';
import LayoutForm from '@/components/layout/LayoutForm';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { TagColorProduct } from '@/components/UI/common/Tag/TagStatus';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import NoData from '@/components/UI/noData/nodata';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import { WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus';
import { useBranchList } from '@/hooks/common/useBranch';
import {
  useLocationByWarehouseTo,
  useWarehouseComboboxByManufactureByBranch,
} from '@/hooks/common/useWarehouses';
import useFeature from '@/hooks/useConfigFeature';
import useActionRole from '@/hooks/useRole';
import useStatusExprired from '@/hooks/useStatusExprired';
import useToast from '@/hooks/useToast';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumber from '@/utils/helpers/formatnumber';
import { Add } from 'iconsax-react';
import { ConfigProvider, DatePicker as DatePickerAntd } from 'antd';
import viVN from 'antd/lib/locale/vi_VN';
import dayjs from 'dayjs';
import { debounce } from 'lodash';
import moment from 'moment';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { PiMapPinLight } from 'react-icons/pi';
import { useSelector } from 'react-redux';
import {
  useImportToOtherDetail,
  useImportToOtherItems,
  useImportToOtherSave,
} from './hooks/useImportToOther';
import PopupImportExcel from './components/PopupImportExcel';

const parseItemIds = e => {
  const directItemId = e?.item_id != null && e?.item_id !== '' && !Number.isNaN(Number(e.item_id))
    ? Number(e.item_id)
    : null;
  const directVarId = e?.item_variation_id != null && e?.item_variation_id !== '' && !Number.isNaN(Number(e.item_variation_id))
    ? Number(e.item_variation_id)
    : null;

  if (directItemId !== null && directVarId !== null) {
    return {
      itemId: directItemId,
      itemVariationId: directVarId,
    };
  }

  const rawId = e?.item_id ?? e?.id ?? '';
  const rawVar = e?.item_variation_id ?? e?.item_variation_option_value_id ?? e?.variation_id ?? null;
  const nums = String(rawId).match(/\d+/g)?.map(Number) || [];

  if (rawVar != null && rawVar !== '' && !Number.isNaN(Number(rawVar))) {
    return {
      itemId: directItemId ?? (nums[0] || 0),
      itemVariationId: Number(rawVar) || 0,
    };
  }

  return {
    itemId: directItemId ?? (nums[0] || 0),
    itemVariationId: directVarId ?? (nums[1] || 0),
  };
};

const createChildRow = (overrides = {}) => ({
  id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  location: null,
  serial: '',
  lot: '',
  expiration_date: null,
  quantity: 1,
  note: '',
  ...overrides,
});

const ImportToOtherForm = props => {
  const router = useRouter();
  const id = router.query?.id || null;
  const dataLang = props.dataLang || {};
  const statusExprired = useStatusExprired();
  const isShow = useToast();
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkAdd, checkEdit } = useActionRole(auth, 'importToOther');

  const { data: dataBranch = [] } = useBranchList();
  const [idBranch, setIdBranch] = useState(null);
  const [idImportWarehouse, setIdImportWarehouse] = useState(null);
  const [searchItems, setSearchItems] = useState('');

  const debouncedSetSearchItems = useMemo(
    () => debounce(val => setSearchItems(val), 400),
    []
  );

  useEffect(() => () => debouncedSetSearchItems.cancel(), [debouncedSetSearchItems]);

  const { data: dataWarehouses = [] } = useWarehouseComboboxByManufactureByBranch(idBranch, undefined);
  const { data: dataLocations = [] } = useLocationByWarehouseTo(idImportWarehouse, idBranch);
  const { data: dataItems = [], isFetching: isFetchingItems } = useImportToOtherItems(idBranch, searchItems);
  const { data: detailData } = useImportToOtherDetail(Boolean(id), id);
  const { mutate: saveImportOther, isPending: isSaving } = useImportToOtherSave();
  const { dataMaterialExpiry, dataProductExpiry, dataProductSerial } = useFeature();

  const getTypeDataKey = textType => {
    const typeMap = {
      products: 0,
      material: 1,
      semi_products: 2,
    };
    return typeMap[textType] ?? 0;
  };

  const [code, setCode] = useState('');
  const [date, setDate] = useState(moment().toDate());
  const [note, setNote] = useState('');
  const [listData, setListData] = useState([]);

  const hasExistingSerial = useMemo(
    () =>
      Boolean(id) &&
      listData.some(
        parent =>
          Boolean(parent.serial) ||
          parent.child?.some(c => c.serial !== '' && c.serial != null)
      ),
    [id, listData]
  );

  const hasExistingLotDate = useMemo(
    () =>
      Boolean(id) &&
      listData.some(
        parent =>
          Boolean(parent.lot) ||
          Boolean(parent.expiration_date) ||
          parent.child?.some(
            c => (c.lot !== '' && c.lot != null) || Boolean(c.expiration_date)
          )
      ),
    [id, listData]
  );

  const showSerial = dataProductSerial?.is_enable == '1' || hasExistingSerial;
  const showLotDate =
    dataMaterialExpiry?.is_enable == '1' ||
    dataProductExpiry?.is_enable == '1' ||
    hasExistingLotDate;

  const childGridCols = useMemo(() => {
    const cols = ['minmax(145px, 1.5fr)'];
    if (showSerial) cols.push('minmax(0, 1fr)');
    if (showLotDate) {
      cols.push('minmax(0, 1fr)');
      cols.push('minmax(105px, 1.1fr)');
    }
    cols.push('46px', 'minmax(115px, 1.3fr)', 'minmax(0, 1fr)', '28px');
    return cols.join(' ');
  }, [showSerial, showLotDate]);

  const [errDate, setErrDate] = useState(false);
  const [errBranch, setErrBranch] = useState(false);
  const [errWarehouse, setErrWarehouse] = useState(false);
  const [errSerial, setErrSerial] = useState(false);
  const [importErrorBanner, setImportErrorBanner] = useState({
    message: '',
    totalErrors: 0,
    items: [],
  });

  // Tự động chọn chi nhánh đầu tiên khi tạo mới
  useEffect(() => {
    if (!id && !idBranch && dataBranch.length > 0) {
      setIdBranch(dataBranch[0]);
    }
  }, [id, idBranch, dataBranch]);

  // Khi sửa phiếu: gom các dòng cùng (item_id, item_variation_id) vào 1 parent với nhiều child vị trí
  useEffect(() => {
    if (!detailData || !id) return;
    setCode(detailData.code || '');
    setDate(detailData.date ? moment(detailData.date).toDate() : moment().toDate());
    setNote(detailData.note || '');
    if (detailData.branch) {
      setIdBranch({ value: String(detailData.branch.id), label: detailData.branch.name });
    }
    if (detailData.warehouse) {
      setIdImportWarehouse({ value: String(detailData.warehouse.id), label: detailData.warehouse.name });
    }
    if (Array.isArray(detailData.items)) {
      const grouped = [];
      const map = new Map();
      detailData.items.forEach(item => {
        const key = `${item.item_type || 'material'}_${item.item_id}_${item.item_variation_id || 0}`;
        const child = createChildRow({
          id: `${item.id}_${Math.random().toString(36).slice(2, 6)}`,
          location:
            item.location || item.location_id
              ? {
                value: String(item.location?.id ?? item.location_id),
                label: item.location?.name ?? '',
                location_id: item.location_id ?? item.location?.id,
              }
              : null,
          quantity: Number(item.quantity || 0),
          serial: item.serial || '',
          lot: item.lot || '',
          expiration_date: item.expiration_date || null,
          note: item.note || '',
        });
        if (map.has(key)) {
          map.get(key).child.push(child);
        } else {
          const parent = {
            id: key,
            item_type: item.item_type || 'material',
            text_type: item.text_type || (item.item_type === 'material' ? 'material' : 'products'),
            item_id: item.item_id,
            item_variation_id: item.item_variation_id || 0,
            unit_id: item.unit_id || 0,
            code: item.item_code || '',
            name: item.item_name || '',
            product_variation: item.variant_name || '(None)',
            unit_name: item.unit_name || '',
            images: item.image || null,
            serial: item.serial || null,
            lot: item.lot || null,
            expiration_date: item.expiration_date || null,
            child: [child],
          };
          map.set(key, parent);
          grouped.push(parent);
        }
      });
      setListData(grouped);
    }
  }, [detailData, id]);

  const totalQuantity = useMemo(
    () =>
      listData.reduce(
        (sum, parent) =>
          sum + parent.child.reduce((cSum, c) => cSum + (Number(c.quantity) || 0), 0),
        0
      ),
    [listData]
  );

  const handleImportExcelResult = response => {
    if (!response) {
      setImportErrorBanner({ message: '', totalErrors: 0, items: [] });
      return;
    }

    const errorItemsRaw = Array.isArray(response?.errors) ? response.errors : [];
    const mappedErrors = errorItemsRaw.map((item, index) => ({
      row: item?.row_number ?? item?.row ?? index + 1,
      message: item?.message ?? '',
      item_code: item?.item_code ?? '',
      item_name: item?.item_name ?? '',
      variation: item?.variation ?? '',
      quantity: item?.quantity ?? '',
    }));

    setImportErrorBanner({
      message: response?.message ?? '',
      totalErrors: response?.totalErrors ?? mappedErrors.length,
      items: mappedErrors,
    });

    const importedItems = response?.items || [];
    if (!Array.isArray(importedItems) || importedItems.length === 0) return;

    setListData(() => {
      const next = [];
      importedItems.forEach(item => {
        const itemType = item.item_type || 'product';
        const itemId = Number(item.item_id) || 0;
        const itemVariationId = Number(item.item_variation_id) || 0;
        const childRow = createChildRow({
          location: null,
          quantity: Number(item.quantity || 1),
          serial: item.serial || '',
          lot: item.lot || '',
          expiration_date: item.expiration_date || null,
          note: item.note || '',
        });

        const existingIndex = next.findIndex(
          p =>
            String(p.item_id) === String(itemId) &&
            String(p.item_variation_id) === String(itemVariationId) &&
            p.item_type === itemType
        );

        if (existingIndex >= 0) {
          next[existingIndex] = {
            ...next[existingIndex],
            child: [...next[existingIndex].child, childRow],
          };
        } else {
          next.push({
            id: `${itemType}_${itemId}_${itemVariationId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            item_type: itemType,
            text_type: item.text_type || (itemType === 'material' ? 'material' : 'products'),
            item_id: itemId,
            item_variation_id: itemVariationId,
            unit_id: item.unit_id ?? 0,
            code: item.item_code || '',
            name: item.item_name || '',
            product_variation: item.variant_name || '(None)',
            unit_name: item.unit_name || '',
            images: item.image || null,
            serial: item.serial || null,
            lot: item.lot || null,
            expiration_date: item.expiration_date || null,
            child: [childRow],
          });
        }
      });
      return next;
    });
  };

  const handleAddItem = selected => {
    const e = selected?.e;
    if (!e) return;
    const { itemId, itemVariationId } = parseItemIds(e);
    const itemType = e.item_type ?? e.text_type ?? '';

    setListData(prev => {
      const exists = prev.find(
        item =>
          String(item.item_id) === String(itemId) &&
          String(item.item_variation_id) === String(itemVariationId) &&
          item.item_type === itemType
      );
      if (exists) {
        return prev.map(item =>
          item.id === exists.id
            ? { ...item, child: [...item.child, createChildRow()] }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `${itemType}_${itemId}_${itemVariationId}_${Date.now()}`,
          item_type: itemType,
          text_type: e.text_type || '',
          item_id: itemId,
          item_variation_id: itemVariationId,
          unit_id: e.unit_id ?? 0,
          code: e.code || '',
          name: e.name || '',
          product_variation: e.product_variation || '(None)',
          unit_name: e.unit_name || '',
          images: e.images || null,
          serial: e.serial || null,
          lot: e.lot || null,
          expiration_date: e.expiration_date || null,
          child: [createChildRow()],
        },
      ];
    });
  };

  const handleAddChild = parentId => {
    setListData(prev =>
      prev.map(parent =>
        parent.id === parentId
          ? { ...parent, child: [...parent.child, createChildRow()] }
          : parent
      )
    );
  };

  const handleChangeChild = (parentId, childId, field, value) => {
    setListData(prev =>
      prev.map(parent =>
        parent.id === parentId
          ? {
            ...parent,
            child: parent.child.map(c =>
              c.id === childId ? { ...c, [field]: value } : c
            ),
          }
          : parent
      )
    );
  };

  const handleDeleteChild = (parentId, childId) => {
    setListData(prev =>
      prev
        .map(parent =>
          parent.id === parentId
            ? { ...parent, child: parent.child.filter(c => c.id !== childId) }
            : parent
        )
        .filter(parent => parent.child.length > 0)
    );
  };

  const handleSubmit = e => {
    e?.preventDefault?.();
    if (isSaving) return;

    if (!id && !(role || checkAdd)) {
      isShow('error', WARNING_STATUS_ROLE);
      return;
    }
    if (id && !(role || checkEdit)) {
      isShow('error', WARNING_STATUS_ROLE);
      return;
    }

    let hasErr = false;
    if (!date) {
      setErrDate(true);
      hasErr = true;
    }
    if (!idBranch) {
      setErrBranch(true);
      hasErr = true;
    }
    if (!idImportWarehouse) {
      setErrWarehouse(true);
      hasErr = true;
    }
    if (hasErr) {
      isShow('error', 'Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    const flattenedItems = listData.flatMap(parent =>
      parent.child.map(c => {
        const rawLoc = c.location?.location_id ?? c.location?.value ?? c.location?.id ?? null;
        let parsedLoc = null;
        if (rawLoc !== null && rawLoc !== '') {
          const rawStr = String(rawLoc);
          const locPart = rawStr.includes('__') ? rawStr.split('__')[1] : rawStr;
          parsedLoc = Number.isNaN(Number(locPart)) ? locPart : Number(locPart);
        }
        const fallbackIds = parseItemIds(parent);
        const itemIdNum = Number(parent.item_id);
        return {
          item_type: parent.item_type || '',
          item_id: Number.isFinite(itemIdNum) && itemIdNum > 0 ? itemIdNum : fallbackIds.itemId,
          item_variation_id: Number(parent.item_variation_id ?? fallbackIds.itemVariationId) || 0,
          location_id: parsedLoc,
          unit_id: Number(parent.unit_id || 0),
          quantity: Number(c.quantity || 0),
          serial: c.serial || null,
          lot: c.lot || null,
          expiration_date: c.expiration_date || null,
          note: c.note || '',
        };
      })
    );

    if (flattenedItems.length === 0) {
      isShow('error', 'Vui lòng chọn ít nhất 1 mặt hàng nhập kho');
      return;
    }

    const missingLocation = flattenedItems.some(
      item => item.location_id === null || item.location_id === '' || item.location_id === 0
    );
    if (missingLocation) {
      isShow('error', 'Vui lòng chọn vị trí nhập cho tất cả các dòng');
      return;
    }

    const hasNullSerial =
      dataProductSerial?.is_enable == '1' &&
      listData.some(
        parent =>
          parent.text_type === 'products' &&
          parent.child.some(c => c.serial === '' || c.serial == null)
      );
    if (hasNullSerial) {
      setErrSerial(true);
      isShow('error', dataLang?.required_field_null || 'Vui lòng nhập đầy đủ Serial cho thành phẩm');
      return;
    }
    setErrSerial(false);

    const payload = {
      id: id ? Number(id) : 0,
      code: code?.trim() || '',
      date: formatMoment(date, FORMAT_MOMENT.DATE_TIME_LONG),
      branch_id: Number(idBranch.value),
      warehouse_id: Number(idImportWarehouse.value),
      note: note || '',
      items: flattenedItems,
    };

    saveImportOther(
      { data: payload, id },
      {
        onSuccess: res => {
          if (res?.result == 1 || res?.isSuccess == 1) {
            isShow('success', res?.message || (id ? 'Cập nhật thành công' : 'Thêm mới thành công'));
            router.push('/manufacture/import-to-other');
          } else {
            isShow('error', res?.message || 'Lưu phiếu thất bại');
          }
        },
        onError: err => {
          isShow('error', err?.response?.data?.message || 'Có lỗi xảy ra khi lưu phiếu');
        },
      }
    );
  };

  const breadcrumbItems = [
    { label: dataLang?.Warehouse_title || 'Kho hàng' },
    { label: 'Nhập kho khác', href: '/manufacture/import-to-other' },
    { label: id ? 'Cập nhật nhập kho khác' : 'Thêm nhập kho khác' },
  ];

  return (
    <React.Fragment>
      <LayoutForm
        title={id ? 'Cập nhật nhập kho khác' : 'Thêm nhập kho khác'}
        breadcrumbItems={breadcrumbItems}
        heading={id ? 'Cập nhật nhập kho khác' : 'Thêm nhập kho khác'}
        dataLang={dataLang}
        statusExprired={statusExprired}
        buttonAction={
          <PopupImportExcel
            dataLang={dataLang}
            hasExistingItems={listData.length > 0}
            onClearItems={() => {
              setListData([]);
              setImportErrorBanner({ message: '', totalErrors: 0, items: [] });
              setErrSerial(false);
            }}
            onImportResult={handleImportExcelResult}
          />
        }
        error={
          importErrorBanner?.items?.length > 0 ? (
            <div className='py-3 px-4 flex flex-col gap-1.5 bg-[#FEF2F2] border border-[#DC2626] rounded-lg'>
              <div className='flex items-start justify-between gap-3'>
                <div>
                  <h3 className='text-sm font-semibold text-[#DC2626]'>
                    {importErrorBanner?.totalErrors || importErrorBanner?.items?.length} lỗi khi đọc file Excel
                  </h3>
                  {importErrorBanner?.message && (
                    <p className='text-xs text-[#374151] mt-0.5'>{importErrorBanner.message}</p>
                  )}
                </div>
                <button
                  type='button'
                  onClick={() => setImportErrorBanner({ message: '', totalErrors: 0, items: [] })}
                  className='text-xs text-[#DC2626] underline hover:text-[#991B1B] shrink-0'
                >
                  Đóng
                </button>
              </div>
              <Customscrollbar className='max-h-40'>
                <ul className='list-disc pl-4 space-y-0.5 pr-2'>
                  {importErrorBanner.items.map((errorItem, index) => (
                    <li key={`${errorItem.row || index}-${index}`} className='text-xs text-[#DC2626]'>
                      Dòng {errorItem.row}: {errorItem.message || 'Dòng dữ liệu không hợp lệ'}
                    </li>
                  ))}
                </ul>
              </Customscrollbar>
            </div>
          ) : null
        }
        onSave={handleSubmit}
        loading={isSaving}
        onExit={() => router.push('/manufacture/import-to-other')}
        leftContent={
          <div className='flex flex-col h-full min-h-0'>
            <div className='flex items-center justify-between flex-shrink-0 mb-4'>
              <h2 className='responsive-text-xl font-medium text-brand-color w-full'>
                Thông tin mặt hàng
              </h2>
              <SelectSearch
                options={!idBranch || !idImportWarehouse ? [] : dataItems}
                placeholder='Tìm kiếm mặt hàng'
                value={null}
                multiple={false}
                showCheckbox={false}
                showSelectedCount={false}
                setSearch={debouncedSetSearchItems}
                noDataMessage={
                  !idBranch || !idImportWarehouse ? (
                    <span className='text-new-blue'>Vui lòng chọn chi nhánh và kho nhập</span>
                  ) : isFetchingItems ? (
                    'Đang tải...'
                  ) : (
                    'Không có dữ liệu'
                  )
                }
                onChange={handleAddItem}
                formatOptionLabel={option => (
                  <div className='flex items-start p-1 cursor-pointer font-deca'>
                    <div className='flex items-center gap-2'>
                      <img
                        src={option.e?.images ?? '/icon/noimagelogo.png'}
                        alt={option?.e?.name}
                        className='size-16 object-cover rounded-md flex-shrink-0'
                      />
                      <div className='flex flex-col gap-1 3xl:text-[10px] text-[9px] font-normal overflow-hidden w-full'>
                        <h3 className='font-semibold responsive-text-sm truncate text-black'>
                          {option.e?.name}
                        </h3>
                        <h5 className='text-blue-fmrp truncate'>
                          {option.e?.code}: {option.e?.product_variation}
                        </h5>
                        <div className='flex items-center gap-2 italic'>
                          {dataProductSerial.is_enable === '1' && option.e?.text_type !== 'material' && (
                            <div className='responsive-text-xs text-[#667085] font-[500]'>
                              Serial: {option.e?.serial ? option.e?.serial : '-'}
                            </div>
                          )}
                          {(dataMaterialExpiry.is_enable === '1' ||
                            dataProductExpiry.is_enable === '1' ||
                            (option.e?.lot != null && option.e?.lot !== '')) && (
                              <div className='responsive-text-xs text-[#667085] font-[500]'>
                                Lot: {option.e?.lot == null || option.e?.lot === '' ? '-' : option.e?.lot}
                              </div>
                            )}
                          {(dataMaterialExpiry.is_enable === '1' ||
                            dataProductExpiry.is_enable === '1' ||
                            option.e?.expiration_date) && (
                              <div className='responsive-text-xs text-[#667085] font-[500]'>
                                Date:{' '}
                                {option.e?.expiration_date
                                  ? formatMoment(option.e?.expiration_date, FORMAT_MOMENT.DATE_SLASH_LONG)
                                  : '-'}
                              </div>
                            )}
                        </div>
                        {option.e?.text_type && (
                          <TagColorProduct
                            dataLang={dataLang}
                            dataKey={getTypeDataKey(option.e?.text_type)}
                            name={option.e?.text_type}
                            className='!px-1'
                            textSize='text-[11px]'
                          />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              />
            </div>

            <div className='flex flex-col flex-1 min-h-0 overflow-hidden'>
              <div className='grid grid-cols-20 gap-2 items-center responsive-text-base text-neutral-02 font-semibold py-2 z-10 border-b border-b-[#F3F3F4] flex-shrink-0'>
                <h4 className='col-span-5'>{dataLang?.import_from_items || 'Mặt hàng'}</h4>
                <div
                  className='col-span-15 grid gap-2 items-center'
                  style={{ gridTemplateColumns: childGridCols }}
                >
                  <h4 className='text-center'>Vị trí nhập</h4>
                  {showSerial && <h4 className='text-center'>Serial</h4>}
                  {showLotDate && (
                    <>
                      <h4 className='text-center'>Lot</h4>
                      <h4 className='text-center'>{dataLang?.warehouses_detail_date || 'Date'}</h4>
                    </>
                  )}
                  <h4 className='text-center'>ĐVT</h4>
                  <h4 className='text-center'>{dataLang?.recall_revenueQty || 'Số lượng'}</h4>
                  <h4 className='text-center'>{dataLang?.production_warehouse_note || 'Ghi chú'}</h4>
                  <h4 className='text-center'></h4>
                </div>
              </div>

              <Customscrollbar className='flex-1 min-h-0 h-0'>
                {listData.length === 0 ? (
                  <NoData
                    type='report'
                    titleText='Chưa có mặt hàng. Bắt đầu thêm mặt hàng tại khung tìm kiếm ngay!'
                    className='min-h-[50vh]'
                  />
                ) : (
                  listData.map(parent => (
                    <div
                      key={parent.id}
                      className='grid items-start grid-cols-20 gap-2 py-2 border-b border-b-[#F3F3F4]'
                    >
                      <div className='h-full col-span-5'>
                        <div className='flex items-center justify-between gap-2'>
                          <div className='flex items-center gap-2 min-w-0'>
                            <img
                              src={parent.images ?? '/icon/noimagelogo.png'}
                              alt={parent.name}
                              className='size-16 rounded-md object-cover flex-shrink-0 border border-gray-200'
                            />
                            <div className='flex flex-col gap-1 min-w-0'>
                              <h3 className='text-neutral-07 font-medium responsive-text-sm'>
                                {parent.name}
                              </h3>
                              <h5 className='text-neutral-03 font-normal responsive-text-xs'>
                                {parent.code}: {parent.product_variation}
                              </h5>
                              {parent.text_type && (
                                <TagColorProduct
                                  dataLang={dataLang}
                                  dataKey={getTypeDataKey(parent.text_type)}
                                  name={parent.text_type}
                                  className='!px-1'
                                  textSize='text-[11px]'
                                />
                              )}
                            </div>
                          </div>
                          <button
                            type='button'
                            onClick={() => handleAddChild(parent.id)}
                            className='p-1 transition ease-in-out rounded bg-primary-05 hover:rotate-45 hover:bg-slate-200 hover:scale-105 hover:text-red-500 flex-shrink-0'
                            title='Thêm vị trí nhập'
                          >
                            <Add className='size-4' />
                          </button>
                        </div>
                      </div>

                      <div className='col-span-15 flex flex-col gap-2'>
                        {parent.child.map(c => (
                          <div
                            key={c.id}
                            className='grid gap-2 items-center'
                            style={{ gridTemplateColumns: childGridCols }}
                          >
                            <div className='min-w-0'>
                              <SelectComponent
                                className='w-full'
                                options={dataLocations}
                                value={
                                  dataLocations.find(loc => {
                                    const locId = loc.location_id ?? (String(loc.value).includes('__') ? String(loc.value).split('__')[1] : loc.value);
                                    const valId = c.location?.location_id ?? (String(c.location?.value ?? '').includes('__') ? String(c.location?.value).split('__')[1] : c.location?.value);
                                    return valId !== undefined && valId !== null && valId !== '' && String(locId) === String(valId);
                                  }) || c.location
                                }
                                onChange={val => handleChangeChild(parent.id, c.id, 'location', val)}
                                placeholder='Vị trí nhập'
                                isClearable={true}
                                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                                styles={{ menuPortal: base => ({ ...base, zIndex: 99999 }) }}
                              />
                            </div>
                            {showSerial && (
                              <div className='min-w-0'>
                                <input
                                  value={c.serial || ''}
                                  disabled={parent.text_type !== 'products'}
                                  onChange={e => handleChangeChild(parent.id, c.id, 'serial', e.target.value)}
                                  className={`border ${parent.text_type !== 'products'
                                    ? 'bg-gray-50 cursor-not-allowed'
                                    : errSerial && (c.serial === '' || c.serial == null)
                                      ? 'border-red-500 cursor-text'
                                      : 'focus:border-brand-color hover:border-brand-color border-neutral-N400 cursor-text'
                                    } placeholder:text-secondary-color-text-disabled w-full rounded-lg font-normal p-2 outline-none responsive-text-sm`}
                                />
                              </div>
                            )}
                            {showLotDate && (
                              <>
                                <div className='min-w-0'>
                                  <input
                                    value={c.lot || ''}
                                    onChange={e => handleChangeChild(parent.id, c.id, 'lot', e.target.value)}
                                    // placeholder={dataLang?.purchase_order_system_default || 'Mặc định theo hệ thống'}
                                    className='border focus:border-brand-color hover:border-brand-color border-neutral-N400 placeholder:text-secondary-color-text-disabled w-full rounded-lg font-normal p-2 outline-none cursor-text responsive-text-sm'
                                  />
                                </div>
                                <div className='min-w-0'>
                                  <ConfigProvider locale={viVN}>
                                    <DatePickerAntd
                                      className='p-[6.7px] w-full'
                                      allowClear={true}
                                      placeholder='DD/MM/YYYY'
                                      format='DD/MM/YYYY'
                                      suffixIcon={null}
                                      value={c.expiration_date ? dayjs(c.expiration_date) : null}
                                      onChange={val =>
                                        handleChangeChild(
                                          parent.id,
                                          c.id,
                                          'expiration_date',
                                          val ? val.format('YYYY-MM-DD') : null
                                        )
                                      }
                                    />
                                  </ConfigProvider>
                                </div>
                              </>
                            )}
                            <div className='text-center text-sm text-[#475467]'>
                              {parent.unit_name}
                            </div>
                            <div className='min-w-0 flex justify-center'>
                              <InputCustom
                                state={c.quantity || 0}
                                setState={val => handleChangeChild(parent.id, c.id, 'quantity', val)}
                                min={0}
                                step={1}
                                className='p-1 w-full'
                                classNameInput='w-full text-center'
                                classNameButton='size-7'
                              />
                            </div>
                            <div className='min-w-0 flex gap-1 items-center justify-center h-full'>
                              <EditIcon className='size-4' />
                              <input
                                value={c.note}
                                onChange={e => handleChangeChild(parent.id, c.id, 'note', e.target.value)}
                                placeholder='Ghi chú ...'
                                type='text'
                                className='placeholder:text-slate-300 w-full bg-white rounded-[5.5px] text-[#52575E] font-normal outline-none'
                              />
                            </div>
                            <div className='flex items-center justify-center h-full'>
                              <ButtonDelete onDelete={() => handleDeleteChild(parent.id, c.id)} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </Customscrollbar>
            </div>
          </div>
        }
        info={
          <OrderFormTabs
            info={
              <div className='flex flex-col gap-4'>
                <DocumentNumber
                  dataLang={dataLang}
                  value={code}
                  onChange={e => setCode(e?.target?.value ?? e)}
                />
                <DocumentDate
                  dataLang={dataLang}
                  value={date}
                  onChange={val => {
                    setDate(val);
                    setErrDate(false);
                  }}
                  errDate={errDate}
                  isRequired={true}
                />
                <SelectWithRadio
                  isRequired={true}
                  label={dataLang?.import_branch || 'Chi nhánh'}
                  placeholderText={dataLang?.import_branch || 'Chọn chi nhánh'}
                  options={dataBranch}
                  value={idBranch}
                  onChange={value => {
                    const newValue = dataBranch.find(item => item.value === value);
                    setIdBranch(newValue);
                    setIdImportWarehouse(null);
                    setErrBranch(false);
                  }}
                  isError={errBranch}
                  icon={<PiMapPinLight />}
                  errMess='Vui lòng chọn chi nhánh'
                />
                <SelectWithRadio
                  isRequired={true}
                  label='Kho nhập'
                  placeholderText='Chọn kho nhập'
                  options={dataWarehouses}
                  value={idImportWarehouse}
                  onChange={value => {
                    const newValue = dataWarehouses.find(item => item.value === value);
                    setIdImportWarehouse(newValue);
                    setErrWarehouse(false);
                  }}
                  isError={errWarehouse}
                  icon={<PiMapPinLight />}
                  errMess='Vui lòng chọn kho nhập'
                />
              </div>
            }
            note={
              <div className='flex flex-col gap-6'>
                <div className='text-typo-gray-4 font-normal responsive-text-base'>
                  {dataLang?.purchase_order_note || 'Ghi chú'}
                </div>
                <textarea
                  value={note}
                  placeholder={dataLang?.purchase_order_note || 'Ghi chú'}
                  onChange={e => setNote(e.target.value)}
                  className='responsive-text-base placeholder:responsive-text-base focus:border-[#92BFF7] border-[#919EAB3D] placeholder:text-slate-300 w-full min-h-[220px] bg-[#ffffff] rounded-[5.5px] font-normal p-2 border outline-none text-[#919EAB]'
                />
              </div>
            }
          />
        }
        total={
          <div className='flex flex-col gap-3 justify-between text-right'>
            <div className='flex justify-between'>
              <div className='font-normal'>
                <h3>{dataLang?.production_warehouse_totalItem || 'Tổng mặt hàng'}</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatNumber(listData?.length)}</h3>
              </div>
            </div>
            <div className='flex justify-between'>
              <div className='font-normal'>
                <h3>Tổng số lượng nhập kho</h3>
              </div>
              <div className='font-normal'>
                <h3 className='text-blue-600'>{formatNumber(totalQuantity)}</h3>
              </div>
            </div>
          </div>
        }
      />
    </React.Fragment>
  );
};

export default ImportToOtherForm;

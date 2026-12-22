import { useChangeMaterial, useRowItem, useSearchItemsVariants, useSelectableItems } from '@/managers/api/productions-order/useChangeMaterial';
import { EditIcon } from '@/components/icons';
import PopupCustom from '@/components/UI/popup';
import ButtonSubmit from '@/components/UI/button/buttonSubmit';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import CustomSelect from '@/components/UI/common/select/CustomSelect';
import InPutNumericFormat from '@/components/UI/inputNumericFormat/inputNumericFormat';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import { searchWithoutDiacritics } from '@/utils/helpers/stringHelper';
import useToast from '@/hooks/useToast'; 
import { useEffect, useMemo, useState } from 'react';

const getVariantId = item =>
  item?.item_variation_option_value_id ??
  item?.item_variation_id ??
  item?.variant_id ??
  item?.item_id ??
  item?.id ??
  '';

const getUnitId = unit => unit?.unit_id ?? unit?.id ?? '';
const getUnitName = unit => unit?.unit_name ?? unit?.name ?? '';
const getItemName = item => item?.item_name ?? item?.name ?? '-';
const getItemCode = item => item?.item_code ?? item?.code ?? '';

const parseSelectableItems = res => {
  const root = res?.data ?? res;
  const list = Array.isArray(root)
    ? root
    : Array.isArray(root?.items)
      ? root.items
      : Array.isArray(root?.list)
        ? root.list
        : Array.isArray(root?.results)
          ? root.results
          : [];

  return list.map(item => ({
    ...item,
    variant_id: getVariantId(item),
    item_name: getItemName(item),
    item_code: getItemCode(item),
    item_variation: item?.product_variation || item?.item_variation || '',
    units: [],
  }));
};

const parseSharedMaterials = res => {
  const root = res?.data ?? res;
  const items = Array.isArray(root)
    ? root
    : Array.isArray(root?.items)
      ? root.items
      : [];

  const shared = (items || []).flatMap(it =>
    Array.isArray(it?.shared_materials) ? it.shared_materials : []
  );

  return shared.map(sm => {
    const id = String(
      sm?.item_variation_option_value_id ??
      sm?.item_variation_id ??
      sm?.material_id ??
      sm?.id ??
      ''
    );
    return {
      ...sm,
      variant_id: id,
      item_name: getItemName(sm),
      item_code: getItemCode(sm),
      item_variation: sm?.item_variation || '',
      unit_id: String(sm?.unit_id ?? sm?.unit_id_primary ?? ''),
      quota_exchange: sm?.quota_exchange ?? '',
    };
  });
};

const parseCurrentItemInfo = res => {
  const root = res?.data ?? res;
  const info = Array.isArray(root)
    ? root[0]
    : Array.isArray(root?.items)
      ? root.items[0]
      : Array.isArray(root?.list)
        ? root.list[0]
        : Array.isArray(root?.results)
          ? root.results[0]
          : root?.item ?? root;

  return info && typeof info === 'object'
    ? {
      item_name: getItemName(info),
      item_code: getItemCode(info),
      item_variation: info?.product_variation || info?.item_variation || '',
      unit_name:
        info?.unit_name ||
        info?.unit ||
        info?.units?.[0]?.unit_name ||
        info?.units?.[0]?.unit ||
        '',
      quota: info?.quota || info?.quota_primary || info?.quantity_quota_primary || '',
    }
    : null;
};

const PopupChangeMaterial = ({
  dataLang,
  button,
  item,
  poId,
  type = 'material',
  onSuccess,
  className,
  classNameBtn,
}) => {
  const [open, sOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedItems, setSelectedItems] = useState([]);
  const [details, setDetails] = useState({});

  const isShow = useToast();
  const { onSubmit: fetchSelectable, isLoading: isLoadingSelectable, data: dataSelectable, error: errorSelectable } = useSearchItemsVariants();
  const { onSubmit: fetchCurrentItem, data: dataCurrentItem, isLoading: isLoadingCurrentItem } = useSelectableItems();
  const { onSubmit: fetchRowItem, isLoading: isLoadingRowItem } = useRowItem();
  const { onSubmit: submitChange, isLoading: isLoadingChange } = useChangeMaterial();

  const oldItemVariationId = useMemo(() => getVariantId(item), [item]);

  const selectableItems = useMemo(() => parseSelectableItems(dataSelectable), [dataSelectable]);

  const currentItemInfo = useMemo(
    () => parseCurrentItemInfo(dataCurrentItem) || null,
    [dataCurrentItem]
  );

  const productionOrderInfo = useMemo(() => {
    const po = dataCurrentItem?.data?.production_order ?? {};
    return {
      po_code: po?.po_code || po?.reference_no || '',
      date_create: po?.date_create || '',
    };
  }, [dataCurrentItem]);

  const filteredSelectableItems = useMemo(() => {
    if (!searchTerm.trim()) return selectableItems;
    return selectableItems.filter(it =>
      searchWithoutDiacritics(it.item_name, searchTerm) || searchWithoutDiacritics(it.item_code, searchTerm)
    );
  }, [selectableItems, searchTerm]);

  const handleOpen = () => {
    sOpen(true);
  };

  const handleClose = () => {
    sOpen(false);
    setSearchTerm('');
    setSelectedItems([]);
    setDetails({});
  };

  useEffect(() => {
    if (!open) return;

    setSearchTerm('');
    setSelectedItems([]);
    setDetails({});

    fetchSelectable({ term: '', type })
      .then(() => { })
      .catch(() => { });

    if (poId && oldItemVariationId) {
      fetchCurrentItem({ po_id: poId, item_variation_ids: [oldItemVariationId], type })
        .then(currentRes => {
          const shared = parseSharedMaterials(currentRes);
          if (!shared.length) return;

          setSelectedItems(prev => {
            const existing = prev.map(x => String(x.variant_id));
            const newOnes = shared.filter(s => !existing.includes(String(s.variant_id)));
            return [...prev, ...newOnes];
          });

          setDetails(d => {
            const next = { ...d };
            shared.forEach(s => {
              const id = String(s.variant_id);
              if (!next[id]) {
                next[id] = {
                  unitOptions: [],
                  unitId: s.unit_id,
                  quota: String(s.quota_exchange ?? item?.total_quota ?? ''),
                  loss: '0',
                };
              }
            });
            return next;
          });

          shared.forEach(s => loadRowItem(s, String(s.variant_id)));
        })
        .catch(() => { });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      fetchSelectable({ term: searchTerm.trim(), type })
        .then(() => { })
        .catch(() => { });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, open]);

  const loadRowItem = (it, id) => {
    fetchRowItem({ item_id: it.variant_id, type })
      .then(res => {
        const root = res?.data ?? res;
        const units = Array.isArray(root?.units)
          ? root.units
          : Array.isArray(root)
            ? root
            : [];
        const mapped = units.map(u => ({
          unit_id: getUnitId(u) || u?.unitid || '',
          unit_name: getUnitName(u) || u?.unit || '',
        }));
        setDetails(d => {
          const existing = d[id] || {};
          const preselectUnit =
            existing.unitId &&
              mapped.some(u => String(u.unit_id) === String(existing.unitId))
              ? existing.unitId
              : mapped[0]
                ? String(mapped[0].unit_id)
                : '';
          return {
            ...d,
            [id]: {
              ...existing,
              unitOptions: mapped,
              unitId: preselectUnit,
            },
          };
        });
      })
      .catch(() => { });
  };

  const handleToggleSelect = it => {
    const id = String(it.variant_id);
    const isSelected = selectedItems.some(x => String(x.variant_id) === id);

    if (isSelected) {
      setSelectedItems(prev => prev.filter(x => String(x.variant_id) !== id));
      setDetails(d => {
        const next = { ...d };
        delete next[id];
        return next;
      });
      return;
    }

    setSelectedItems(prev => [...prev, it]);
    setDetails(d => ({
      ...d,
      [id]: {
        unitOptions: [],
        unitId: '',
        quota: String(item?.quota_primary ?? item?.total_quota ?? ''),
        loss: '0',
      },
    }));
    loadRowItem(it, id);
  };

  const updateDetail = (id, patch) => {
    setDetails(d => ({ ...d, [id]: { ...(d[id] || {}), ...patch } }));
  };

  const handleSubmit = async () => {
    // if (!selectedItems.length) {
    //   isShow('error', 'Vui lòng chọn ít nhất một nguyên vật liệu thay thế');
    //   return;
    // }

    const changes = selectedItems
      .filter(it => it.variation_id)
      .map(it => {
        const id = String(it.variant_id);
        const detail = details[id] || {};
        return {
          item_variation_option_value_id: it.variation_id,
          unit_id: +detail.unitId,
        };
      });

    const invalidUnit = changes.find(c => !c.unit_id);
    if (invalidUnit) {
      isShow('error', 'Vui lòng chọn đơn vị tính cho từng nguyên vật liệu');
      return;
    }

    try {
      const res = await submitChange({
        po_id: poId,
        source_item_variation_id: oldItemVariationId,
        materials: changes,
      });

      if (res?.isSuccess === 1 || res?.isSuccess === true || res?.status === 1 || res?.status === true) {
        isShow('success', res?.message || 'Đã thay thế nguyên vật liệu thành công');
        onSuccess?.();
        handleClose();
        return;
      }

      isShow('error', res?.message || 'Không thể thay thế nguyên vật liệu');
    } catch (error) {
      isShow('error', error?.message || 'Có lỗi xảy ra khi thay thế nguyên vật liệu');
    }
  };

  return (
    <PopupCustom
      title={
        <div className='flex flex-col gap-1'>
          <h2 className='text-lg font-bold capitalize'>Thay thế nguyên vật liệu</h2>
          {/* <p className='text-sm text-gray-500'>{getItemName(item)}</p> */}
        </div>
      }
      button={
        button ?? (
          <span className='inline-flex items-center justify-center'>
            <EditIcon className='size-4 text-[#667085] group-hover:text-[#0F4F9E]' />
          </span>
        )
      }
      onClickOpen={handleOpen}
      open={open}
      onClose={handleClose}
      classNameBtn={classNameBtn}
      className={className}
    >
      <div className='mt-3 flex flex-col gap-4 w-[560px] max-w-[90vw]'>
        {/* Thông tin NVL hiện tại */}
        <div className='rounded-lg border border-[#B7D6FF] bg-[#F7FAFF] p-3'>
          <p className='text-xs font-medium text-[#0F4F9E] mb-1'>
            Nguyên vật liệu hiện tại
          </p>
          {isLoadingCurrentItem ? (
            <Loading className='h-12' color='#0f4f9e' />
          ) : (
            <>
              <p className='text-sm font-semibold text-[#141522]'>
                {currentItemInfo?.item_name || item?.item_name || '-'}
              </p>
              {(currentItemInfo?.item_variation || item?.item_variation) && (
                <p className='text-xs text-[#667085]'>
                  {currentItemInfo?.item_variation || item?.item_variation}
                </p>
              )}
              {(currentItemInfo?.item_code || item?.item_code) && (
                <p className='text-xs text-[#3276FA]'>
                  {currentItemInfo?.item_code || item?.item_code}
                </p>
              )}
              {/* {(currentItemInfo?.unit_name || item?.unit_name_primary || item?.unit_name) && (
                <p className='text-xs text-[#667085]'>
                  ĐVT: {currentItemInfo?.unit_name || item?.unit_name_primary || item?.unit_name}
                </p>
              )} */}
              {productionOrderInfo?.po_code && (
                <p className='text-xs text-[#667085]'>
                  Lệnh sản xuất: <span className='font-medium text-[#0F4F9E]'>{productionOrderInfo.po_code}</span>
                </p>
              )}
              {/* {productionOrderInfo?.date_create && (
                <p className='text-xs text-[#667085]'>
                  Ngày tạo: {productionOrderInfo.date_create}
                </p>
              )} */}
            </>
          )}
        </div>

        {/* Danh sách NVL thay thế */}
        <div className='flex flex-col gap-2'>
          <div className='flex items-center justify-between'>
            <p className='text-sm font-medium text-[#141522]'>
              Chọn nguyên vật liệu thay thế
              {selectedItems.length > 0 && (
                <span className='ml-1 text-[#0375F3]'>({selectedItems.length})</span>
              )}
            </p>
            <input
              type='text'
              placeholder='Tìm kiếm theo tên, mã'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='w-[220px] rounded-lg border border-[#D0D5DD] px-3 py-1.5 text-xs outline-none focus:border-[#3276FA]'
            />
          </div>

          {isLoadingSelectable ? (
            <Loading className='h-32' color='#0f4f9e' />
          ) : errorSelectable ? (
            <NoData type='table' />
          ) : filteredSelectableItems?.length ? (
            <Customscrollbar className='max-h-[240px] rounded-lg border border-[#E4E7EC]'>
              <div className='flex flex-col divide-y divide-[#F3F4F6]'>
                {filteredSelectableItems.map((it, idx) => {
                  const id = String(it.variant_id);
                  const isActive = selectedItems.some(x => String(x.variant_id) === id);
                  return (
                    <label
                      key={`${it.variant_id}-${idx}`}
                      className={`flex cursor-pointer items-start gap-3 px-3 py-1 transition ${isActive ? 'bg-[#EBF5FF]' : 'hover:bg-[#F8FBFF]'}`}
                    >
                      <input
                        type='checkbox'
                        className='mt-0.5 accent-[#0375F3]'
                        checked={isActive}
                        onChange={() => handleToggleSelect(it)}
                      />
                      <span className='flex flex-col gap-0'>
                        <span className='text-sm font-semibold text-[#141522]'>{it.item_name}</span>
                        {it.item_variation && <span className='text-xs text-[#667085]'>{it.item_variation}</span>}
                        {it.item_code && <span className='text-xs text-[#3276FA]'>{it.item_code}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Customscrollbar>
          ) : (
            <NoData type='table' />
          )}
        </div>

        {/* Cấu hình đơn vị tính cho từng NVL đã chọn */}
        {selectedItems.length > 0 && (
          <div className='flex flex-col gap-2'>
            <p className='text-sm font-medium text-[#141522]'>
              Cấu hình cho nguyên vật liệu đã chọn
            </p>
            <div className='rounded-lg border border-[#E4E7EC] overflow-hidden'>
              <Customscrollbar className='max-h-[220px]'>
                <table className='w-full border-separate border-spacing-0'>
                  <thead>
                    <tr className='bg-[#F8FAFC]'>
                      <th className='sticky top-0 z-10 px-3 py-2 border-b border-[#E4E7EC] text-left text-xs font-semibold text-[#475467] w-[55%] bg-[#F8FAFC]'>
                        Nguyên vật liệu
                      </th>
                      <th className='sticky top-0 z-10 px-3 py-2 border-b border-[#E4E7EC] text-left text-xs font-semibold text-[#475467] bg-[#F8FAFC]'>
                        Đơn vị tính
                      </th>
                      <th className='sticky top-0 z-10 px-2 py-2 border-b border-[#E4E7EC] w-10 bg-[#F8FAFC]' />
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingRowItem ? (
                      <tr>
                        <td colSpan={3} className='p-2'>
                          <Loading className='h-10' color='#0f4f9e' />
                        </td>
                      </tr>
                    ) : (
                      selectedItems.map((it, idx) => {
                        const id = String(it.variant_id);
                        const detail = details[id] || { unitOptions: [], unitId: '', quota: '', loss: '0' };
                        const unitOptions = detail.unitOptions.map(u => ({
                          value: String(u.unit_id),
                          label: u.unit_name,
                        }));

                        return (
                          <tr key={id} className={idx % 2 === 1 ? 'bg-[#FAFBFC]' : 'bg-white'}>
                            <td className='px-3 py-1.5 border-b border-[#F3F4F6] align-middle'>
                              <p className='text-sm font-semibold text-[#141522]'>{it.item_name}</p>
                              {it.item_code && <p className='text-xs text-[#3276FA]'>{it.item_code}</p>}
                            </td>
                            <td className='relative z-0 px-3 py-1.5 border-b border-[#F3F4F6] align-middle'>
                              <CustomSelect
                                options={unitOptions}
                                value={unitOptions.find(o => o.value === String(detail.unitId)) || null}
                                onChange={opt => updateDetail(id, { unitId: opt?.value || '' })}
                                placeholder='Chọn đơn vị'
                                isDisabled={!unitOptions.length}
                                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                                className='h-10 w-full min-w-[160px] z-0'
                                styles={{
                                  menu: provided => ({
                                    ...provided,
                                    zIndex: 10000,
                                  }),
                                  menuPortal: base => ({ ...base, zIndex: 10000 }),
                                }}
                              />
                            </td>
                            <td className='px-1 py-1.5 border-b border-[#F3F4F6] text-center align-middle'>
                              <button
                                type='button'
                                onClick={() => handleToggleSelect(it)}
                                className='size-6 inline-flex items-center justify-center rounded text-[#EE1E1E] hover:bg-red-50 transition'
                                title='Bỏ chọn'
                              >
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='size-4'>
                                  <path d='M18 6L6 18M6 6l12 12' strokeLinecap='round' strokeLinejoin='round' />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </Customscrollbar>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className='flex items-center justify-end gap-3 mt-1'>
          <button
            type='button'
            onClick={handleClose}
            className='button text-[#344054] font-normal text-base py-2 px-4 rounded-[5.5px] border border-solid border-[#D0D5DD] hover:scale-105 transition-all ease-linear'
          >
            Hủy
          </button>
          <ButtonSubmit
            title='Đổi nguyên vật liệu'
            loading={isLoadingChange}
            dataLang={dataLang}
            onClick={handleSubmit}
            className='!bg-[#0375F3] hover:!bg-[#0f5cb8]'
          />
        </div>
      </div>
    </PopupCustom>
  );
};

export default PopupChangeMaterial;
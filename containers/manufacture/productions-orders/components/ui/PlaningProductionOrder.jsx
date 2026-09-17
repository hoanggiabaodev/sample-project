import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from '@/components/UI/common/Table';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Cardtable from '@/components/common/card/Cardtable';
import ProgressBar from '@/components/common/progress/ProgressBar';
import { StateContext } from '@/context/_state/productions-orders/StateContext';
import useSetingServer from '@/hooks/useConfigNumber';
import { useListBomProductPlan } from '@/managers/api/productions-order/useListBomProductPlan';
import { useSaveMaterialVariationStatus } from '@/managers/api/productions-order/useSaveMaterialVariationStatus';
import useToast from '@/hooks/useToast';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { searchWithoutDiacritics } from '@/utils/helpers/stringHelper';
import Image from 'next/image';
import React, { memo, useContext, useEffect, useMemo, useState, useRef } from 'react';
import ButtonAnimationNew from '@/components/common/button/ButtonAnimationNew';
import FilterDropdown from '@/components/common/dropdown/FilterDropdown';
import PopupPurchaseBeta from '@/containers/manufacture/materials-planning/components/popup/popupPurchaseBeta';
import { PrinterIcon, MagnifyingGlassIcon, CloseXIcon, CaretDownIcon } from '@/components/icons';
import { listDropdownStock } from '../main/constants/listData';
import PopupChangeMaterial from '../popup/PopupChangeMaterial';

const ToggleUnused = ({ checked, onChange }) => {
  return (
    <label className='relative inline-flex items-center cursor-pointer ml-1'>
      <input type='checkbox' className='sr-only peer' checked={checked} onChange={onChange} />
      <div className="w-11 h-6 bg-gray-200 rounded-full dark:bg-[#D1D5DB] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all  peer-checked:bg-blue-600"></div>
    </label>
  );
};

const TablePlaning = ({ Title, typeTable, dataLang, data, poId, onChangeMaterialSuccess }) => {
  const [limit, setLimit] = useState(5);
  const [unusedItems, setUnusedItems] = useState(() => new Set((data || []).filter(item => +item.is_disabled === 1).map(item => item.item_id)));
  const { onSubmit: onSubmitSaveMaterialVariationStatus } = useSaveMaterialVariationStatus();
  const showToast = useToast();
  useEffect(() => {
    setUnusedItems(new Set((data || []).filter(item => +item.is_disabled === 1).map(item => item.item_id)));
  }, [data]);
  const toggleUnused = item => {
    const id = item?.item_id;
    const variationId = item?.item_variation_id ?? item?.item_id;
    const nowChecked = unusedItems.has(id);
    setUnusedItems(prev => {
      const next = new Set(prev);
      nowChecked ? next.delete(id) : next.add(id);
      return next;
    });
    if (!variationId) return;
    onSubmitSaveMaterialVariationStatus({
      po_id: poId,
      item_variation_id: variationId,
      is_disabled: nowChecked ? 0 : 1,
    })
      .then(res => {
        if (res?.isSuccess === 1 || res?.isSuccess === true) {
          showToast('success', res?.message || 'Cập nhật trạng thái biến thể NVL thành công');
        } else {
          showToast('error', res?.message || 'Cập nhật trạng thái biến thể NVL thất bại');
        }
      })
      .catch(() => {
        showToast('error', 'Cập nhật trạng thái biến thể NVL thất bại');
      });
  };
  const dataSeting = useSetingServer();
  const dataFormat = data?.map(item => {
    return {
      ...item,
      total_quota: +item.total_quota < 0 ? 0 : +item.total_quota,
      quota_primary: +item.quota_primary < 0 ? 0 : +item.quota_primary,
      quantity_keep: +item.quantity_keep < 0 ? 0 : +item.quantity_keep,
      quantity_rest: +item.quantity_rest < 0 ? 0 : +item.quantity_rest,
      quantity_import: +item.quantity_import < 0 ? 0 : +item.quantity_import,
    };
  });

  const formatNumber = number => {
    return formatNumberConfig(+number, dataSeting);
  };

  return (
    <div className='flex flex-col gap-3 h-full'>
      <h3 className='font-medium text-xl leading-5 text-typo-blue-1 capitalize'> {Title}</h3>

      {/* table */}
      <div className='flex-1 min-h-0'>
        <Customscrollbar className={`min-h-0 h-full w-full overflow-x-auto bg-white`}>
          <div>
            <HeaderTable gridCols={typeTable === 'products' ? 14.5 : 18} display={'grid'} className='p-0 pb-1'>
              <ColumnTable colSpan={1} textAlign={'center'} className={`normal-case leading-2 text-typo-gray-1 !responsive-text-sm px-0`}>
                STT
              </ColumnTable>
              <ColumnTable colSpan={typeTable === 'products' ? 4 : 4.5} textAlign={'left'} className={`border-none normal-case leading-2 text-typo-gray-1 3xl:px-3 px-1 !responsive-text-sm`}>
                {typeTable === 'products' ? dataLang?.materials_planning_semi : dataLang?.import_materials}
              </ColumnTable>
              {typeTable === 'products' && (
                <ColumnTable colSpan={2} textAlign={'center'} className={`border-none px-0 normal-case leading-2 text-typo-gray-1 !responsive-text-sm`}>
                  {dataLang?.category_unit || 'Đơn vị tính'}
                </ColumnTable>
              )}
              <ColumnTable colSpan={1.5} textAlign={'center'} className={`px-0 border-none normal-case leading-2 text-typo-gray-1 !responsive-text-sm`}>
                {/* {dataLang?.materials_planning_use || "Sử dụng"} */}
                SL
              </ColumnTable>
              {typeTable === 'materials' && (
                <>
                  <ColumnTable colSpan={2} textAlign={'center'} className={`border-none normal-case leading-2 text-typo-gray-1 !responsive-text-sm flex flex-col`}>
                    <span>Quy đổi </span>
                    <span className='responsive-text-xxs'> (BOM)</span>
                  </ColumnTable>
                  <ColumnTable colSpan={2} textAlign={'center'} className={`px-0 border-none normal-case leading-2 text-typo-gray-1 !responsive-text-sm relative`}>
                    <span>Quy đổi </span>
                    <span className='normal-case whitespace-nowrap flex items-center justify-center gap-1 responsive-text-xxs text-blue-600 font-medium ai-shine-badge'>
                      <Image src='/icon/SparkleYellow.png' alt='logo' width={10} height={10} />
                      <span className='ai-shine-text'>Gợi ý AI</span>
                    </span>
                  </ColumnTable>
                </>
              )}
              <ColumnTable colSpan={2} textAlign={'center'} className={`border-none normal-case leading-2 text-typo-gray-1 !responsive-text-sm`}>
                {dataLang?.materials_planning_held || ' Đã giữ'}
                {typeTable === 'materials' ? '/Đã mua' : ''}
              </ColumnTable>
              <ColumnTable colSpan={1} textAlign={'center'} className={`border-none normal-case leading-2 text-typo-gray-1 px-0 !responsive-text-sm`}>
                {dataLang?.materials_planning_lack || ' Thiếu'}
              </ColumnTable>
              <ColumnTable colSpan={typeTable === 'products' ? 3 : 2} textAlign={'center'} className={`border-none normal-case leading-2 text-typo-gray-1 !responsive-text-sm`}>
                Tiến độ
              </ColumnTable>
              {typeTable === 'materials' && (
                <ColumnTable colSpan={2} textAlign={'center'} className={`border-none normal-case leading-2 text-typo-gray-1 !responsive-text-sm`}>
                  Không sử dụng
                </ColumnTable>
              )}
            </HeaderTable>
            {dataFormat && dataFormat?.length > 0 ? (
              <>
                {dataFormat?.slice(0, limit).map((item, index) => (
                  <div className='divide-y divide-slate-200 h-[100%] ' key={item.item_id}>
                    {
                      <RowTable gridCols={typeTable === 'products' ? 14.5 : 18} className='!px-0 !py-2' >
                        {/* stt */}
                        <RowItemTable colSpan={1} textAlign={'center'} className='font-semibold xlg:text-sm leading-6 text-typo-black-1 !responsive-text-sm'>
                          {index + 1}
                        </RowItemTable>
                        <RowItemTable colSpan={typeTable === 'products' ? 4 : 4.5} textAlign={'start'}>
                          <div className='flex items-start gap-1'>
                            <div className='flex-1 min-w-0'>
                              {/* card */}
                              <Cardtable
                                name={item.item_name}
                                code={item.item_code}
                                typeProduct={item.type_products}
                                imageURL={item.images}
                                variation={item.item_variation}
                                typeTable={typeTable}
                                dataLang={dataLang}
                              />
                              {typeTable === 'materials' && Array.isArray(item.shared_materials) && item.shared_materials.length > 0 && (
                                <div className='mt-1'>
                                  <PopupChangeMaterial
                                    dataLang={dataLang}
                                    poId={poId}
                                    item={item}
                                    onSuccess={onChangeMaterialSuccess}
                                    classNameBtn='inline-flex items-center rounded-full bg-[#EBF5FF] border border-[#B7D6FF] px-2 py-0.5 text-[10px] font-semibold text-[#0F4F9E] leading-none whitespace-nowrap hover:bg-[#DBEAFE] transition'
                                    button={
                                      <span title={`${item.shared_materials.length} nguyên vật liệu thay thế`}>
                                        {item.shared_materials.length} NVL thay thế
                                      </span>
                                    }
                                  />
                                </div>
                              )}
                            </div>
                            {typeTable === 'materials' && (
                              <PopupChangeMaterial
                                dataLang={dataLang}
                                poId={poId}
                                item={item}
                                onSuccess={onChangeMaterialSuccess}
                                classNameBtn='shrink-0 size-7 flex items-center justify-center rounded-md text-[#667085] hover:bg-[#EBF5FF] hover:text-[#0F4F9E] transition'
                              />
                            )}
                          </div>
                        </RowItemTable>
                        {typeTable === 'products' && (
                          <RowItemTable colSpan={2} textAlign={'center'} className='px-0 font-semibold leading-2 text-typo-black-1 !responsive-text-sm'>
                            {/* Đơn vị tính */}
                            {item.unit_name}
                          </RowItemTable>
                        )}

                        <RowItemTable colSpan={1.5} textAlign={'center'} className='font-semibold leading-2 text-typo-black-1 !responsive-text-sm'>
                          {/* sử dụng  */}
                          {typeTable === 'materials' ? (
                            <p className='!responsive-text-sm'>
                              {item.total_quota <= 0 ? (
                                ' - '
                              ) : (
                                <span className='!responsive-text-sm'>
                                  {formatNumber(item.total_quota)}/ <br /> <span className='font-normal std:text-[11px] xl:text-[9px] text-typo-black-1'> {item.unit_name}</span>
                                </span>
                              )}
                            </p>
                          ) : (
                            <p className='!responsive-text-sm'>{item.total_quota <= 0 ? ' - ' : formatNumber(item.total_quota)}</p>
                          )}
                        </RowItemTable>
                        {typeTable === 'materials' && (
                          <>
                            <RowItemTable colSpan={2} textAlign={'center'} className='font-semibold  leading-2 text-typo-black-1 !responsive-text-sm'>
                              {/* quy đổi  */}
                              {item.quota_primary <= 0 ? (
                                ' - '
                              ) : (
                                <span className='!responsive-text-sm'>
                                  {formatNumber(item.quota_primary)}/ <br /> <span className='font-normal std:text-[11px] xl:text-[9px] text-typo-black-1'> {item.unit_name_primary}</span>
                                </span>
                              )}
                            </RowItemTable>
                            <RowItemTable colSpan={2} textAlign={'center'} className='font-semibold  leading-2 text-typo-black-1 !responsive-text-sm'>
                              {/* quy đổi AI */}
                              {item.quota_primary <= 0 ? (
                                ' - '
                              ) : (
                                <span className='!responsive-text-sm'>
                                  {formatNumber(item.quota_primary_ai)}/ <br /> <span className='font-normal std:text-[11px] xl:text-[9px] text-typo-black-1'> {item.unit_name_primary}</span>
                                </span>
                              )}
                            </RowItemTable>
                          </>
                        )}
                        <RowItemTable colSpan={2} textAlign={'center'} textSize={`"!text-sm"`} className='font-semibold  leading-2 text-typo-black-1 !responsive-text-sm'>
                          {/* Đã giữ */}
                          {typeTable === 'materials' ? (
                            <p className='!responsive-text-sm'>
                              {item.quantity_keep <= 0 ? (
                                ' - '
                              ) : (
                                <span className='!responsive-text-sm'>
                                  {formatNumber(item.quantity_keep)}/ <br /> <span className='font-normal std:text-[11px] xl:text-[9px] text-typo-black-1'> {item.unit_name_primary}</span>
                                </span>
                              )}
                            </p>
                          ) : (
                            <p className='!responsive-text-sm'>{item.quantity_keep <= 0 ? ' - ' : formatNumber(item.quantity_keep)}</p>
                          )}
                        </RowItemTable>
                        <RowItemTable colSpan={1} textAlign={'center'} className='font-semibold  leading-2 text-typo-black-1 !responsive-text-sm'>
                          {/* Thiếu */}
                          {typeTable === 'materials' ? (
                            <p className='!responsive-text-sm'>
                              {item.quantity_rest <= 0 ? (
                                ' - '
                              ) : (
                                <span className='!responsive-text-sm'>
                                  {formatNumber(item.quantity_rest)}/ <br /> <span className='font-normal std:text-[11px] xl:text-[9px] text-typo-black-1'> {item.unit_name_primary}</span>
                                </span>
                              )}
                            </p>
                          ) : (
                            <p className='!responsive-text-sm'>{item.quantity_rest <= 0 ? ' - ' : formatNumber(item.quantity_rest)}</p>
                          )}
                        </RowItemTable>
                        <RowItemTable
                          colSpan={typeTable === 'products' ? 3 : 2}
                          textAlign={'start'}
                          // textSize={`"!text-sm"`}
                          className={'font-semibold std:text-[11px] xl:text-[9px]'}
                        >
                          <ProgressBar current={formatNumber(item.quantity_import)} total={formatNumber(item.quantity_rest_process)} name={item.unit_name_primary} typeProgress='tablePlaning' />
                        </RowItemTable>
                        {typeTable === 'materials' && (
                          <RowItemTable colSpan={2} textAlign={'center'} className='font-semibold leading-2 !responsive-text-sm'>
                            <ToggleUnused checked={unusedItems.has(item.item_id)} onChange={() => toggleUnused(item)} />
                          </RowItemTable>
                        )}
                      </RowTable>
                    }
                  </div>
                ))}
              </>
            ) : (
              <>
                <NoData className='mt-0 col-span-16' type='table' />
              </>
            )}
          </div>
          <div className='w-full'>
            {data?.length > 0 && (
              <div className='flex items-center w-full justify-center h-fit'>
                <div />
                {limit < data.length && (
                  <div className=' flex justify-center py-2'>
                    <button onClick={() => setLimit(data.length)} className='text-[#667085] 3xl:text-base xl:text-sm text-xs hover:underline font-semibold'>
                      Xem thêm ({data.length - limit}) {typeTable === 'products' ? `${dataLang?.materials_planning_semi}` : `${dataLang?.import_materials}`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </Customscrollbar>
      </div>
    </div>
  );
};

const PlaningProductionOrder = memo(
  ({
    dataLang,
    searchMaterials = '',
    // Props cho toolbar
    setSearchMaterials,
    handleStockDropdown,
    queryValue,
    fetchDataTable,
    canPurchase,
    isStateProvider: isStateProviderProp,
    dataProductionOrderDetail,
    handPrintPlanManufacture,
    loadingButton,
    arrButton,
    groupButtonRef,
  }) => {
    const { isStateProvider, queryStateProvider } = useContext(StateContext);
    //truyền id của kế hoạch sản xuất
    const { data: dataListBom, isLoading: isLoadingDataListBom, refetch: refetchDataListBom } = useListBomProductPlan({
      id: isStateProvider?.productionsOrders?.dataProductionOrderDetail?.pp_id,
    });

    const poId = isStateProvider?.productionsOrders?.idDetailProductionOrder;

    const triggerStock = (
      <div className='3xl:h-10 h-9 xl:px-4 px-2 flex items-center gap-2 border border-[#D0D5DD] hover:border-[#3276FA] bg-white hover:bg-[#EBF5FF] cursor-pointer hover:shadow-hover-button rounded-lg custom-transition'>
        <span className='responsive-text-base font-medium text-[#3A3E4C]'>Tác vụ giữ kho</span>
        <CaretDownIcon className='text-[#9295A4] size-4' />
      </div>
    );

    const filteredMaterials = useMemo(() => {
      if (!searchMaterials.trim()) return dataListBom?.data?.materialsBom;

      return (dataListBom?.data?.materialsBom || []).filter(item => {
        const itemName = item?.item_name || '';
        const itemCode = item?.item_code || '';
        return searchWithoutDiacritics(itemName, searchMaterials) || searchWithoutDiacritics(itemCode, searchMaterials);
      });
    }, [dataListBom?.data?.materialsBom, searchMaterials]);

    const filteredProducts = useMemo(() => {
      if (!searchMaterials.trim()) return dataListBom?.data?.productsBom;

      return (dataListBom?.data?.productsBom || []).filter(item => {
        const itemName = item?.item_name || '';
        const itemCode = item?.item_code || '';
        return searchWithoutDiacritics(itemName, searchMaterials) || searchWithoutDiacritics(itemCode, searchMaterials);
      });
    }, [dataListBom?.data?.productsBom, searchMaterials]);

    const sortZeroLast = list => {
      return (list || []).slice().sort((a, b) => {
        const aZero = (+a?.total_quota || 0) === 0 ? 1 : 0;
        const bZero = (+b?.total_quota || 0) === 0 ? 1 : 0;
        return aZero - bZero;
      });
    };

    const materialsSorted = useMemo(() => sortZeroLast(filteredMaterials), [filteredMaterials]);
    const productsSorted = useMemo(() => sortZeroLast(filteredProducts), [filteredProducts]);

    return (
      <div className='flex flex-col gap-4 h-full flex-1 min-h-0 overflow-hidden'>
        {/* Toolbar */}
        <div ref={groupButtonRef} className='flex items-center justify-between gap-10 p-0.5'>
          {/* Search Input */}
          <div className='flex gap-x-2 items-center w-1/3 rounded-lg border border-[#D0D5DD] px-4 py-2 focus-within:border-transparent focus-within:ring-2 focus-within:ring-blue-500'>
            <input
              type='text'
              placeholder='Tìm kiếm theo tên và mã nguyên vật liệu'
              className='flex-1 border-none outline-none text-[#3A3E4C] placeholder-gray-200'
              value={searchMaterials}
              onChange={e => setSearchMaterials(e.target.value)}
            />
            {searchMaterials && (
              <button type='button' className='rounded-full bg-gray-100 hover:bg-gray-200 text-[#3A3E4C] p-1 transition' aria-label='Xóa tìm kiếm' onClick={() => setSearchMaterials('')}>
                <CloseXIcon className='size-3' />
              </button>
            )}
            <button type='button' className='rounded-lg bg-[#1760B9] p-1'>
              <MagnifyingGlassIcon className='size-4 text-white' />
            </button>
          </div>

          {/* Action Buttons */}
          <div className='flex items-center gap-2'>
            <FilterDropdown
              trigger={triggerStock}
              style={{
                boxShadow: '0px 5px 35px 0px #00000012',
              }}
              className='flex flex-col !p-0 border-[#D8DAE5] rounded-lg shrink-0 w-fit'
              classNameContainer='!w-fit'
              dropdownId='dropdownStock'
              placement='bottom-left'
            >
              {listDropdownStock?.map((tab, index) => {
                const isFirst = index === 0;
                const isLast = index === listDropdownStock.length - 1;
                const borderClass = isLast ? 'border-transparent rounded-b-lg border-t-transparent' : isFirst ? 'rounded-t-lg border-t-transparent' : 'border-t-transparent';

                return (
                  <div
                    key={tab.id}
                    className={`group hover:bg-[#F3F4F6] border-b border-[#F7F8F9] border-t flex items-center gap-3 cursor-pointer px-4 py-3 custom-transition whitespace-nowrap ${borderClass} select-none`}
                    onClick={() => handleStockDropdown(tab.type)}
                  >
                    {tab.icon}
                    <span className='responsive-text-base text-[#101828] group-hover:text-[#0375F3]'>{tab.label}</span>
                  </div>
                );
              })}
            </FilterDropdown>

            <div className='flex items-center justify-end gap-2'>
              {arrButton?.map(e => (
                <React.Fragment key={e.id}>
                  {e.id == 2 && (
                    <PopupPurchaseBeta
                      id={e.id}
                      queryValue={queryValue}
                      fetchDataTable={fetchDataTable}
                      dataLang={dataLang}
                      title={e.name}
                      hasPermission={canPurchase}
                      dataTable={{
                        listDataRight: {
                          idCommand: isStateProviderProp?.productionsOrders?.dataProductionOrderDetail?.pp_id,
                          title: isStateProviderProp?.productionsOrders?.dataProductionOrderDetail?.title,
                          dataBom: {
                            materialsBom: dataProductionOrderDetail?.listBom?.materialsBom || [],
                            productsBom: dataProductionOrderDetail?.listBom?.productsBom || [],
                          },
                        },
                      }}
                      icon={e.icon}
                    />
                  )}
                </React.Fragment>
              ))}
              <ButtonAnimationNew
                icon={
                  <div className='size-4'>
                    <PrinterIcon className='size-full' />
                  </div>
                }
                title='In kế hoạch BTP & NVL'
                className='3xl:h-10 h-9 xl:px-4 px-2 flex items-center gap-2 xl:text-sm text-xs font-medium text-[#11315B] border border-[#D0D5DD] hover:bg-[#F7F8F9] hover:shadow-hover-button rounded-lg'
                onClick={() => {
                  handPrintPlanManufacture(isStateProviderProp?.productionsOrders?.dataProductionOrderDetail?.pp_id);
                }}
                isLoading={loadingButton}
                disabled={loadingButton}
              />
            </div>
          </div>
        </div>

        {/* Nội dung bảng */}
        <div className='flex flex-row w-full flex-1 min-h-0 items-start justify-between'>
          {/* bảng nguyên liêu */}
          <div className=' w-[52%] h-full flex-1 min-h-0 border-r border-border-gray-1 pr-1'>
            {isLoadingDataListBom ? <Loading className='h-80' color='#0f4f9e' /> : <TablePlaning Title='kế hoạch nguyên vật liệu' dataLang={dataLang} data={materialsSorted} typeTable='materials' poId={poId} onChangeMaterialSuccess={refetchDataListBom} />}
          </div>

          {/* bảng bán thành phẩm  */}
          <div className='w-[48%] h-full flex-1 min-h-0 pl-2'>
            {isLoadingDataListBom ? <Loading className='h-80' color='#0f4f9e' /> : <TablePlaning Title='kế hoạch bán thành phẩm' dataLang={dataLang} data={productsSorted} typeTable='products' />}
          </div>
        </div>
      </div>
    );
  }
);

PlaningProductionOrder.displayName = 'PlaningProductionOrder';

export default PlaningProductionOrder;

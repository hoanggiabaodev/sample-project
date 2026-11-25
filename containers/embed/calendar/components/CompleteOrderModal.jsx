import { WarningIcon } from '@/components/icons';
import { IMAGES } from '@/constants/images';
import { useHandingFinishedStages } from '@/containers/manufacture/productions-orders/hooks/useHandingFinishedStages';
import { useListFinishedStages } from '@/containers/manufacture/productions-orders/hooks/useListFinishedStages';
import { useLoadOutOfStock } from '@/containers/manufacture/productions-orders/hooks/useLoadOutOfStock';
import useToast from '@/hooks/useToast';
import { AnimatePresence, motion } from 'framer-motion';
import debounce from 'lodash/debounce';
import moment from 'moment';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiCheck, FiChevronDown, FiX } from 'react-icons/fi';
import { HiOutlineBuildingOffice2 } from 'react-icons/hi2';

export const CompleteOrderModal = ({
  isOpen,
  onClose,
  onConfirm,
  activeTask,
  scanData,
  activeStagesData,
  isLoadingActiveStages = false,
  timesheetId = null,
  endTimer = 0,
}) => {
  const showToast = useToast();
  const { onSubmit, isLoading: isSubmitting } = useHandingFinishedStages();
  const { onGetData: onGetDataLoadOutOfStock } = useLoadOutOfStock();

  const poId = scanData?.po_id ?? activeStagesData?.po_id ?? activeTask?.po_id;
  const stageId = scanData?.stage_id ?? activeTask?.stage_id;
  const isProduct =
    scanData?.is_product !== undefined
      ? Number(scanData.is_product)
      : Number(activeTask?.is_semi_product) === 1
        ? 0
        : 1;

  const { data: dataWarehouses, isLoading: isLoadingWarehouses } = useListFinishedStages({
    id: poId,
    open: isOpen && !!poId,
  });

  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [showWarehouseDropdown, setShowWarehouseDropdown] = useState(false);
  const [products, setProducts] = useState([]);
  const [dataTableBom, setDataTableBom] = useState(null);
  const [isLoadingBom, setIsLoadingBom] = useState(false);
  const [errorNVLData, setErrorNVLData] = useState({ items: [] });
  const [errorNVLDataBefore, setErrorNVLDataBefore] = useState({ items: [] });

  const hasLoadedWarehouseRef = useRef(false);
  const hasLoadedBomRef = useRef(false);

  const warehouseOptions = useMemo(() => {
    if (Array.isArray(dataWarehouses?.warehouses)) {
      return dataWarehouses.warehouses.map(warehouse => ({
        ...warehouse,
        id: warehouse.id ?? warehouse.value,
        value: warehouse.id ?? warehouse.value,
        label: warehouse.name ?? warehouse.label,
      }));
    }
    return [];
  }, [dataWarehouses?.warehouses]);

  // Khởi tạo danh sách sản phẩm trực tiếp từ activeStagesData.items (đủ field cho loadOutOfStock & handlingFinishedStages)
  useEffect(() => {
    if (!isOpen) {
      hasLoadedWarehouseRef.current = false;
      hasLoadedBomRef.current = false;
      setSelectedWarehouse(null);
      setShowWarehouseDropdown(false);
      setProducts([]);
      setDataTableBom(null);
      setIsLoadingBom(false);
      setErrorNVLData({ items: [] });
      setErrorNVLDataBefore({ items: [] });
      return;
    }

    if (isLoadingActiveStages) return;

    const stageItems = Array.isArray(activeStagesData?.items) ? activeStagesData.items : [];
    if (stageItems.length > 0) {
      setProducts(
        stageItems.map(item => {
          const qtySuccess = Number(item.quantity_success ?? item.quantity_enter ?? 0);
          const qtyError = Number(item.quantity_error ?? item.error ?? 0);
          return {
            ...item,
            quantityEnterClient: qtySuccess,
            quantityError: qtyError,
          };
        })
      );
    } else {
      setProducts([]);
    }
  }, [isOpen, isLoadingActiveStages, activeStagesData?.items]);

  // Tự động chọn kho mặc định từ activeStagesData.warehouse_id_default hoặc dataWarehouses.warehouse_import_id
  useEffect(() => {
    if (isOpen && warehouseOptions.length > 0 && !isLoadingWarehouses && !hasLoadedWarehouseRef.current) {
      const defaultId = activeStagesData?.warehouse_id_default || dataWarehouses?.warehouse_import_id;
      const found =
        warehouseOptions.find(w => String(w.id) === String(defaultId)) || warehouseOptions[0];
      if (found) {
        setSelectedWarehouse(found);
      }
      hasLoadedWarehouseRef.current = true;
    }
  }, [isOpen, warehouseOptions, isLoadingWarehouses, activeStagesData?.warehouse_id_default, dataWarehouses?.warehouse_import_id]);

  // Gọi API loadOutOfStock lấy BOM giống PopupCompleteOrder
  const onGetBom = useCallback(
    async items => {
      if (!poId || !stageId || !items?.length) return;
      try {
        setIsLoadingBom(true);
        const object = {
          isProduct: isProduct ? 1 : 0,
          activeStep: {
            type: isProduct ? 'TP' : 'BTP',
            item: { stage_id: stageId },
          },
          poId,
          arrayMoveBom: [],
        };

        const r = await onGetDataLoadOutOfStock({ object, items });
        if (!r?.data?.boms) return;

        const boms = r.data.boms.map(e => ({
          ...e,
          warehouseId: e.list_warehouse_bom,
        }));

        setDataTableBom({
          ...r,
          data: {
            ...r.data,
            boms,
            bomsClientHistory: boms,
            bomItemsPod: r.data.bomItemsPod || [],
          },
        });
      } catch (error) {
        console.error('Error in onGetBom:', error);
      } finally {
        setIsLoadingBom(false);
      }
    },
    [poId, stageId, isProduct, onGetDataLoadOutOfStock]
  );

  const onGetBomRef = useRef(onGetBom);
  useEffect(() => {
    onGetBomRef.current = onGetBom;
  }, [onGetBom]);

  const debouncedOnGetBom = useMemo(
    () => debounce(items => onGetBomRef.current?.(items), 300),
    []
  );

  useEffect(() => {
    return () => debouncedOnGetBom.cancel();
  }, [debouncedOnGetBom]);

  // Tự động load BOM khi mở modal và activeStagesData.items đã sẵn sàng
  useEffect(() => {
    if (isOpen && !isLoadingActiveStages && products.length > 0 && !hasLoadedBomRef.current) {
      hasLoadedBomRef.current = true;
      onGetBom(products);
    }
  }, [isOpen, isLoadingActiveStages, products, onGetBom]);

  const updateProductField = (index, field, value) => {
    setProducts(prev => {
      const next = prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p));
      debouncedOnGetBom(next);
      return next;
    });
  };

  const handleConfirm = async () => {
    if (isLoadingBom || isSubmitting) {
      showToast('error', 'Vui lòng đợi xử lý dữ liệu hoàn tất');
      return;
    }

    if (!selectedWarehouse) {
      showToast('error', 'Vui lòng chọn kho');
      return;
    }

    if (products.length === 0) {
      showToast('error', 'Không có sản phẩm để hoàn thành');
      return;
    }

    const formattedItems = products.map(product => ({
      ...product,
      quantityEnterClient: Number(product.quantityEnterClient || 0),
      quantityError: Number(product.quantityError || 0),
      error_tags: [],
      error_images: [],
    }));

    const payload = {
      poId,
      poi_id_request: Number(scanData?.poi_id ?? activeTask?.poi_id ?? 0),
      history_id: scanData?.history_id ?? null,
      objectData: {
        objectWareHouse: selectedWarehouse,
        dataTableProducts: {
          data: {
            items: formattedItems,
          },
        },
        dataTableBom: dataTableBom || {
          data: {
            boms: [],
            bomItemsPod: [],
          },
        },
        is_production_input: 1,
        timesheet_id: activeStagesData?.active_timer?.id ?? timesheetId ?? null,
        start_date: activeTask?.start_date
          ? moment(activeTask.start_date).format('DD/MM/YYYY')
          : moment().format('DD/MM/YYYY'),
        end_date: activeTask?.end_date
          ? moment(activeTask.end_date).format('DD/MM/YYYY')
          : moment().format('DD/MM/YYYY'),
        is_product: isProduct,
        end_timer: endTimer ?? 0,
      },
    };

    setErrorNVLData({ items: [] });
    setErrorNVLDataBefore({ items: [] });

    const result = await onSubmit(payload);
    if (result?.isSuccess === 1) {
      onConfirm?.(result);
    } else if (result?.data?.errors || result?.data?.errors_before) {
      setErrorNVLData({
        items: [...(result?.data?.errors || [])],
      });
      setErrorNVLDataBefore({
        items: [...(result?.data?.errors_before || [])],
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className='absolute inset-0 z-40 flex flex-col justify-end bg-black/40'>
          {/* Vùng bấm ra ngoài để đóng */}
          <div
            className='flex-1 w-full cursor-pointer'
            onClick={() => {
              onClose();
              setShowWarehouseDropdown(false);
            }}
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className='w-full h-[88%] bg-[#F8FAFC] rounded-t-[32px] shadow-2xl flex flex-col justify-between relative z-10 overflow-hidden'
          >
            {/* Phần thân trên của Popup */}
            <div className='flex-1 flex flex-col min-h-0 overflow-y-auto'>
              {/* Header của Popup: Thanh kéo indicator, Kho nhập & Nút đóng */}
              <div className='w-full px-5 pt-3 pb-3 flex items-center justify-between relative shrink-0'>
                <div className='absolute top-2 left-1/2 -translate-x-1/2 w-11 h-1 bg-gray-300 rounded-full' />

                <div className='flex items-center gap-2 mt-2'>
                  <span className='text-[14px] font-medium text-[#64748B]'>Kho nhập:</span>
                  <div className='relative'>
                    <button
                      type='button'
                      onClick={() => setShowWarehouseDropdown(prev => !prev)}
                      className='bg-white border border-gray-200 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-2xs hover:border-gray-300 transition-all cursor-pointer max-w-[210px]'
                    >
                      <HiOutlineBuildingOffice2 className='size-4 text-[#475569] shrink-0' strokeWidth={1.8} />
                      <span className='text-[13px] font-semibold text-[#1E293B] truncate'>
                        {isLoadingWarehouses
                          ? 'Đang tải...'
                          : selectedWarehouse?.label || 'Chọn kho hàng'}
                      </span>
                      <FiChevronDown className='size-3.5 text-[#64748B] shrink-0' strokeWidth={2} />
                    </button>

                    {showWarehouseDropdown && (
                      <div className='absolute top-full left-0 mt-1 w-56 max-h-56 overflow-y-auto bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30'>
                        {warehouseOptions.length > 0 ? (
                          warehouseOptions.map(wh => (
                            <button
                              key={wh.id}
                              type='button'
                              onClick={() => {
                                setSelectedWarehouse(wh);
                                setShowWarehouseDropdown(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-[13px] font-medium transition-colors hover:bg-gray-50 flex items-center justify-between cursor-pointer ${String(selectedWarehouse?.id) === String(wh.id)
                                  ? 'text-[#0284C7] font-semibold'
                                  : 'text-[#374151]'
                                }`}
                            >
                              <span className='truncate'>{wh.label}</span>
                              {String(selectedWarehouse?.id) === String(wh.id) && (
                                <span className='text-xs shrink-0'>✓</span>
                              )}
                            </button>
                          ))
                        ) : (
                          <div className='px-3 py-2 text-[12px] text-[#94A3B8]'>Không có kho hàng</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type='button'
                  onClick={() => {
                    onClose();
                    setShowWarehouseDropdown(false);
                  }}
                  className='text-gray-500 hover:text-gray-800 p-1.5 transition-colors cursor-pointer mt-2'
                  title='Đóng'
                >
                  <FiX className='size-5' strokeWidth={2.2} />
                </button>
              </div>

              {/* Danh sách cảnh báo thiếu NVL / bước trước chưa hoàn thành (giống ImportOutput) */}
              {(errorNVLData.items.length > 0 || errorNVLDataBefore.items.length > 0) && (
                <div className='flex flex-col gap-2 px-4 pt-1 pb-2 shrink-0'>
                  {errorNVLData.items.length > 0 && (
                    <div className='py-2.5 px-3 flex flex-col gap-2 bg-[#FFEEF0] border border-[#991B1B] rounded-xl'>
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex items-start gap-1.5 min-w-0'>
                          <WarningIcon className='size-5 shrink-0 mt-0.5' />
                          <h3 className='text-[13px] font-normal text-[#1F2937] leading-snug'>
                            <span className='font-semibold text-[#EE1E1E]'>{errorNVLData.items.length}</span> nguyên vật liệu dưới đây chưa được xuất kho, vui lòng xuất trước khi hoàn thành!
                          </h3>
                        </div>
                        <button
                          type='button'
                          onClick={() => setErrorNVLData({ items: [] })}
                          className='text-[#6B7280] hover:text-[#111827] shrink-0 cursor-pointer'
                        >
                          <FiX className='size-4' strokeWidth={2.2} />
                        </button>
                      </div>
                      <div className='flex flex-col gap-1.5'>
                        {errorNVLData.items.map((item, index) => (
                          <div key={index} className='px-2 py-1 flex items-center justify-between gap-2'>
                            <div className='flex items-center gap-2 min-w-0'>
                              <img
                                src={item.images || '/icon/default/default.png'}
                                alt={item.item_name}
                                className='size-9 object-cover rounded shrink-0 bg-white'
                              />
                              <div className='flex flex-col min-w-0'>
                                <h4 className='text-[13px] font-semibold text-[#111827] truncate'>
                                  {item.item_name}
                                </h4>
                                <p className='text-[11.5px] font-normal text-[#6B7280] truncate'>
                                  {item.product_variation}
                                </p>
                              </div>
                            </div>
                            <p className='text-[13px] font-normal text-[#1F2937] shrink-0 whitespace-nowrap'>
                              <span className='text-[16px] font-semibold text-[#EE1E1E]'>{item.quantity_missing}</span>/{item.unit_name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {errorNVLDataBefore.items.length > 0 && (
                    <div className='py-2.5 px-3 flex flex-col gap-2 bg-[#FFEEF0] border border-[#991B1B] rounded-xl'>
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex items-start gap-1.5 min-w-0'>
                          <WarningIcon className='size-5 shrink-0 mt-0.5' />
                          <h3 className='text-[13px] font-normal text-[#1F2937] leading-snug'>
                            <span className='font-semibold text-[#EE1E1E]'>{errorNVLDataBefore.items.length}</span> nguyên liệu dưới đây chưa được hoàn thành ở bước trước, vui lòng hoàn thành trước khi đến bước này!
                          </h3>
                        </div>
                        <button
                          type='button'
                          onClick={() => setErrorNVLDataBefore({ items: [] })}
                          className='text-[#6B7280] hover:text-[#111827] shrink-0 cursor-pointer'
                        >
                          <FiX className='size-4' strokeWidth={2.2} />
                        </button>
                      </div>
                      <div className='flex flex-col gap-1.5'>
                        {errorNVLDataBefore.items.map((item, index) => (
                          <div key={index} className='px-2 py-1 flex items-center justify-between gap-2'>
                            <div className='flex items-center gap-2 min-w-0'>
                              <img
                                src={item.images || '/icon/default/default.png'}
                                alt={item.item_name}
                                className='size-9 object-cover rounded shrink-0 bg-white'
                              />
                              <div className='flex flex-col min-w-0'>
                                <h4 className='text-[13px] font-semibold text-[#111827] truncate'>
                                  {item.item_name}
                                  {item.stage_name && (
                                    <span className='font-medium text-[#6B7280]'> - ({item.stage_name})</span>
                                  )}
                                </h4>
                                <p className='text-[11.5px] font-normal text-[#6B7280] truncate'>
                                  {item.product_variation}
                                </p>
                                {item.reference_no_detail && (
                                  <p className='text-[11.5px] font-normal text-[#1877F2] truncate'>
                                    {item.reference_no_detail}
                                  </p>
                                )}
                              </div>
                            </div>
                            <p className='text-[13px] font-normal text-[#1F2937] shrink-0 whitespace-nowrap'>
                              <span className='text-[16px] font-semibold text-[#EE1E1E]'>{item.quantity_missing}</span>/{item.unit_name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Danh sách sản phẩm cần nhập sản lượng */}
              <div className='flex flex-col gap-3 px-4 py-2'>
                {isLoadingActiveStages ? (
                  <div className='rounded-2xl bg-white border border-gray-100/90 p-8 shadow-sm flex flex-col items-center justify-center gap-2.5'>
                    <div className='size-6 border-2 border-[#3BACEE] border-t-transparent rounded-full animate-spin' />
                    <span className='text-[13px] font-medium text-[#64748B]'>
                      Đang tải danh sách sản phẩm...
                    </span>
                  </div>
                ) : products.length === 0 ? (
                  <div className='rounded-2xl bg-white border border-gray-100/90 p-8 shadow-sm text-center text-[13px] font-medium text-[#94A3B8]'>
                    Chưa có sản phẩm để hoàn thành.
                  </div>
                ) : (
                  products.map((product, index) => (
                    <div
                      key={product.pois_id ?? product.poi_id ?? index}
                      className='rounded-2xl bg-white border border-gray-100/90 p-4 shadow-sm flex flex-col gap-4 shrink-0'
                    >
                      {/* Hàng thông tin sản phẩm */}
                      <div className='flex items-start gap-3'>
                        <img
                          src={product.images || IMAGES.noImage}
                          alt={product.item_name}
                          className='w-14 h-14 rounded-xl object-cover border border-gray-200/60 shrink-0 bg-[#E2E5E9]'
                        />

                        <div className='flex-1 min-w-0'>
                          <h4 className='text-[15px] font-bold text-[#111827] uppercase tracking-tight leading-snug truncate'>
                            {product.item_name}
                          </h4>
                          <div className='text-[12px] text-[#6B7280] leading-tight mt-0.5'>
                            {product.product_variation}
                          </div>
                          <div className='flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0284C7] mt-1'>
                            <span className='truncate'>{product.item_code}</span>
                            <span className='text-[#94A3B8] font-normal shrink-0'>|</span>
                            <span className='truncate'>{product.reference_no_detail}</span>
                          </div>
                        </div>
                      </div>

                      {/* Hàng số lượng đạt */}
                      <div className='flex items-center justify-between pt-1'>
                        <span className='text-[14px] font-semibold text-[#4B5563]'>
                          Số lượng đạt
                        </span>
                        <div className='flex items-center justify-between border border-gray-200/90 rounded-xl px-3 py-1.5 w-36 bg-white shadow-2xs'>
                          <button
                            type='button'
                            onClick={() =>
                              updateProductField(
                                index,
                                'quantityEnterClient',
                                Math.max(0, Number(product.quantityEnterClient || 0) - 1)
                              )
                            }
                            className='text-gray-400 hover:text-gray-700 active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                          >
                            −
                          </button>
                          <input
                            type='text'
                            inputMode='numeric'
                            value={product.quantityEnterClient}
                            onChange={e => {
                              const raw = e.target.value.replace(/\D/g, '');
                              updateProductField(
                                index,
                                'quantityEnterClient',
                                raw === '' ? '' : Number(raw)
                              );
                            }}
                            onBlur={() => {
                              if (product.quantityEnterClient === '') {
                                updateProductField(index, 'quantityEnterClient', 0);
                              }
                            }}
                            className='w-14 text-center font-bold text-[15px] text-[#111827] bg-transparent outline-none'
                          />
                          <button
                            type='button'
                            onClick={() =>
                              updateProductField(
                                index,
                                'quantityEnterClient',
                                Number(product.quantityEnterClient || 0) + 1
                              )
                            }
                            className='text-[#0284C7] hover:text-[#0369A1] active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Hàng số lượng lỗi */}
                      <div className='flex items-center justify-between pb-1'>
                        <span className='text-[14px] font-semibold text-[#EF4444]'>
                          Số lượng lỗi
                        </span>
                        <div className='flex items-center justify-between border border-gray-200/90 rounded-xl px-3 py-1.5 w-36 bg-white shadow-2xs'>
                          <button
                            type='button'
                            onClick={() =>
                              updateProductField(
                                index,
                                'quantityError',
                                Math.max(0, Number(product.quantityError || 0) - 1)
                              )
                            }
                            className='text-gray-400 hover:text-gray-700 active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                          >
                            −
                          </button>
                          <input
                            type='text'
                            inputMode='numeric'
                            value={product.quantityError}
                            onChange={e => {
                              const raw = e.target.value.replace(/\D/g, '');
                              updateProductField(
                                index,
                                'quantityError',
                                raw === '' ? '' : Number(raw)
                              );
                            }}
                            onBlur={() => {
                              if (product.quantityError === '') {
                                updateProductField(index, 'quantityError', 0);
                              }
                            }}
                            className='w-14 text-center font-bold text-[15px] text-[#EF4444] bg-transparent outline-none'
                          />
                          <button
                            type='button'
                            onClick={() =>
                              updateProductField(
                                index,
                                'quantityError',
                                Number(product.quantityError || 0) + 1
                              )
                            }
                            className='text-[#0284C7] hover:text-[#0369A1] active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Khối đáy màu trắng cố định chứa nút Xác nhận */}
            <div className='w-full bg-white px-4 pt-3.5 pb-2.5 border-t border-gray-100 shrink-0'>
              <button
                type='button'
                disabled={isSubmitting || isLoadingBom}
                onClick={handleConfirm}
                className='w-full bg-[#3BACEE] hover:bg-[#2598DA] disabled:opacity-60 text-white font-bold py-3.5 px-6 rounded-2xl text-[16px] shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer'
              >
                <FiCheck className='size-5' strokeWidth={2.6} />
                <span>{isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

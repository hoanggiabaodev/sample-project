import apiProductionsOrders from '@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders';
import { CheckIcon, CloseXIcon, MagnifyingGlassIcon } from '@/components/icons';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import useSetingServer from '@/hooks/useConfigNumber';
import useToast from '@/hooks/useToast';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { Lexend_Deca } from '@next/font/google';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { IoIosAlert } from 'react-icons/io';
import { Tooltip } from 'react-tippy';
import { twMerge } from 'tailwind-merge';
import { useMaterialRequestApproveDetail } from '../hooks/useMaterialRequestApproveDetail';
import { useMaterialRequestsApproveSave } from '../hooks/useMaterialRequestsApproveSave';
import WarehouseLotRow from './WarehouseLotRow';

const deca = Lexend_Deca({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const createUniqueRowId = () => `lot-row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const ProductRow = memo(({ item, index, displayIndex, classNameButton, po_id }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [lotRows, setLotRows] = useState([]);
  const [selected, setSelected] = useState(true);
  const autoSelectedRef = useRef(false);
  const isSemiProduct = item.type_origin === 'semi_products';
  const availableWarehousesRef = useRef([]);

  useEffect(() => {
    let isMounted = true;

    const populateLotRows = warehouses => {
      if (!isMounted) return;
      if (warehouses?.length) {
        availableWarehousesRef.current = warehouses;
        const normalizedWarehouses = warehouses.filter(w => {
          const totalQuantity = Number(w?.total_quantity ?? 0);
          const quantityEnter = Number(w?.quantity_enter ?? 0);
          return !(w?.id_warehouse_custom && totalQuantity === 0 && quantityEnter === 0);
        });
        setLotRows(
          normalizedWarehouses.map(w => ({
            ...w,
            id: w.id || w.id_warehouse_custom || createUniqueRowId(),
            quantity: w.total_quantity || 0,
            quantity_real: w.total_quantity || 0,
            warehouses: warehouses,
          }))
        );
        setIsOpen(true);
      } else {
        setLotRows([]);
        setIsOpen(false);
      }
    };

    const fetchWarehouses = async () => {
      if (item.warehouses?.length) {
        populateLotRows(item.warehouses);
        return;
      }

      if (item.type_origin === 'semi_products') {
        populateLotRows([]);
        return;
      }

      try {
        const formData = new FormData();
        formData.append('type_item', item.type_item || 'material');
        formData.append('type_origin', item.type_origin || 'material');
        formData.append('item_variation_option_value_id', item.item_variation_option_value_id || '');
        formData.append('pp_id', item.pp_id || '');
        formData.append('po_id', po_id || '');
        const res = await apiProductionsOrders.apiGetWarehousesBOM(formData);
        const warehouses = res?.data?.warehouses || [];
        populateLotRows(warehouses);
      } catch (error) {
        populateLotRows([]);
      }
    };

    fetchWarehouses();

    return () => {
      isMounted = false;
    };
  }, [item.item_id, item.item_variation_option_value_id, item.pp_id, item.type_item, item.type_origin, po_id]);

  useEffect(() => {
    item.warehouses = lotRows.map(row => ({
      ...row,
      quantity_enter: row.quantity_enter ?? row.total_quantity ?? 0,
      quantity_real: row.quantity_real ?? row.total_quantity ?? 0,
    }));
  }, [lotRows, item]);

  useEffect(() => {
    item.warehouses = lotRows.map(row => ({
      ...row,
      quantity_enter: row.quantity_enter ?? row.total_quantity ?? 0,
      quantity_real: row.quantity_real ?? row.total_quantity ?? 0,
    }));
  }, [lotRows, item]);

  const handleAddLotRow = async () => {
    setIsOpen(true);

    const availableWarehouses = availableWarehousesRef.current || [];

    setLotRows(prev => [
      {
        id: createUniqueRowId(),
        lot: '',
        expiration_date: '',
        id_warehouse_custom: '',
        total_quantity: 0,
        quantity: 0,
        quantity_enter: 0,
        quantity_real: 0,
        warehouses: availableWarehouses,
      },
      ...prev,
    ]);
  };

  const handleToggleSelect = useCallback(() => {
    if (isSemiProduct) return;
    setSelected(prev => !prev);
  }, [isSemiProduct]);

  return (
    <>
      <tr className='hover:bg-gray-50 cursor-pointer' onClick={handleToggleSelect}>
        {/* <td className='py-2 px-3 text-center w-[62px]'>
        </td> */}
        <td className='py-2 px-3 text-center text-sm font-semibold w-[62px]'>{(displayIndex ?? index) + 1}</td>
        <td className='py-2 px-3 text-left w-auto'>
          <div className='flex gap-2 min-w-0'>
            <div className='w-16 h-16 rounded flex items-center justify-center flex-shrink-0'>
              <Image src={item?.image || '/icon/default/default.png'} alt={item?.item_name || 'default'} width={64} height={64} className='object-cover rounded' />
            </div>
            <div className='flex flex-col gap-1 flex-1 min-w-0 overflow-hidden'>
              <h3 className='text-sm font-semibold text-[#141522]'>{item?.item_name}</h3>
              <div className='flex flex-col gap-0.5'>
                <p className='text-[10px] font-normal text-[#667085]'>{item?.variant_name}</p>
                <p className='text-xs font-normal text-typo-blue-2'>{item?.item_code}</p>
              </div>
            </div>
          </div>
        </td>
        <td className='py-2 px-3 text-center w-[120px]'>
          <span className='text-[#141522] text-xs font-medium'>{item?.unit_name_primary}</span>
        </td>
        <td className='py-2 px-3 text-center w-[120px]'>
          <span className='text-blue-fmrp font-medium text-base'>
            {formatNumberConfig(Number(item?.quantity))}
          </span>
        </td>
        <td className='py-2 px-3 text-center w-[120px]'></td>
        <td className='py-2 px-3 text-center w-[100px]'>
          <div className='flex justify-center'>
            {!isSemiProduct && (
              <Tooltip title='Bổ sung kho cung cấp nguyên vật liệu' position='top' arrow={true}>
                <div
                  onClick={e => {
                    e.stopPropagation();
                    handleAddLotRow();
                  }}
                  className={twMerge(
                    'min-h-[35px] min-w-[35px] cursor-pointer flex justify-center items-center flex-row rounded-full bg-[#EBF5FF] border border-transparent hover:border-[#1760B9] hover:bg-[#D0E8FF] hover:scale-110 transition-all duration-200 ease-out',
                    classNameButton
                  )}
                >
                  <FiPlus className='text-[#003DA0] hover:text-green-1' size={19} />
                </div>
              </Tooltip>
            )}
          </div>
        </td>
      </tr>

      {lotRows.length > 0 ? (
        lotRows.map((lot, lotIndex) => (
          <WarehouseLotRow
            key={lot.id}
            id={lot.id}
            lot={lot.lot}
            date={lot.expiration_date}
            warehouse={lot.id_warehouse_custom}
            isOpen={isOpen}
            setLotRows={setLotRows}
            listWarehouses={lot.warehouses ?? item.warehouses}
            total_quantity={Number(lot.total_quantity)}
            quantityQuotaPrimary={Number(item.quantity)}
            lotRows={lotRows}
            onQuantityChange={() => {
              if (!selected && !isSemiProduct) {
                setSelected(true);
              }
            }}
            typeOrigin={item.type_origin}
            variant='current'
            index={lotIndex}
            lastIndex={lotRows.length - 1}
            unitName={item.unit_name_primary || item.unit_name}
          />
        ))
      ) : (
        <tr>
          <td colSpan={12} className='!bg-[#EBF5FF80]'>
            <div className='py-2 text-xs font-normal text-[#991B1B] flex items-center justify-center gap-x-[2px]'>
              <IoIosAlert className='text-[#991B1B] size={17}' />
              Vui lòng nhập thêm nguyên vật liệu để tiến hành cập nhật trạng thái
            </div>
          </td>
        </tr>
      )}
    </>
  );
});

const PopupExportMaterials = ({ code, onClose, id, branchId }) => {
  const showToast = useToast();
  const dataSeting = useSetingServer();
  const [searchTerm, setSearchTerm] = useState('');
  const [stockErrors, setStockErrors] = useState([]);

  const { data: detailData, isFetching: isLoading } = useMaterialRequestApproveDetail(true, id);
  const { onSave: saveApprove, isLoading: isSaving } = useMaterialRequestsApproveSave();

  const formatNumber = useCallback((number) => formatNumberConfig(+number, dataSeting), [dataSeting]);

  const items = detailData?.data?.items || [];

  const visibleItems = useMemo(() => {
    if (!searchTerm.trim()) return items;

    function removeVietnameseTones(str) {
      str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      str = str.replace(/đ/g, 'd').replace(/Đ/g, 'D');
      str = str.replace(/ +/g, ' ').trim();
      return str;
    }

    const search = removeVietnameseTones(searchTerm.toLowerCase());

    return items.filter(item => {
      const name = removeVietnameseTones(item?.item_name?.toLowerCase() || '');
      const code = removeVietnameseTones(item?.item_code?.toLowerCase() || '');
      return name.includes(search) || code.includes(search);
    });
  }, [items, searchTerm]);

  const totalQuantity = useMemo(() => {
    if (!items) return 0;
    return items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
  }, [items]);

  const handleConfirm = async () => {
    try {
      const itemsData = items.map(item => {
        const isSemiProduct = item.type_origin === 'semi_products';
        const warehousesData = isSemiProduct ? [] : (item.warehouses || [])
          .filter(wh => wh?.id_warehouse_custom && Number(wh?.quantity_enter ?? wh?.total_quantity ?? 0) > 0)
          .map(wh => ({
            id: wh.id,
            warehouse_id: wh.warehouse_id || '',
            location_id: wh.location_id || '',
            lot: wh.lot || '',
            expiration_date: wh.expiration_date || '',
            id_warehouse_custom: wh.id_warehouse_custom || '',
            quantity_enter: Number(wh.quantity_enter ?? wh.total_quantity ?? 0),
            quantity_real: Number(wh.quantity_real ?? wh.total_quantity ?? 0),
          }));

        return {
          id: item.id,
          item_id: item.item_id,
          item_variation_option_value_id: item.item_variation_option_value_id || '',
          quantity: item.quantity || 0,
          type_origin: item.type_origin || '',
          type_item: item.type_item || '',
          warehouses: warehousesData,
        };
      });

      const result = await saveApprove({ id, data: { items: itemsData } });
      if (result?.isSuccess) {
        setStockErrors([]);
        onClose();
      } else {
        setStockErrors(Array.isArray(result?.data?.errors) ? result.data.errors : []);
        showToast('error', result?.message || 'Có lỗi xảy ra');
      }
    } catch (error) {
      console.error("Lỗi:", error);
      setStockErrors(Array.isArray(error?.response?.data?.data?.errors) ? error.response.data.data.errors : []);
      showToast('error', error?.response?.data?.message || error?.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <div className={`p-6 flex flex-col gap-4 rounded-3xl w-[90vw] max-h-[90vh] bg-neutral-00 ${deca.className} xl:w-[1085px]`}>
      <div className='flex gap-2 justify-between'>
        <div className='flex flex-col gap-1'>
          <h2 className='text-2xl font-bold capitalize'>Duyệt trạng thái</h2>
          <p className='text-base text-blue-fmrp'>{code}</p>
        </div>
        <div className='flex gap-3 items-center'>
          <button
            onClick={handleConfirm}
            disabled={isSaving}
            className='flex items-center gap-2 text-sm font-medium rounded-lg py-3 px-4 w-fit text-white bg-blue-fmrp hover:bg-blue-fmrp/80 disabled:opacity-60 disabled:cursor-not-allowed'
          >
            <CheckIcon className='size-4' /> {isSaving ? 'Đang xử lý...' : 'Xác nhận'}
          </button>
          <motion.div
            whileHover={{ scale: 1.2, rotate: 90 }}
            whileTap={{ scale: 0.9, rotate: -90 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className='size-6 shrink-0 text-neutral-02 cursor-pointer'
            onClick={onClose}
          >
            <CloseXIcon className='size-full' />
          </motion.div>
        </div>
      </div>

      {stockErrors.length > 0 && (
        <div className='flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[#991B1B]'>
          <IoIosAlert className='mt-0.5 size-5 shrink-0 text-red-600' />
          <div className='flex flex-col gap-1 min-w-0'>
            <p className='text-sm font-semibold'>Không đủ số lượng để xuất kho</p>
            <div className='flex flex-col gap-0.5 text-xs'>
              {stockErrors.map((error, index) => {
                const warehouseLocation = [error?.name_warehouse, error?.name_location]
                  .filter(Boolean)
                  .join(' - ');

                return (
                  <p key={`${error?.item_code || error?.item_name || 'item'}-${index}`}>
                    <span className='font-medium'>{error?.item_code ? `${error.item_code} - ` : ''}{error?.item_name || 'Nguyên vật liệu'}</span>
                    {warehouseLocation ? <span>{` | ${warehouseLocation}`}</span> : null}
                    <span className='font-semibold text-red-700'>{` | Thiếu ${formatNumber(Number(error?.quantity_missing) || 0)}`}</span>
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className='flex gap-x-2 items-center w-full rounded-lg border border-[#D0D5DD] px-4 py-2 focus-within:border-transparent focus-within:ring-2 focus-within:ring-blue-500'>
        <input
          type='text'
          placeholder='Tìm kiếm theo tên nguyên vật liệu'
          className='flex-1 border-none outline-none text-[#3A3E4C] placeholder-gray-200'
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button
            type='button'
            onClick={() => setSearchTerm('')}
            className='rounded-full bg-gray-100 hover:bg-gray-200 text-[#3A3E4C] p-1 transition'
            aria-label='Xóa tìm kiếm'
          >
            <CloseXIcon className='size-3' />
          </button>
        )}
        <button className='rounded-lg bg-[#1760B9] p-1'>
          <MagnifyingGlassIcon className='size-4 text-white' />
        </button>
      </div>

      {isLoading ? (
        <Loading className="h-64" color="#0f4f9e" />
      ) : (
        <>
          {items.length === 0 ? (
            <div className='flex flex-col items-center justify-center h-full min-h-[400px] gap-4'>
              <NoData type='report' titleText='Không có nguyên vật liệu nào' />
            </div>
          ) : visibleItems.length === 0 ? (
            <div className='flex flex-col items-center justify-center h-full min-h-[400px] gap-4'>
              <NoData type='report' titleText='Không tìm thấy nguyên vật liệu phù hợp' />
            </div>
          ) : (
            <>
              <Customscrollbar className='max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300'>
                <table className='w-full border-separate border-spacing-0'>
                  <thead className='bg-white sticky top-0 z-10'>
                    <tr>
                      {/* <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[62px]'></th> */}
                      <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[62px]'>STT</th>
                      <th className='py-2 px-3 border-b border-gray-200 text-left text-sm font-normal text-[#9295A4] w-auto'>Nguyên vật liệu</th>
                      <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[120px]'>ĐVT</th>
                      <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[200px]'>SL yêu cầu</th>
                      <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[200px]'>SL cấp</th>
                      <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[120px]'>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleItems.map((item, index) => (
                      <ProductRow
                        key={item.id}
                        item={item}
                        index={index}
                        displayIndex={index}
                        po_id={id}
                      />
                    ))}
                  </tbody>
                </table>
              </Customscrollbar>

              <div className='flex justify-between items-center text-sm text-gray-600 mt-2'>
                <div className='flex items-center gap-4'>
                  <span>Tổng mặt hàng: {items?.length || 0}</span>
                </div>
                <span>Tổng SL: {formatNumber(totalQuantity)}</span>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default PopupExportMaterials;
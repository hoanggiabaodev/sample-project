import apiUnitPrice from '@/Api/apiPieceworkWage/unit-price/apiUnitPrice';
import { PlusIcon } from '@/components/icons';
import EditIcon from '@/components/icons/common/EditIcon';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import PopupCustom from '@/components/UI/popup';
import { useStageLookup } from '@/hooks/common/useStages';
import useToast from '@/hooks/useToast';
import { useQuery } from '@tanstack/react-query';
import { debounce } from 'lodash';
import { useEffect, useMemo, useState } from 'react';

const formatPriceDisplay = val => {
  if (val === '' || val === null || val === undefined) return '';
  const digits = String(val).replace(/[^\d]/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const PopupFormUnitPrice = ({ editData = null, onSuccess }) => {
  const isShow = useToast();
  const isEditMode = Boolean(editData?.id);
  const [open, setOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedStage, setSelectedStage] = useState(null);
  const [price, setPrice] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [productSearch, setProductSearch] = useState('');
  const [stageSearch, setStageSearch] = useState('');

  const handleSearchProduct = useMemo(() => debounce(val => setProductSearch(val || ''), 300), []);
  const handleSearchStage = useMemo(() => debounce(val => setStageSearch(val || ''), 300), []);

  const { data: listStage = [] } = useStageLookup(stageSearch ? { search: stageSearch } : {});

  const { data: listProduct = [] } = useQuery({
    queryKey: ['api_unit_price_products_lookup', productSearch],
    queryFn: async () => {
      const res = await apiUnitPrice.apiLookupProducts(
        productSearch ? { search: productSearch } : {}
      );
      const raw = res?.data?.products || res?.data || res?.rResult || [];
      return Array.isArray(raw)
        ? raw.map(e => ({
            value: e?.id ?? e?.product_id ?? e?.item_id,
            label: `${e?.name || e?.product_name || ''}${e?.code ? ` (${e.code})` : ''}`,
          }))
        : [];
    },
    enabled: open,
  });

  useEffect(() => {
    if (!open) return;
    if (isEditMode && editData) {
      setSelectedProduct(
        editData.product_id
          ? {
              value: editData.product_id,
              label: `${editData.product_name || ''}${editData.product_code ? ` (${editData.product_code})` : ''}`,
            }
          : null
      );
      setSelectedStage(
        editData.stage_id
          ? {
              value: editData.stage_id,
              label: editData.stage_name || '',
            }
          : null
      );
      setPrice(editData.price != null ? String(Number(editData.price)) : '');
    } else {
      setSelectedProduct(null);
      setSelectedStage(null);
      setPrice('');
    }
  }, [open, isEditMode, editData]);

  const handleClose = () => {
    setOpen(false);
    setProductSearch('');
    setStageSearch('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!selectedProduct?.value) {
      isShow('error', 'Vui lòng chọn mặt hàng');
      return;
    }
    if (!selectedStage?.value) {
      isShow('error', 'Vui lòng chọn công đoạn');
      return;
    }
    const numericPrice = Number(price);
    if (price === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      isShow('error', 'Vui lòng nhập đơn giá hợp lệ (>= 0)');
      return;
    }

    setIsSaving(true);
    try {
      const res = await apiUnitPrice.apiSave(
        {
          product_id: selectedProduct.value,
          stage_id: selectedStage.value,
          price: numericPrice,
        },
        isEditMode ? editData.id : null
      );
      if (Number(res?.result) === 1 || Number(res?.isSuccess) === 1) {
        isShow('success', res?.message || (isEditMode ? 'Cập nhật thành công' : 'Thêm mới thành công'));
        onSuccess?.();
        handleClose();
      } else {
        isShow('error', res?.message || 'Lưu thất bại');
      }
    } catch (error) {
      isShow('error', error?.response?.data?.message || 'Có lỗi xảy ra khi lưu');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PopupCustom
      title={isEditMode ? 'Cập nhật đơn giá sản lượng' : 'Tạo đơn giá sản lượng'}
      open={open}
      onClickOpen={() => setOpen(true)}
      onClose={handleClose}
      button={
        isEditMode ? (
          <button
            type='button'
            className='group hover:border-blue-fmrp hover:bg-primary-05 rounded-lg p-1.5 border border-transparent transition-all ease-in-out flex items-center justify-center'
            title='Sửa'
          >
            <EditIcon className='size-4 text-[#003DA0]' />
          </button>
        ) : (
          <button
            type='button'
            className='responsive-text-sm 3xl:py-3 3xl:px-4 py-2 px-3 text-sm font-normal rounded-md bg-blue-fmrp text-white btn-animation hover:scale-105'
          >
            <p className='flex flex-row justify-center items-center gap-x-1 responsive-text-sm text-sm font-normal'>
              <PlusIcon className='size-4' /> Tạo mới
            </p>
          </button>
        )
      }
    >
      <form onSubmit={handleSubmit} className='py-4 w-[500px] max-w-[92vw] space-y-4'>
        <div className='relative z-20 flex flex-col gap-1.5'>
          <label className='text-sm font-semibold text-[#141522]'>
            Mặt hàng <span className='text-[#EE1E1E]'>*</span>
          </label>
          <SelectComponent
            options={listProduct}
            value={selectedProduct}
            onChange={option => setSelectedProduct(option)}
            onInputChange={val => handleSearchProduct(val)}
            filterOption={() => true}
            placeholder='Chọn mặt hàng'
            isClearable={true}
            styles={{
              control: base => ({ ...base, minHeight: 40, borderRadius: '8px' }),
              menu: base => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>

        <div className='relative z-10 flex flex-col gap-1.5'>
          <label className='text-sm font-semibold text-[#141522]'>
            Công đoạn <span className='text-[#EE1E1E]'>*</span>
          </label>
          <SelectComponent
            options={listStage}
            value={selectedStage}
            onChange={option => setSelectedStage(option)}
            onInputChange={val => handleSearchStage(val)}
            filterOption={() => true}
            placeholder='Chọn công đoạn'
            isClearable={true}
            styles={{
              control: base => ({ ...base, minHeight: 40, borderRadius: '8px' }),
              menu: base => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>

        <div className='flex flex-col gap-1.5'>
          <label className='text-sm font-semibold text-[#141522]'>
            Đơn giá sản lượng <span className='text-[#EE1E1E]'>*</span>
          </label>
          <input
            type='text'
            inputMode='numeric'
            value={formatPriceDisplay(price)}
            onChange={e => {
              const raw = e.target.value.replace(/[^\d]/g, '');
              setPrice(raw);
            }}
            placeholder='Nhập đơn giá sản lượng'
            className='h-[40px] w-full rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#171717] outline-none focus:border-blue-fmrp'
          />
        </div>

        <div className='flex justify-end space-x-2 pt-4 border-t'>
          <button
            type='button'
            onClick={handleClose}
            disabled={isSaving}
            className='px-4 py-2 text-sm transition rounded-lg bg-slate-200 hover:opacity-90 disabled:opacity-50'
          >
            Thoát
          </button>
          <button
            type='submit'
            disabled={isSaving}
            className='text-white text-sm py-2 px-4 rounded-lg bg-[#003DA0] hover:opacity-90 transition disabled:opacity-50'
          >
            {isSaving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </PopupCustom>
  );
};

export default PopupFormUnitPrice;


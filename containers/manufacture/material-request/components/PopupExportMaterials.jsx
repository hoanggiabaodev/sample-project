import { CheckIcon, CloseXIcon, MagnifyingGlassIcon } from '@/components/icons';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import { useMaterialRequestDetail } from '../hooks/useMaterialRequestDetail';
import useSetingServer from '@/hooks/useConfigNumber';
import useToast from '@/hooks/useToast';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { Lexend_Deca } from '@next/font/google';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useCallback, useMemo, useState } from 'react';

const deca = Lexend_Deca({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const PopupExportMaterialsMaterialRequest = ({ code, onClose, id, branchId }) => {
  const showToast = useToast();
  const dataSeting = useSetingServer();

  const [open, setOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: detailData, isFetching: isLoading } = useMaterialRequestDetail(open, id);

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
    showToast('success', 'Cập nhật trạng thái thành công!');
    onClose();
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
            className='flex items-center gap-2 text-sm font-medium rounded-lg py-3 px-4 w-fit text-white bg-blue-fmrp hover:bg-blue-fmrp/80'
          >
            <CheckIcon className='size-4' /> Xác nhận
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
          <Customscrollbar className='max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300'>
            <table className='w-full border-separate border-spacing-0'>
              <thead className='bg-white sticky top-0 z-10'>
                <tr>
                  <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[62px]'>STT</th>
                  <th className='py-2 px-3 border-b border-gray-200 text-left text-sm font-normal text-[#9295A4] w-auto'>Nguyên vật liệu</th>
                  <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[120px]'>ĐVT</th>
                  <th className='py-2 px-3 border-b border-gray-200 text-center text-sm font-normal text-[#9295A4] w-[120px]'>Số lượng</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item, index) => (
                  <tr key={item.id} className='hover:bg-gray-50'>
                    <td className='py-2 px-3 text-center w-[62px]'>
                      <span className='text-sm font-semibold'>{index + 1}</span>
                    </td>
                    <td className='py-2 px-3 text-left w-auto'>
                      <div className='flex gap-2 min-w-0'>
                        <div className='w-16 h-16 rounded flex items-center justify-center flex-shrink-0'>
                          <Image 
                            src={item?.image || '/icon/default/default.png'} 
                            alt={item?.item_name || 'default'} 
                            width={64} 
                            height={64} 
                            className='object-cover rounded' 
                          />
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
                        {formatNumber(Number(item?.quantity))}
                      </span>
                    </td>
                  </tr>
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
    </div>
  );
};

export default PopupExportMaterialsMaterialRequest;
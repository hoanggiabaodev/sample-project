import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useState } from 'react';

const WAREHOUSES = [
  'Nguyên Vật Liệu',
  'Kho Thành Phẩm',
  'Kho Bán Thành Phẩm',
  'Kho Phụ Liệu',
];

export const CompleteOrderModal = ({
  isOpen,
  onClose,
  onConfirm,
  activeTask,
}) => {
  const [selectedWarehouse, setSelectedWarehouse] = useState('Nguyên Vật Liệu');
  const [showWarehouseDropdown, setShowWarehouseDropdown] = useState(false);
  const [passedQty, setPassedQty] = useState(10);
  const [failedQty, setFailedQty] = useState(0);

  // Reset giá trị mỗi khi mở modal
  useEffect(() => {
    if (isOpen) {
      setPassedQty(10);
      setFailedQty(0);
      setSelectedWarehouse('Nguyên Vật Liệu');
      setShowWarehouseDropdown(false);
    }
  }, [isOpen, activeTask]);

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
                {/* Thanh kéo indicator ở giữa */}
                <div className='absolute top-2 left-1/2 -translate-x-1/2 w-11 h-1 bg-gray-300 rounded-full' />

                <div className='flex items-center gap-2 mt-2'>
                  <span className='text-[14px] font-medium text-[#64748B]'>Kho nhập:</span>
                  <div className='relative'>
                    <button
                      type='button'
                      onClick={() => setShowWarehouseDropdown(prev => !prev)}
                      className='bg-white border border-gray-200 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-2xs hover:border-gray-300 transition-all cursor-pointer'
                    >
                      {/* Icon xưởng / kho */}
                      <svg className='size-4 text-[#475569]' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                        <path d='M3 21h18' />
                        <path d='M5 21V7l8-4v18' />
                        <path d='M19 21V11l-6-4' />
                        <path d='M9 9v.01' />
                        <path d='M9 12v.01' />
                        <path d='M9 15v.01' />
                        <path d='M9 18v.01' />
                      </svg>
                      <span className='text-[13px] font-semibold text-[#1E293B]'>{selectedWarehouse}</span>
                      <svg className='size-3.5 text-[#64748B]' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                        <path d='m6 9 6 6 6-6' />
                      </svg>
                    </button>

                    {showWarehouseDropdown && (
                      <div className='absolute top-full left-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30 animate-fade-in'>
                        {WAREHOUSES.map(wh => (
                          <button
                            key={wh}
                            type='button'
                            onClick={() => {
                              setSelectedWarehouse(wh);
                              setShowWarehouseDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-[13px] font-medium transition-colors hover:bg-gray-50 flex items-center justify-between cursor-pointer ${selectedWarehouse === wh ? 'text-[#0284C7] font-semibold' : 'text-[#374151]'
                              }`}
                          >
                            <span>{wh}</span>
                            {selectedWarehouse === wh && <span className='text-xs'>✓</span>}
                          </button>
                        ))}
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
                  <svg className='size-5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
                    <line x1='18' y1='6' x2='6' y2='18' />
                    <line x1='6' y1='6' x2='18' y2='18' />
                  </svg>
                </button>
              </div>

              {/* Thẻ trắng chứa thông tin sản phẩm và bộ tăng giảm số lượng */}
              <div className='mx-4 my-2 rounded-2xl bg-white border border-gray-100/90 p-4 shadow-sm flex flex-col gap-4 shrink-0'>
                {/* Hàng thông tin sản phẩm */}
                <div className='flex items-start gap-3'>
                  <div className='w-14 h-14 rounded-xl bg-[#E2E8F0] border border-gray-200/60 flex flex-col items-center justify-center shrink-0 p-1 shadow-2xs'>
                    <div className='flex items-center justify-center font-black text-[#334155] text-[17px] tracking-tight leading-none'>
                      <span>V</span><span className='text-[#64748B]'>H</span>
                    </div>
                    <span className='text-[6.5px] font-extrabold text-[#64748B] tracking-tightest uppercase mt-0.5 leading-none'>
                      VIET HUNG AUTO
                    </span>
                  </div>

                  <div className='flex-1 min-w-0'>
                    <h4 className='text-[15px] font-bold text-[#111827] uppercase tracking-tight leading-snug truncate'>
                      {activeTask?.title || 'GIẤY A3242'}
                    </h4>
                    <div className='text-[12px] text-[#6B7280] leading-tight mt-0.5'>
                      {activeTask?.note || '(None)'}
                    </div>
                    <div className='flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0284C7] mt-1'>
                      <span className='truncate'>{activeTask?.productCode || 'GIAYA3242'}</span>
                      <span className='text-[#94A3B8] font-normal shrink-0'>|</span>
                      <span className='truncate'>{activeTask?.orderCode || 'LSXCT-191026312'}</span>
                    </div>
                  </div>
                </div>

                {/* Hàng số lượng đạt */}
                <div className='flex items-center justify-between pt-1'>
                  <span className='text-[14px] font-semibold text-[#4B5563]'>
                    Số lượng đạt
                  </span>
                  <div className='flex items-center justify-between border border-gray-200/90 rounded-2xl px-3 py-1.5 w-36 bg-white shadow-2xs'>
                    <button
                      type='button'
                      onClick={() => setPassedQty(prev => Math.max(0, prev - 1))}
                      className='text-gray-400 hover:text-gray-700 active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                    >
                      −
                    </button>
                    <span className='font-bold text-[15px] text-[#111827]'>
                      {passedQty}
                    </span>
                    <button
                      type='button'
                      onClick={() => setPassedQty(prev => prev + 1)}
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
                  <div className='flex items-center justify-between border border-gray-200/90 rounded-2xl px-3 py-1.5 w-36 bg-white shadow-2xs'>
                    <button
                      type='button'
                      onClick={() => setFailedQty(prev => Math.max(0, prev - 1))}
                      className='text-gray-400 hover:text-gray-700 active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                    >
                      −
                    </button>
                    <span className='font-bold text-[15px] text-[#EF4444]'>
                      {failedQty}
                    </span>
                    <button
                      type='button'
                      onClick={() => setFailedQty(prev => prev + 1)}
                      className='text-[#0284C7] hover:text-[#0369A1] active:scale-90 p-1 cursor-pointer text-base font-bold select-none leading-none'
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Khối đáy màu trắng cố định chứa nút Xác nhận theo đúng ảnh mẫu */}
            <div className='w-full bg-white px-4 pt-3.5 pb-2.5 border-t border-gray-100 shrink-0'>
              <button
                type='button'
                onClick={() => onConfirm({ passedQty, failedQty, warehouse: selectedWarehouse })}
                className='w-full bg-[#3BACEE] hover:bg-[#2598DA] text-white font-bold py-3.5 px-6 rounded-2xl text-[16px] shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer'
              >
                <svg className='size-5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.6' strokeLinecap='round' strokeLinejoin='round'>
                  <polyline points='20 6 9 17 4 12' />
                </svg>
                <span>Xác nhận</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};


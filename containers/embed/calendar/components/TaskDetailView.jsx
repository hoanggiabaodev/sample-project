import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import React, { useEffect, useState } from 'react';

const pad = value => String(value).padStart(2, '0');

export const TaskDetailView = ({
  activeTask,
  selectedDate,
  onOpenCompleteModal,
}) => {
  const [timerSeconds, setTimerSeconds] = useState(174); // 00:02:54 theo ảnh mẫu
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Khởi tạo timer khi chuyển sang xem chi tiết lệnh sản xuất
  useEffect(() => {
    if (!activeTask) return;
    if (activeTask.status === 'in_progress') {
      setTimerSeconds(174); // 00:02:54 như ảnh mẫu
      setIsTimerRunning(true);
    } else if (activeTask.status === 'completed') {
      setTimerSeconds(1500); // 00:25:00
      setIsTimerRunning(false);
    } else {
      setTimerSeconds(0);
      setIsTimerRunning(false);
    }
  }, [activeTask]);

  // Bộ đếm thời gian đang chạy
  useEffect(() => {
    if (!activeTask || !isTimerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTask, isTimerRunning]);

  const formatSeconds = sec => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  if (!activeTask) return null;

  return (
    <div className='flex-1 flex flex-col min-h-0 overflow-hidden bg-[#F5F8FC]'>
      <Customscrollbar className='flex-1 min-h-0 px-3.5 py-3'>
        <div className='flex flex-col gap-3 pb-4'>
          {/* 1. Thẻ thông tin công việc trên cùng: chỉ có thẻ này theo màu của card bên ngoài */}
          <div
            className={`w-full rounded-2xl px-3.5 py-3 transition-all shadow-xs ${activeTask.status === 'completed' || activeTask.status === 2 || activeTask.status_text === 'Đã hoàn thành'
              ? 'border border-[#BBF7D0] border-l-[4px] border-l-[#22C55E] bg-[#F0FDF4]'
              : activeTask.status === 'in_progress' || activeTask.status === 1 || activeTask.status_text === 'Đang thực hiện'
                ? 'border border-[#BAE6FD] border-l-[4px] border-l-[#0284C7] bg-[#F0F9FF]'
                : 'border border-[#FECACA] border-l-[4px] border-l-[#EF4444] bg-[#FEF2F2]'
              }`}
          >
            {/* MÃ SẢN PHẨM | MÃ LSXCT (header_text / item_code | reference_no_detail) */}
            <div className='flex items-center gap-1.5 text-[11px] 2xl:text-[12px] font-semibold text-[#1877F2] leading-tight min-w-0'>
              <span className='truncate'>
                {activeTask.header_text || `${activeTask.item_code || activeTask.productCode} | ${activeTask.reference_no_detail || activeTask.orderCode}`}
              </span>
            </div>

            {/* TÊN SẢN PHẨM VÀ SỐ LƯỢNG (item_name & quantity_text) */}
            <div className='mt-1 flex items-baseline justify-between gap-2 min-w-0'>
              <h4 className='flex-1 min-w-0 text-[13.5px] sm:text-[14.5px] font-bold text-[#111827] uppercase tracking-tight leading-snug break-words whitespace-normal'>
                {activeTask.item_name || activeTask.title}
              </h4>
              <span className='text-[13.5px] sm:text-[14.5px] font-bold text-[#10B981] whitespace-nowrap shrink-0 leading-snug'>
                {activeTask.quantity_text || `${Number(activeTask.quantity).toLocaleString('vi-VN')}/${activeTask.unit_name || activeTask.unit || 'Cái'}`}
              </span>
            </div>

            {/* Avatar + Tên người phụ trách (ava / staff_first_char & staff_name) */}
            <div className='my-2 flex items-center'>
              <div className='inline-flex items-center gap-2 pl-1 pr-3 py-0.5 rounded-full bg-[#D0E9FD]'>
                {activeTask.ava ? (
                  <img
                    src={activeTask.ava}
                    alt={activeTask.staff_name || ''}
                    className='size-[22px] rounded-full object-cover shrink-0 shadow-xs'
                  />
                ) : (
                  <div className='size-[22px] rounded-full bg-[#0EBAAE] text-white flex items-center justify-center font-bold text-[11px] shrink-0 shadow-xs'>
                    {activeTask.staff_first_char || (activeTask.staff_name || activeTask.assignee || 'H').trim().charAt(0).toUpperCase()}
                  </div>
                )}
                <span className='text-[12px] font-bold text-[#1E293B] tracking-tight uppercase leading-none'>
                  {activeTask.staff_name || activeTask.assignee || 'HỒ CÔNG TÚ UYÊN'}
                </span>
              </div>
            </div>

            {/* Ghi chú và thời gian kết thúc (variation_text & time_end_text) */}
            <div className='mt-1 flex items-center justify-between gap-2 text-[12px] text-[#6B7280] leading-tight min-w-0'>
              <span className='truncate min-w-0'>{activeTask.variation_text || activeTask.note || '(None)'}</span>
              <span className='text-[#94A3B8] shrink-0'>|</span>
              <div className='flex items-center gap-1 text-[#4B5563] shrink-0 whitespace-nowrap'>
                <svg
                  className='size-3.5 text-[#4B5563]'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <circle cx='12' cy='12' r='10' />
                  <path d='m9 12 2 2 4-4' />
                </svg>
                <span>{activeTask.time_end_text || `Kết thúc: ${activeTask.endTime}`}</span>
              </div>
            </div>
          </div>

          {/* 2. Thẻ đếm thời gian (luôn giữ màu xanh lá/mint chuẩn theo ảnh mẫu) */}
          <div className='w-full rounded-2xl p-4 border border-[#BBF7D0] bg-[#F0FDF4] flex items-center justify-between shadow-xs'>
            <div>
              <div className='text-[28px] font-bold text-[#111827] tracking-tight font-mono'>
                {formatSeconds(timerSeconds)}
              </div>
              <div className='flex items-center gap-1.5 mt-0.5 text-[13px] font-semibold text-[#15803D]'>
                <span className={`w-2.5 h-2.5 rounded-full bg-[#22C55E] ${isTimerRunning ? 'animate-pulse' : ''}`} />
                <span>{isTimerRunning ? 'Đang chạy' : 'Tạm dừng'}</span>
              </div>
            </div>

            <div className='flex items-center gap-2.5'>
              <button
                type='button'
                onClick={() => setIsTimerRunning(prev => !prev)}
                className='w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D97706] hover:bg-[#FDE68A] flex items-center justify-center transition-all shadow-2xs active:scale-95 cursor-pointer'
                title={isTimerRunning ? 'Tạm dừng' : 'Tiếp tục'}
              >
                {isTimerRunning ? (
                  <svg className='size-5' viewBox='0 0 24 24' fill='currentColor'>
                    <rect x='6' y='4' width='4' height='16' rx='1' />
                    <rect x='14' y='4' width='4' height='16' rx='1' />
                  </svg>
                ) : (
                  <svg className='size-5' viewBox='0 0 24 24' fill='currentColor'>
                    <polygon points='5 3 19 12 5 21 5 3' />
                  </svg>
                )}
              </button>

              <button
                type='button'
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(0);
                }}
                className='w-12 h-12 rounded-2xl bg-[#FEE2E2] text-[#EF4444] hover:bg-[#FECACA] flex items-center justify-center transition-all shadow-2xs active:scale-95 cursor-pointer'
                title='Dừng'
              >
                <svg className='size-5' viewBox='0 0 24 24' fill='currentColor'>
                  <rect x='5' y='5' width='14' height='14' rx='2' />
                </svg>
              </button>
            </div>
          </div>

          {/* 3. Tiêu đề Lịch sử quét */}
          <div className='flex items-center justify-between pt-1 pb-0.5 px-0.5'>
            <div className='flex items-center gap-2'>
              <div className='w-1 h-5 rounded-full bg-[#0088FF]' />
              <h3 className='text-[16px] font-bold text-[#111827]'>Lịch sử quét (1)</h3>
            </div>
            <span className='text-[13px] font-medium text-[#6B7280]'>
              {pad(selectedDate.getDate())}/{pad(selectedDate.getMonth() + 1)}/{selectedDate.getFullYear()}
            </span>
          </div>

          {/* 4. Thẻ lịch sử quét */}
          <div className='w-full rounded-2xl border border-gray-200/80 bg-white overflow-hidden shadow-xs'>
            {/* Header của thẻ: cam nhạt */}
            <div className='bg-[#FFF8F0] px-3.5 py-2.5 flex items-center justify-between border-b border-orange-100/70'>
              <div className='flex items-center gap-1.5'>
                <svg className='size-4 text-[#EA580C]' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                  <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
                  <polyline points='14 2 14 8 20 8' />
                  <line x1='16' y1='13' x2='8' y2='13' />
                  <line x1='16' y1='17' x2='8' y2='17' />
                </svg>
                <span className='font-bold text-[13px] text-[#1877F2]'>
                  {activeTask.orderCode}
                </span>
              </div>
              <span className='text-[11.5px] font-medium text-[#6B7280]'>
                09:55:55
              </span>
            </div>

            {/* Thân thẻ: logo VH & thông tin */}
            <div className='p-3.5 flex items-start gap-3 border-b border-gray-100'>
              <div className='w-14 h-14 rounded-xl bg-[#E5E7EB]/70 border border-gray-200/60 flex flex-col items-center justify-center shrink-0 p-1 shadow-2xs'>
                <div className='flex items-center justify-center font-black text-[#334155] text-[17px] tracking-tight leading-none'>
                  <span>V</span><span className='text-[#64748B]'>H</span>
                </div>
                <span className='text-[6.5px] font-extrabold text-[#64748B] tracking-tightest uppercase mt-0.5 leading-none'>
                  VIET HUNG METAL
                </span>
              </div>

              <div className='flex-1 min-w-0'>
                <div className='text-[11px] font-semibold text-[#0284C7] leading-tight truncate'>
                  {activeTask.productCode} | DH-001
                </div>
                <h4 className='text-[13.5px] font-bold text-[#111827] uppercase tracking-tight leading-snug mt-0.5 break-words'>
                  {activeTask.title}
                </h4>
                <div className='text-[11px] text-[#9CA3AF] mt-0.5 leading-tight'>
                  {activeTask.note || '(None)'}
                </div>
              </div>
            </div>

            {/* Chân thẻ: ADMIN VH & Số lượng */}
            <div className='px-3.5 py-2.5 flex items-center justify-between bg-white'>
              <div className='flex items-center gap-2'>
                <div className='w-6 h-6 rounded-full bg-[#DBEAFE] text-[#1D4ED8] font-bold text-[11px] flex items-center justify-center shadow-2xs'>
                  A
                </div>
                <span className='font-bold text-[12.5px] text-[#1F2937]'>
                  ADMIN VH
                </span>
              </div>

              <div className='flex items-center gap-1 text-[13px]'>
                <span className='text-[#6B7280] font-medium'>SL:</span>
                <span className='font-bold text-[16px] text-[#1877F2]'>
                  5
                </span>
              </div>
            </div>
          </div>
        </div>
      </Customscrollbar>

      {/* Nút Hoàn thành cố định ở đáy (luôn giữ màu xanh dương theo ảnh mẫu) */}
      <div className='w-full px-4 pt-2.5 pb-2 shrink-0 bg-white border-t border-gray-100 z-10'>
        <button
          type='button'
          onClick={onOpenCompleteModal}
          className='w-full bg-[#0088FF] hover:bg-[#0077EE] text-white font-bold py-3.5 px-6 rounded-2xl text-center text-[15px] sm:text-[16px] shadow-sm active:scale-[0.98] transition-all cursor-pointer'
        >
          Hoàn thành
        </button>
      </div>
    </div>
  );
};


import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { motion } from 'framer-motion';
import React from 'react';

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const pad = value => String(value).padStart(2, '0');
const toDateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const CalendarView = ({ 
  selectedDate,
  setSelectedDate,
  selectedDateKey,
  formattedHeaderDate,
  isMonthExpanded,
  setIsMonthExpanded,
  handleNavigate,
  monthWeeks,
  selectedWeekIndex,
  tasks,
  currentDayTasks,
  onSelectTask,
  listScrollRef,
  isLoading = false,
  selectedStage = '',
}) => {
  return (
    <div className='flex-1 flex flex-col min-h-0 overflow-hidden'>
      {/* PHẦN LỊCH VÀ CHÚ THÍCH CỐ ĐỊNH Ở TRÊN (STICKY AT TOP) */}
      <div className='shrink-0 px-3 pt-1 pb-1 bg-white z-10'>
        {/* THẺ LỊCH TUẦN / THÁNG (CALENDAR CARD) */}
        <div className='bg-white rounded-[26px] pt-4 px-4 pb-3 shadow-[0_4px_22px_rgba(0,0,0,0.06)] border border-[#F1F5F9]/80 relative'>
          {/* Header của lịch: < Tháng M, YYYY > */}
          <div className='flex items-center justify-between mb-3 px-1'>
            <button
              type='button'
              onClick={() => handleNavigate(-1)}
              className='text-[#A82D35] p-1.5 hover:bg-[#FFF5F5] rounded-full w-8 h-8 flex items-center justify-center transition-colors cursor-pointer'
              aria-label='Previous'
            >
              <svg className='size-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='m15 18-6-6 6-6' />
              </svg>
            </button>

            <h2 className='text-[#A82D35] font-semibold text-[17px] tracking-wide'>
              Tháng {selectedDate.getMonth() + 1}, {selectedDate.getFullYear()}
            </h2>

            <button
              type='button'
              onClick={() => handleNavigate(1)}
              className='text-[#A82D35] p-1.5 hover:bg-[#FFF5F5] rounded-full w-8 h-8 flex items-center justify-center transition-colors cursor-pointer'
              aria-label='Next'
            >
              <svg className='size-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='m9 18 6-6-6-6' />
              </svg>
            </button>
          </div>

          {/* Hàng tên các thứ: CN T2 T3 T4 T5 T6 T7 */}
          <div className='grid grid-cols-7 text-center mb-1'>
            {WEEKDAYS.map(day => (
              <div key={day} className='text-[13.5px] font-semibold text-[#111827] py-0.5'>
                {day}
              </div>
            ))}
          </div>

          {/* Lưới các ngày trong tuần hoặc cả tháng với hiệu ứng trượt mượt mà */}
          <div className='flex flex-col'>
            {monthWeeks.map((week, weekIdx) => {
              const isSelectedWeek = weekIdx === selectedWeekIndex;
              const isVisible = isMonthExpanded || isSelectedWeek;

              return (
                <motion.div
                  key={`week-${weekIdx}-${toDateKey(week[0])}`}
                  initial={false}
                  animate={{
                    height: isVisible ? 'auto' : 0,
                    opacity: isVisible ? 1 : 0,
                  }}
                  transition={{
                    duration: 0.32,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className='overflow-hidden'
                >
                  <div className='grid grid-cols-7 text-center gap-y-1 py-0.5'>
                    {week.map(date => {
                      const dateKey = toDateKey(date);
                      const isSelected = dateKey === selectedDateKey;
                      const isSameMonth = date.getMonth() === selectedDate.getMonth();
                      const dayTasks = tasks[dateKey] || [];
                      const hasTasks = dayTasks.length > 0;
                      const isDay16 = dateKey === '2026-11-16';

                      return (
                        <button
                          key={dateKey}
                          type='button'
                          onClick={() => setSelectedDate(date)}
                          className='flex flex-col items-center py-0.5 cursor-pointer group outline-none'
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[13.5px] transition-all ${isSelected
                              ? 'border border-[#F4A7A7] bg-[#FFF8F8] text-[#932C2D] font-bold shadow-2xs'
                              : isDay16
                                ? 'bg-[#FCE8E8] text-[#932C2D] font-bold'
                                : isSameMonth
                                  ? 'text-[#111827] font-normal hover:bg-gray-100'
                                  : 'text-[#9CA3AF]'
                              }`}
                          >
                            {date.getDate()}
                          </div>

                          {/* Chấm tròn nhỏ màu đỏ dưới số ngày có lịch */}
                          <div className='h-2 flex items-center justify-center mt-1'>
                            {hasTasks ? (
                              <div className='w-1.5 h-1.5 rounded-full bg-[#B02221]' />
                            ) : (
                              <div className='w-1.5 h-1.5' />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* TAB MỞ RỘNG / THU GỌN Ở ĐÁY THẺ LỊCH NỐI LIỀN VỚI THẺ */}
          <div className='absolute -bottom-[21px] left-1/2 -translate-x-1/2 z-10 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.04)]'>
            <button
              type='button'
              onClick={() => setIsMonthExpanded(prev => !prev)}
              className='group relative flex items-center justify-center cursor-pointer outline-none'
              title={isMonthExpanded ? 'Thu gọn xem theo tuần' : 'Mở rộng xem cả tháng'}
            >
              <svg width='110' height='22' viewBox='0 0 110 22' fill='none' xmlns='http://www.w3.org/2000/svg'>
                <path
                  d='M 0 0 C 14 0 20 22 34 22 L 76 22 C 90 22 96 0 110 0 Z'
                  fill='#FFFFFF'
                />
              </svg>

              <div
                className={`absolute top-0.5 text-[#4B5563] group-hover:text-[#932C2D] transition-transform duration-300 ${isMonthExpanded ? 'rotate-180 -top-0.5' : ''
                  }`}
              >
                <svg
                  className='w-4 h-4'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2.4'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M6 8L12 13L18 8' />
                  <path d='M6 13L12 18L18 13' />
                </svg>
              </div>
            </button>
          </div>
        </div>

        {/* CHÚ THÍCH TRẠNG THÁI (STATUS LEGEND) */}
        <div className='flex items-center justify-center gap-4 pt-6 pb-2 text-[12px] font-medium text-[#4B5563] select-none'>
          <div className='flex items-center gap-1.5'>
            <span className='w-2 h-2 rounded-full bg-[#B02221]' />
            <span>Chưa hoàn thành</span>
          </div>

          <div className='flex items-center gap-1.5'>
            <span className='w-2 h-2 rounded-full bg-[#43995C]' />
            <span>Đã hoàn thành</span>
          </div>

          <div className='flex items-center gap-1.5'>
            <span className='w-2 h-2 rounded-full bg-[#0284C7]' />
            <span>Đang thực hiện</span>
          </div>
        </div>
      </div>

      {/* DANH SÁCH LỆNH SẢN XUẤT CUỘN LÊN / XUỐNG VỚI CUSTOMSCROLLBAR */}
      <Customscrollbar
        ref={listScrollRef}
        className='flex-1 min-h-0 px-3 py-1'
      >
        <div className='flex flex-col gap-2.5'>
          {/* DÒNG TIÊU ĐỀ THỨ, NGÀY/THÁNG/NĂM TRÊN ĐẦU DANH SÁCH */}
          <h3 className='text-[#B02221] font-bold text-[15px] sm:text-[16px] px-1 pt-1 tracking-tight select-none'>
            {formattedHeaderDate}
          </h3>

          {isLoading ? (
            <div className='flex flex-col items-center justify-center py-14 gap-3'>
              <div className='size-8 border-[3px] border-[#3BACEE] border-t-transparent rounded-full animate-spin' />
              <span className='text-[13px] font-medium text-[#64748B] animate-pulse'>
                Đang tải dữ liệu công đoạn {selectedStage}...
              </span>
            </div>
          ) : currentDayTasks.length > 0 ? (
            currentDayTasks.map(task => {
              const isCompleted = task.status === 'completed';
              const isInProgress = task.status === 'in_progress';

              const cardStyles = isCompleted
                ? 'border border-[#BBF7D0] border-l-[4px] border-l-[#22C55E] bg-[#F0FDF4]'
                : isInProgress
                  ? 'border border-[#BAE6FD] border-l-[4px] border-l-[#0284C7] bg-[#F0F9FF]'
                  : 'border border-[#FECACA] border-l-[4px] border-l-[#EF4444] bg-[#FEF2F2]';

              return (
                <div key={task.id} className='flex items-start gap-2.5 w-full shrink-0 min-w-0'>
                  {/* Cột thời gian có icon đồng hồ bên trái */}
                  <div className='flex items-center gap-1.5 shrink-0 text-[#1F2937] font-semibold text-[13px] 2xl:text-[14px] w-[66px] sm:w-[70px] select-none pt-2'>
                    <svg
                      className='size-4 text-[#1F2937] shrink-0'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <circle cx='12' cy='12' r='10' />
                      <polyline points='12 6 12 12 16 14' />
                    </svg>
                    <span>{task.time}</span>
                  </div>

                  {/* Thẻ nội dung lệnh sản xuất bên phải */}
                  <div
                    onClick={() => onSelectTask(task)}
                    className={`flex-1 min-w-0 rounded-2xl px-3 py-2 transition-all shadow-xs cursor-pointer hover:shadow-sm active:scale-[0.99] ${cardStyles}`}
                    title='Nhấn để xem chi tiết lệnh sản xuất'
                  >
                    {/* Hàng 1: Mã sản phẩm / SKU | Mã LSXCT */}
                    <div className='flex items-center gap-1.5 text-[11px] 2xl:text-[12px] font-semibold text-[#1877F2] leading-tight min-w-0'>
                      <span className='truncate'>{task.productCode}</span>
                      <span className='text-[#94A3B8] font-normal shrink-0'>|</span>
                      <span className='truncate'>{task.orderCode}</span>
                    </div>

                    {/* Hàng 2: Tên sản phẩm & Số lượng / ĐVT (căn thẳng hàng ngang chuẩn baseline) */}
                    <div className='mt-1 flex items-baseline justify-between gap-2 min-w-0'>
                      <h4 className='flex-1 min-w-0 text-[13px] sm:text-[14px] font-bold text-[#111827] uppercase tracking-tight leading-snug break-words whitespace-normal'>
                        {task.title}
                      </h4>
                      <span className='text-[13px] sm:text-[14px] font-bold text-[#10B981] whitespace-nowrap shrink-0 leading-snug'>
                        {Number(task.quantity).toLocaleString('vi-VN')}/{task.unit || 'Cái'}
                      </span>
                    </div>

                    {/* Hàng 2.5: Avatar + Tên người phụ trách (theo ảnh mẫu) */}
                    <div className='my-1.5 flex items-center'>
                      <div className='inline-flex items-center gap-2 pl-1 pr-3 py-0.5 rounded-full bg-[#D0E9FD]'>
                        <div className='size-[22px] rounded-full bg-[#0EBAAE] text-white flex items-center justify-center font-bold text-[11px] shrink-0 shadow-xs'>
                          {(task.assignee || 'HỒ CÔNG TÚ UYÊN').trim().charAt(0).toUpperCase()}
                        </div>
                        <span className='text-[12px] font-bold text-[#1E293B] tracking-tight uppercase leading-none'>
                          {task.assignee || 'HỒ CÔNG TÚ UYÊN'}
                        </span>
                      </div>
                    </div>

                    {/* Hàng 3: Ghi chú (None) & Thời gian kết thúc */}
                    <div className='mt-0.5 flex items-center justify-between gap-2 text-[11px] text-[#6B7280] leading-tight min-w-0'>
                      <span className='truncate min-w-0 flex-1'>{task.note || '(None)'}</span>
                      <div className='flex items-center gap-1 text-[#4B5563] text-[10.5px] sm:text-[11px] shrink-0 whitespace-nowrap'>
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
                        <span>Kết thúc: {task.endTime}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className='flex flex-col items-center justify-center py-16 text-center text-[#9CA3AF] bg-white rounded-3xl border border-[#F1F5F9] my-auto'>
              <div className='text-3xl mb-2'>📋</div>
              <p className='text-sm font-medium'>Không có lệnh sản xuất nào trong ngày.</p>
            </div>
          )}
        </div>
      </Customscrollbar>
    </div>
  );
};


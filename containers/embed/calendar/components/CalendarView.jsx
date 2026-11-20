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
  markedDates,
  currentDayTasks,
  onSelectTask,
  listScrollRef,
  isLoading = false,
  isLoadingMore = false,
  onScroll,
  selectedStage = '',
}) => {
  return (
    <div className='flex-1 flex flex-col min-h-0 overflow-hidden'>

      {/* PHẦN LỊCH VÀ CHÚ THÍCH CỐ ĐỊNH Ở TRÊN */}
      <div className='shrink-0 px-3 pt-1 pb-1 bg-white z-10'>

        {/* THẺ LỊCH TUẦN / THÁNG */}
        <div className='bg-white rounded-[26px] pt-4 px-4 pb-3 shadow-[0_4px_22px_rgba(0,0,0,0.06)] border border-[#F1F5F9]/80 relative'>

          {/* HEADER THÁNG */}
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

            <h2 className='text-black font-semibold text-[17px] tracking-wide'>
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

          {/* HÀNG TÊN THỨ */}
          <div className='grid grid-cols-7 text-center mb-1'>
            {WEEKDAYS.map((day, index) => (
              <div
                key={day}
                className={`text-[13.5px] font-semibold py-0.5 ${index === 0 ? 'text-[#FF0000]' : 'text-black'}`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* LƯỚI NGÀY TRONG TUẦN / THÁNG */}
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
                  <div className='grid grid-cols-14 text-center gap-y-1 py-0.5'>
                    {week.map((date, dayIndex) => {
                      const dateKey = toDateKey(date);
                      const isSelected = dateKey === selectedDateKey;
                      const isSameMonth = date.getMonth() === selectedDate.getMonth();
                      const isSunday = dayIndex === 0;
                      const dayTasks = tasks[dateKey] || [];
                      const hasTasks = markedDates
                        ? markedDates.has(dateKey)
                        : dayTasks.length > 0;
                      const isToday = dateKey === toDateKey(new Date());

                      return (
                        <button
                          key={dateKey}
                          type='button'
                          onClick={() => setSelectedDate(date)}
                          className='col-span-2 flex flex-col items-center py-0.5 cursor-pointer group outline-none'
                        >
                          {/* SỐ NGÀY */}
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[13.5px] transition-all ${isSunday ? '!text-[#FF0000]' : '!text-black'} ${isSelected
                              ? 'border border-[#F4A7A7] bg-[#FFF8F8] font-bold shadow-2xs'
                              : isToday
                                ? 'bg-[#FCE8E8] font-bold'
                                : isSameMonth
                                  ? 'font-normal hover:bg-gray-100'
                                  : 'font-normal'
                              }`}
                          >
                            {date.getDate()}
                          </div>

                          {/* CHẤM TRÒN CÓ LỊCH */}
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

          {/* TAB MỞ RỘNG / THU GỌN LỊCH */}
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

        {/* CHÚ THÍCH TRẠNG THÁI */}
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

      {/* DANH SÁCH LỆNH SẢN XUẤT */}
      <Customscrollbar
        ref={listScrollRef}
        onScroll={onScroll}
        className='flex-1 min-h-0 px-3 py-1'
      >
        <div className='flex flex-col gap-2.5'>

          {/* TIÊU ĐỀ NGÀY */}
          <h3
            className='font-bold text-[15px] sm:text-[16px] px-1 pt-1 tracking-tight select-none'
            style={{ color: selectedDate.getDay() === 0 ? '#B02221' : '#000000' }}
          >
            {formattedHeaderDate}
          </h3>

          {isLoading ? (

            /* LOADING */
            <div className='flex flex-col items-center justify-center py-14 gap-3'>

              <div className='size-8 border-[3px] border-[#3BACEE] border-t-transparent rounded-full animate-spin' />

              <span className='text-[13px] font-medium text-[#64748B] animate-pulse'>
                Đang tải dữ liệu công đoạn {selectedStage}...
              </span>

            </div>

          ) : currentDayTasks.length > 0 ? (

            currentDayTasks.map(task => {
              const isCompleted = task.status === 'completed' || task.status === 2 || task.status_text === 'Đã hoàn thành';
              const isInProgress = task.status === 'in_progress' || task.status === 1 || task.status_text === 'Đang thực hiện';

              const cardStyles = isCompleted
                ? 'border border-[#BBF7D0] border-l-[4px] border-l-[#22C55E] bg-[#F0FDF4]'
                : isInProgress
                  ? 'border border-[#BAE6FD] border-l-[4px] border-l-[#0284C7] bg-[#F0F9FF]'
                  : 'border border-[#FECACA] border-l-[4px] border-l-[#EF4444] bg-[#FEF2F2]';

              return (
                <div
                  key={task.id}
                  className='flex items-start gap-2.5 w-full shrink-0 min-w-0'
                >

                  {/* CỘT THỜI GIAN (time_col) */}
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

                    <span>{task.time_col || task.time}</span>

                  </div>

                  {/* THẺ NỘI DUNG LỆNH SẢN XUẤT */}
                  <div
                    onClick={() => onSelectTask(task)}
                    className={`flex-1 min-w-0 rounded-2xl px-3 py-2 transition-all shadow-xs cursor-pointer hover:shadow-sm active:scale-[0.99] ${cardStyles}`}
                    title='Nhấn để xem chi tiết lệnh sản xuất'
                  >

                    {/* MÃ SẢN PHẨM | MÃ LSXCT (header_text / item_code | reference_no_detail) */}
                    <div className='flex items-center gap-1.5 text-[11px] 2xl:text-[12px] font-semibold text-[#1877F2] leading-tight min-w-0'>

                      <span className='truncate'>
                        {task.header_text || `${task.item_code || task.productCode} | ${task.reference_no_detail || task.orderCode}`}
                      </span>

                    </div>

                    {/* TÊN SẢN PHẨM VÀ SỐ LƯỢNG (item_name & quantity_text) */}
                    <div className='mt-1 flex items-baseline justify-between gap-2 min-w-0'>

                      <h4 className='flex-1 min-w-0 text-[13px] sm:text-[14px] font-bold text-[#111827] uppercase tracking-tight leading-snug break-words whitespace-normal'>
                        {task.item_name || task.title}
                      </h4>

                      <span className='text-[13px] sm:text-[14px] font-bold text-[#10B981] whitespace-nowrap shrink-0 leading-snug'>
                        {task.quantity_text || `${Number(task.quantity).toLocaleString('vi-VN')}/${task.unit_name || task.unit || 'Cái'}`}
                      </span>

                    </div>

                    {/* NGƯỜI PHỤ TRÁCH (ava / staff_first_char & staff_name) */}
                    <div className='my-1.5 flex items-center'>

                      <div className='inline-flex items-center gap-2 pl-1 pr-3 py-0.5 rounded-full bg-[#D0E9FD]'>

                        {task.ava ? (
                          <img
                            src={task.ava}
                            alt={task.staff_name || ''}
                            className='size-[22px] rounded-full object-cover shrink-0 shadow-xs'
                          />
                        ) : (
                          <div className='size-[22px] rounded-full bg-[#0EBAAE] text-white flex items-center justify-center font-bold text-[11px] shrink-0 shadow-xs'>
                            {task.staff_first_char || (task.staff_name || task.assignee || 'H').trim().charAt(0).toUpperCase()}
                          </div>
                        )}

                        <span className='text-[12px] font-bold text-[#1E293B] tracking-tight uppercase leading-none'>
                          {task.staff_name || task.assignee || 'HỒ CÔNG TÚ UYÊN'}
                        </span>

                      </div>

                    </div>

                    {/* GHI CHÚ VÀ THỜI GIAN KẾT THÚC (variation_text & time_end_text) */}
                    <div className='mt-0.5 flex items-center justify-between gap-2 text-[12px] text-[#6B7280] leading-tight min-w-0'>

                      <span className='truncate min-w-0 flex-1'>
                        {task.variation_text || task.note || '(None)'}
                      </span>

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

                        <span>
                          {task.time_end_text || `Kết thúc: ${task.endTime}`}
                        </span>

                      </div>

                    </div>

                  </div>

                </div>
              );
            })

          ) : (

            /* KHÔNG CÓ DỮ LIỆU */
            <div className='flex flex-col items-center justify-center py-16 text-center text-[#9CA3AF] bg-white rounded-3xl border border-[#F1F5F9] my-auto'>

              <div className='text-3xl mb-2'>
                📋
              </div>

              <p className='text-sm font-medium'>
                Không có lệnh sản xuất nào trong ngày.
              </p>

            </div>

          )}

          {/* HIỆU ỨNG TẢI THÊM KHI CUỘN */}
          {isLoadingMore && (
            <div className='flex items-center justify-center py-3 gap-2'>
              <div className='size-4 border-2 border-[#3BACEE] border-t-transparent rounded-full animate-spin' />
              <span className='text-[12px] font-medium text-[#64748B]'>Đang tải thêm nhiệm vụ...</span>
            </div>
          )}

        </div>

      </Customscrollbar>

    </div>
  );
};
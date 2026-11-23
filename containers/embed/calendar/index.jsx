import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCheckTasksByDate, useInfiniteStaffStageCalendar } from '@/hooks/common/useStages';
import { CalendarView } from './components/CalendarView';
import { CompleteOrderModal } from './components/CompleteOrderModal';
import { SelectStageView } from './components/SelectStageView';
import { TaskDetailView } from './components/TaskDetailView';

const FULL_WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const pad = value => String(value).padStart(2, '0');
const toDateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Chuẩn hóa ngày từ API về dạng YYYY-MM-DD
const normalizeDateKey = value => {
  if (!value) return '';
  const text = String(value);
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = text.match(/^(\d{2})[/-](\d{2})[/-](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return '';
};

// Trích xuất danh sách ngày có nhiệm vụ từ API checkTasksByDate
const extractMarkedDates = res => {
  const set = new Set();
  const payload = res?.data ?? res;
  const raw =
    payload?.dates ??
    payload?.data?.dates ??
    payload?.data ??
    payload?.items ??
    payload;

  const addDate = item => {
    if (!item) return;
    const key =
      typeof item === 'string'
        ? normalizeDateKey(item)
        : normalizeDateKey(item.date || item.task_date || item.date_format || item.day);
    if (key) set.add(key);
  };

  if (Array.isArray(raw)) {
    raw.forEach(addDate);
  } else if (raw && typeof raw === 'object') {
    Object.entries(raw).forEach(([key, value]) => {
      const hasTask = Array.isArray(value) ? value.length > 0 : Boolean(value);
      if (hasTask) addDate(key);
    });
  }

  return set;
};

// Lấy danh sách các ngày của tháng (35 hoặc 42 ngày tùy tháng)
const getMonthGridDays = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayOffset = firstDay.getDay(); // CN = 0
  const totalDays = startDayOffset + lastDay.getDate();
  const totalSlots = totalDays > 35 ? 42 : 35;
  const start = new Date(year, month, 1 - startDayOffset);

  return Array.from({ length: totalSlots }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
};

// Chuẩn hóa dữ liệu nhiệm vụ từ API staff-stage-calendar theo đúng các biến trả về từ backend
const mapApiTaskToCalendarTask = (item, idx = 0) => {
  if (!item) return null;

  // Trạng thái theo API: status (0: Chưa hoàn thành, 1: Đang thực hiện, 2: Đã hoàn thành, ...)
  let status = 'pending';
  const rawStatus = item.status;
  if (
    rawStatus === 2 ||
    rawStatus === '2' ||
    rawStatus === 'completed' ||
    rawStatus === 'finished' ||
    item.status_text === 'Đã hoàn thành'
  ) {
    status = 'completed';
  } else if (
    rawStatus === 1 ||
    rawStatus === '1' ||
    rawStatus === 'in_progress' ||
    item.status_text === 'Đang thực hiện'
  ) {
    status = 'in_progress';
  } else {
    // 0: Chưa hoàn thành
    status = 'pending';
  }

  // time_col: "08:00"
  const timeCol = item.time_col || item.time || (item.start_date ? item.start_date.split(' ')[1]?.slice(0, 5) : '') || '08:00';
  const timeEndText = item.time_end_text || (item.end_date ? `Kết thúc: ${item.date_format || ''} ${item.end_date.split(' ')[1]?.slice(0, 5)}` : (item.endTime ? `Kết thúc: ${item.endTime}` : ''));

  return {
    // 1. CÁC BIẾN NGUYÊN BẢN TỪ API BACKEND ĐỂ DỄ ĐỐI CHIẾU
    id: item.id ?? `api-task-${idx}`,
    pomds_id: item.pomds_id,
    po_id: item.po_id,
    poi_id: item.poi_id,
    stage_id: item.stage_id,
    task_date: item.task_date || item.date || null,
    date_format: item.date_format,
    time_col: timeCol,
    start_date: item.start_date,
    end_date: item.end_date,
    time_end_text: timeEndText,
    item_code: item.item_code || item.productCode || '',
    reference_no_detail: item.reference_no_detail || item.orderCode || '',
    header_text: item.header_text || `${item.item_code || item.productCode || ''} | ${item.reference_no_detail || item.orderCode || ''}`,
    item_name: item.item_name || item.title || '',
    quantity: item.quantity ?? 0,
    unit_name: item.unit_name || item.unit || 'Bộ',
    quantity_text: item.quantity_text || `${Number(item.quantity ?? 0).toLocaleString('vi-VN')}/${item.unit_name || item.unit || 'Bộ'}`,
    staff_name: item.staff_name || item.assignee || '',
    staff_first_char: item.staff_first_char || (item.staff_name || item.assignee || 'H').trim().charAt(0).toUpperCase(),
    staff_text: item.staff_text || `[${item.staff_first_char || 'H'}] ${item.staff_name || ''}`,
    ava: item.ava || item.avatar || '',
    variation_text: item.variation_text || item.note || '(None)',
    status,
    raw_status: item.status,
    status_text: item.status_text || (status === 'completed' ? 'Đã hoàn thành' : status === 'in_progress' ? 'Đang thực hiện' : 'Chưa hoàn thành'),
    status_color: item.status_color || (status === 'completed' ? '#22C55E' : status === 'in_progress' ? '#0284C7' : '#f87171'),
    is_semi_product: item.is_semi_product,

    // 2. CÁC BIẾN TƯƠNG THÍCH VỚI COMPONENT CŨ
    time: timeCol,
    productCode: item.item_code || item.productCode || '',
    orderCode: item.reference_no_detail || item.orderCode || '',
    title: item.item_name || item.title || '',
    unit: item.unit_name || item.unit || 'Bộ',
    note: item.variation_text || item.note || '(None)',
    endTime: timeEndText.replace('Kết thúc: ', ''),
    assignee: item.staff_name || item.assignee || '',
    raw: item,
  };
};

// Trích xuất danh sách tasks từ data.groups và pagination từ payload API
const extractApiData = (res, currentP, pageLimit) => {
  let list = [];
  let nextMore = false;
  let groups = [];
  let pagination = null;

  const dataPayload = res?.data ?? res;

  // Lấy pagination từ API
  pagination = dataPayload?.pagination ?? res?.pagination ?? null;

  // Data của danh sách nhiệm vụ nằm trong data.groups
  if (Array.isArray(dataPayload?.groups)) {
    groups = dataPayload.groups;
    list = dataPayload.groups.flatMap(g => (Array.isArray(g?.tasks) ? g.tasks : []));
  } else if (Array.isArray(dataPayload?.data)) {
    list = dataPayload.data;
  } else if (Array.isArray(dataPayload?.items)) {
    list = dataPayload.items;
  } else if (Array.isArray(dataPayload?.tasks)) {
    list = dataPayload.tasks;
  } else if (Array.isArray(dataPayload)) {
    list = dataPayload;
  }

  // Xác định còn trang tiếp theo hay không dựa vào pagination
  if (pagination) {
    const p = Number(pagination.page ?? currentP);
    const totalPages = Number(pagination.total_pages ?? Math.ceil((pagination.total || 0) / pageLimit));
    nextMore = p < totalPages;
  } else {
    nextMore = list.length >= pageLimit;
  }

  return { list, nextMore, groups, pagination };
};

const EmbeddedCalendar = () => {
  const router = useRouter();

  // Mặc định ngày hiện tại (hôm nay)
  const defaultDate = new Date();

  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const selectedDateKey = toDateKey(selectedDate);
  const [selectedStage, setSelectedStage] = useState('Dập nắp lõ giữa');
  const [selectedStageId, setSelectedStageId] = useState(2); // Mặc định stage_id=2 theo mô tả API
  const [isMonthExpanded, setIsMonthExpanded] = useState(false);
  const [tasks, setTasks] = useState({});
  const limit = 10;

  // Sử dụng hook useInfiniteStaffStageCalendar đồng bộ chuẩn React Query của web
  const {
    data: calendarData,
    isLoading,
    isFetching,
    isFetchingNextPage: isLoadingMore,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteStaffStageCalendar(
    {
      stage_id: selectedStageId,
      date: selectedDateKey,
      limit,
    },
    {
      enabled: !!selectedStageId,
    }
  );

  // Khoảng ngày của tháng đang hiển thị (ngày đầu và ngày cuối tháng)
  const monthRange = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    return {
      from_date: toDateKey(new Date(year, month, 1)),
      to_date: toDateKey(new Date(year, month + 1, 0)),
    };
  }, [selectedDate]);

  // API check các ngày có nhiệm vụ để hiển thị dấu chấm trên lịch
  const { data: checkTasksData } = useCheckTasksByDate(
    { stage_id: selectedStageId, ...monthRange },
    { enabled: !!selectedStageId }
  );

  const markedDates = useMemo(() => extractMarkedDates(checkTasksData), [checkTasksData]);

  // Trích xuất danh sách tasks từ các trang phân trang đã tải về
  const apiTasks = useMemo(() => {
    if (!calendarData?.pages || calendarData.pages.length === 0) return [];
    return calendarData.pages.flatMap((pageData, pageIdx) => {
      const { list } = extractApiData(pageData, pageIdx + 1, limit);
      return list.map((item, idx) => mapApiTaskToCalendarTask(item, pageIdx * limit + idx)).filter(Boolean);
    });
  }, [calendarData?.pages, limit]);

  // Cập nhật tasks theo ngày để hiển thị các chấm đỏ trên lịch
  useEffect(() => {
    if (!calendarData?.pages) return;
    setTasks(prev => {
      const next = { ...prev };
      calendarData.pages.forEach((pageData, pageIdx) => {
        const { groups } = extractApiData(pageData, pageIdx + 1, limit);
        if (Array.isArray(groups)) {
          groups.forEach(g => {
            if (g.date && Array.isArray(g.tasks)) {
              next[g.date] = g.tasks.map((t, i) => mapApiTaskToCalendarTask(t, i)).filter(Boolean);
            }
          });
        }
      });
      return next;
    });
  }, [calendarData?.pages, limit]);

  // Cập nhật tên công đoạn hiện tại nếu backend trả về current_stage
  useEffect(() => {
    const firstPage = calendarData?.pages?.[0];
    if (firstPage?.data?.current_stage?.name) {
      setSelectedStage(firstPage.data.current_stage.name);
    }
  }, [calendarData?.pages]);

  // State điều khiển luồng chi tiết lệnh sản xuất & popup hoàn thành & chọn công đoạn
  const [activeTask, setActiveTask] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [isSelectingStage, setIsSelectingStage] = useState(false);

  const listScrollRef = useRef(null);

  // Nhận stage_id từ URL query nếu có (ví dụ: ?stage_id=2)
  useEffect(() => {
    if (router.isReady && router.query.stage_id) {
      const sId = Number(router.query.stage_id);
      if (sId && sId !== selectedStageId) {
        setSelectedStageId(sId);
      }
    }
  }, [router.isReady, router.query.stage_id]);

  // Xử lý scroll để gọi phân trang khi cuộn xuống gần cuối danh sách
  const handleScroll = useCallback(
    e => {
      const target = e.target;
      if (!target) return;
      const { scrollTop, scrollHeight, clientHeight } = target;
      const scrollBottom = scrollHeight - scrollTop - clientHeight;

      if (scrollBottom < 100 && hasNextPage && !isLoadingMore && !isLoading) {
        fetchNextPage();
      }
    },
    [hasNextPage, isLoadingMore, isLoading, fetchNextPage]
  );

  // Khi đổi công đoạn, xóa tasks cũ
  useEffect(() => {
    setTasks({});
  }, [selectedStageId]);

  // Xử lý khi chọn công đoạn mới: giữ nguyên ngày đang chọn
  const handleSelectStage = newStage => {
    let stageName = newStage;
    let stageId = null;

    if (typeof newStage === 'object' && newStage !== null) {
      stageName = newStage.name || '';
      stageId = newStage.id ?? 2;
    }

    setSelectedStage(stageName);
    if (stageId) {
      setSelectedStageId(stageId);
    }
    // Giữ nguyên ngày đang chọn (selectedDate), chỉ đóng màn hình chọn công đoạn
    setTasks({});
    setIsSelectingStage(false);
  };

  // Dòng hiển thị thứ, ngày/tháng/năm trên đầu danh sách (VD: Thứ Ba, 17/11/2026)
  const formattedHeaderDate = useMemo(() => {
    const dayOfWeek = FULL_WEEKDAYS[selectedDate.getDay()];
    const day = pad(selectedDate.getDate());
    const month = pad(selectedDate.getMonth() + 1);
    const year = selectedDate.getFullYear();
    return `${dayOfWeek}, ${day}/${month}/${year}`;
  }, [selectedDate]);

  // Danh sách công việc của ngày đang chọn: CHỈ LẤY TỪ API (không lấy dữ liệu ảo hay dữ liệu cũ)
  const currentDayTasks = useMemo(() => {
    return apiTasks || [];
  }, [apiTasks]);

  // Các ngày trong tháng chia theo từng tuần (mỗi tuần 7 ngày)
  const monthWeeks = useMemo(() => {
    const days = getMonthGridDays(selectedDate.getFullYear(), selectedDate.getMonth());
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  }, [selectedDate]);

  // Vị trí tuần chứa ngày đang chọn
  const selectedWeekIndex = useMemo(() => {
    const idx = monthWeeks.findIndex(week =>
      week.some(d => toDateKey(d) === selectedDateKey)
    );
    return idx !== -1 ? idx : 0;
  }, [monthWeeks, selectedDateKey]);

  // Đổi tuần / tháng
  const handleNavigate = step => {
    const nextDate = new Date(selectedDate);
    if (isMonthExpanded) {
      nextDate.setMonth(selectedDate.getMonth() + step);
    } else {
      nextDate.setDate(selectedDate.getDate() + step * 7);
    }
    setSelectedDate(nextDate);
  };

  // Tự động cuộn mượt lên đầu danh sách khi chuyển ngày
  useEffect(() => {
    if (listScrollRef.current) {
      const scrollEl =
        typeof listScrollRef.current.getScrollElement === 'function'
          ? listScrollRef.current.getScrollElement()
          : listScrollRef.current?.querySelector?.('.simplebar-content-wrapper') ||
          listScrollRef.current;
      if (scrollEl && typeof scrollEl.scrollTo === 'function') {
        scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [selectedDateKey]);

  // Xác nhận hoàn thành lệnh sản xuất từ popup
  const handleConfirmComplete = () => {
    if (activeTask) {
      setTasks(prev => {
        const dayTasks = prev[selectedDateKey] || [];
        const updated = dayTasks.map(t => (t.id === activeTask.id ? { ...t, status: 'completed' } : t));
        return { ...prev, [selectedDateKey]: updated };
      });
    }
    setShowCompleteModal(false);
    setActiveTask(null);
  };

  return (
    <>
      <Head>
        <title>{selectedStage} - Lịch công việc</title>
        <meta name='viewport' content='width=device-width, initial-scale=1, maximum-scale=1' />
      </Head>

      {/* CONTAINER KHUNG DI ĐỘNG / EMBED */}
      <div className='h-dvh w-full bg-[#F5F8FC] flex flex-col items-center text-[#1F2937] antialiased overflow-hidden'>
        <div className='w-full max-w-md bg-white h-full flex flex-col shadow-sm overflow-hidden relative'>

          {/* 1. HEADER CỐ ĐỊNH PHÍA TRÊN (HEADER CAO 70PX, CHỮ TO RÕ) */}
          {!isSelectingStage && (
            activeTask ? (
              /* MÀN HÌNH CHI TIẾT (DETAIL): ĐỂ NGUYÊN NHƯ CŨ THEO ẢNH MẪU */
              <div className='w-full h-[70px] bg-[#41B2EE] px-4 flex items-center justify-between shrink-0 shadow-xs z-20'>
                <div className='flex items-center gap-2.5 min-w-0'>
                  <button
                    type='button'
                    onClick={() => setActiveTask(null)}
                    className='text-white p-1 hover:bg-white/20 rounded-full transition-colors cursor-pointer shrink-0 -ml-1'
                    title='Quay lại lịch'
                  >
                    <svg className='size-6' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round'>
                      <path d='m15 18-6-6 6-6' />
                    </svg>
                  </button>
                  <h1 className='text-white text-[20px] 2xl:text-[22px] font-bold tracking-tight truncate'>
                    {selectedStage}
                  </h1>
                </div>
                <button
                  type='button'
                  onClick={() => setIsSelectingStage(true)}
                  className='bg-white text-[#41B2EE] font-bold text-[13.5px] px-4 py-2 rounded-2xl shadow-sm hover:bg-white/95 active:scale-95 transition-all cursor-pointer shrink-0'
                >
                  Chọn công đoạn
                </button>
              </div>
            ) : (
              /* MÀN HÌNH LỊCH BÊN NGOÀI: THEO HEADER MỚI (CAO 70PX, CHỮ TO, MŨI TÊN ĐƠN TIÊU CHUẨN) */
              <div className='w-full shrink-0 z-20 shadow-xs'>
                {/* Thanh màu xanh: Lịch sản xuất (cao 70px) */}
                {/* <div className='w-full h-[70px] bg-[#41B2EE] px-4 flex items-center justify-center relative'>
                  <h1 className='text-white text-[22px] font-bold tracking-tight text-center'>
                    Lịch sản xuất
                  </h1>
                </div> */}

                {/* Thanh chọn công đoạn: chữ công đoạn to hơn, dùng mũi tên đơn bình thường */}
                <div className='w-full bg-white px-4 pt-3 pb-2.5 flex items-center justify-between'>
                  <button
                    type='button'
                    onClick={() => setIsSelectingStage(true)}
                    className='flex items-center gap-2 group cursor-pointer text-[#0066FF] hover:text-[#0052CC] transition-colors py-0.5'
                  >
                    <span className='font-bold text-[22px] tracking-tight'>
                      {selectedStage || 'Dập nắp lõ giữa'}
                    </span>
                    {/* Mũi tên đơn tiêu chuẩn */}
                    <svg
                      className='size-4 text-[#0066FF] group-hover:translate-y-0.5 transition-transform'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2.6'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <polyline points='6 9 12 15 18 9' />
                    </svg>
                  </button>
                </div>
              </div>
            )
          )}

          {/* 2. NỘI DUNG CHÍNH: CHỌN CÔNG ĐOẠN / LỊCH CÔNG VIỆC / CHI TIẾT LỆNH SẢN XUẤT */}
          {isSelectingStage ? (
            <SelectStageView
              currentStage={selectedStage}
              onSelectStage={handleSelectStage}
              onBack={() => setIsSelectingStage(false)}
            />
          ) : !activeTask ? (
            <CalendarView
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              selectedDateKey={selectedDateKey}
              formattedHeaderDate={formattedHeaderDate}
              isMonthExpanded={isMonthExpanded}
              setIsMonthExpanded={setIsMonthExpanded}
              handleNavigate={handleNavigate}
              monthWeeks={monthWeeks}
              selectedWeekIndex={selectedWeekIndex}
              tasks={tasks}
              markedDates={markedDates}
              currentDayTasks={currentDayTasks}
              onSelectTask={task => setActiveTask(task)}
              listScrollRef={listScrollRef}
              isLoading={isLoading || (isFetching && !isLoadingMore)}
              isLoadingMore={isLoadingMore}
              onScroll={handleScroll}
              selectedStage={selectedStage}
            />
          ) : (
            <TaskDetailView
              activeTask={activeTask}
              selectedDate={selectedDate}
              onOpenCompleteModal={() => setShowCompleteModal(true)}
            />
          )}

          {/* 3. POPUP HOÀN THÀNH LỆNH SẢN XUẤT */}
          <CompleteOrderModal
            isOpen={showCompleteModal}
            onClose={() => setShowCompleteModal(false)}
            onConfirm={handleConfirmComplete}
            activeTask={activeTask}
          />
        </div>
      </div>
    </>
  );
};

export default EmbeddedCalendar;

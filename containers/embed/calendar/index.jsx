import Head from 'next/head';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarView } from './components/CalendarView';
import { CompleteOrderModal } from './components/CompleteOrderModal';
import { TaskDetailView } from './components/TaskDetailView';

const FULL_WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const STORAGE_KEY = 'embed_calendar_tasks_v6';
const STAGE_KEY = 'embed_calendar_stage';

// Danh sách các ngày có dữ liệu công việc mẫu cho demo (chỉ một vài ngày trong tháng)
const DEMO_TASK_DATES = [
  '2026-11-06',
  '2026-11-11',
  '2026-11-16',
  '2026-11-17',
  '2026-11-18',
  '2026-11-20',
  '2026-11-24',
];

const pad = value => String(value).padStart(2, '0');
const toDateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Danh mục sản phẩm & chi tiết MRP mẫu
const MRP_PRODUCTS = [
  { productCode: 'NAPDAUF5253LL', title: 'NẮP DẦU F5253 LỔ LỚN EF1114', unit: 'Cái', qty: 120 },
  { productCode: 'BC-PT001', title: 'BỘ CHÂN ĐẾ PT001', unit: 'Cái', qty: 60 },
  { productCode: 'GH-TR002', title: 'GIÁ ĐỠ TR002', unit: 'Cái', qty: 30 },
  { productCode: 'NP-LK004', title: 'NẮP LÕI KHÓA LK004', unit: 'Cái', qty: 200 },
  { productCode: 'BT-KE005', title: 'BÁT KẸP KE005', unit: 'Cái', qty: 80 },
  { productCode: 'VT-ĐT006', title: 'VÍT ĐẶT ĐT006', unit: 'Cái', qty: 500 },
  { productCode: 'PK-MT007', title: 'PHỤ KIỆN MẶT MT007', unit: 'Cái', qty: 150 },
  { productCode: 'TN-CD008', title: 'TAY NẮM CỬA NHÔM CD008', unit: 'Cái', qty: 90 },
  { productCode: 'BL-GC009', title: 'BẢN LỀ GIẢM CHẤN GC009', unit: 'Cái', qty: 240 },
  { productCode: 'KN-VF010', title: 'KHUNG NHÔM VIỀN ĐỊNH HÌNH VF010', unit: 'Bộ', qty: 45 },
  { productCode: 'VH-DC011', title: 'VỎ HỘP ĐỘNG CƠ DC011', unit: 'Cái', qty: 75 },
  { productCode: 'OD-GH012', title: 'ỐNG DẪN HƯỚNG TRỤC GH012', unit: 'Cái', qty: 320 },
  { productCode: 'ND-TR013', title: 'NẮP ĐÁY TRÒN F45 TR013', unit: 'Cái', qty: 180 },
  { productCode: 'TH-CK014', title: 'THANH TRƯỢT CƠ KHÍ CK014', unit: 'Thanh', qty: 110 },
  { productCode: 'VP-CT015', title: 'VÒNG PHỚT CHẮN DẦU CT015', unit: 'Cái', qty: 400 },
];

const TIME_SLOTS = [
  { time: '18:30', end: '18:55', defaultStatus: 'completed' },
  { time: '17:00', end: '17:15', defaultStatus: 'completed' },
  { time: '15:30', end: '15:45', defaultStatus: 'pending' },
  { time: '14:00', end: '14:30', defaultStatus: 'completed' },
  { time: '13:00', end: '13:20', defaultStatus: 'in_progress' },
  { time: '11:30', end: '11:55', defaultStatus: 'pending' },
  { time: '10:00', end: '10:30', defaultStatus: 'completed' },
  { time: '08:30', end: '09:05', defaultStatus: 'completed' },
  { time: '07:15', end: '07:50', defaultStatus: 'completed' },
];

// Hàm sinh danh sách các lệnh sản xuất cho các ngày demo
const createDefaultTasksForDate = dateStr => {
  if (!DEMO_TASK_DATES.includes(dateStr)) {
    return [];
  }

  const [year, month, day] = dateStr.split('-');
  const dateFormatted = `${day}/${month}/${year}`;
  const dayNum = parseInt(day, 10) || 17;

  // Đối với ngày 17/11/2026, khớp chính xác 100% theo ảnh mẫu
  if (dateStr === '2026-11-17') {
    return [
      {
        id: 'task-17-0',
        time: '18:30',
        productCode: 'TN-CD008',
        orderCode: 'LSXCT-161026305',
        title: 'TAY NẮM CỬA NHÔM CD008',
        quantity: 90,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 18:55',
        status: 'completed',
      },
      {
        id: 'task-17-1',
        time: '17:00',
        productCode: 'NAPDAUF5253LL',
        orderCode: 'LSXCT-161026306',
        title: 'NẮP DẦU F5253 LỔ LỚN EF1114',
        quantity: 120,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 17:15',
        status: 'completed',
      },
      {
        id: 'task-17-2',
        time: '15:30',
        productCode: 'BC-PT001',
        orderCode: 'LSXCT-161026307',
        title: 'BỘ CHÂN ĐẾ PT001',
        quantity: 60,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 15:45',
        status: 'pending',
      },
      {
        id: 'task-17-3',
        time: '14:00',
        productCode: 'GH-TR002',
        orderCode: 'LSXCT-161026308',
        title: 'GIÁ ĐỠ TR002',
        quantity: 30,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 14:30',
        status: 'completed',
      },
      {
        id: 'task-17-4',
        time: '13:00',
        productCode: 'NP-LK004',
        orderCode: 'LSXCT-161026309',
        title: 'NẮP LÕI KHÓA LK004',
        quantity: 200,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 13:20',
        status: 'in_progress',
      },
      {
        id: 'task-17-5',
        time: '11:30',
        productCode: 'BT-KE005',
        orderCode: 'LSXCT-161026310',
        title: 'BÁT KẸP KE005',
        quantity: 80,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 11:55',
        status: 'pending',
      },
      {
        id: 'task-17-6',
        time: '10:00',
        productCode: 'VT-ĐT006',
        orderCode: 'LSXCT-161026311',
        title: 'VÍT ĐẶT ĐT006',
        quantity: 500,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 10:30',
        status: 'completed',
      },
      {
        id: 'task-17-7',
        time: '08:30',
        productCode: 'PK-MT007',
        orderCode: 'LSXCT-161026312',
        title: 'PHỤ KIỆN MẶT MT007',
        quantity: 150,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 09:05',
        status: 'completed',
      },
      {
        id: 'task-17-8',
        time: '07:15',
        productCode: 'BL-GC009',
        orderCode: 'LSXCT-161026314',
        title: 'BẢN LỀ GIẢM CHẤN GC009',
        quantity: 240,
        unit: 'Cái',
        note: '(None)',
        endTime: '17/11/2026 07:50',
        status: 'completed',
      },
    ];
  }

  // Sinh danh sách từ 5 đến 8 lệnh sản xuất phong phú cho các ngày demo khác
  const taskCount = 5 + (dayNum % 4);
  const slots = TIME_SLOTS.slice(0, taskCount);

  return slots.map((slot, idx) => {
    const prodIdx = (dayNum + idx * 3) % MRP_PRODUCTS.length;
    const prod = MRP_PRODUCTS[prodIdx];
    const orderNum = 161026300 + (dayNum * 10) + idx;

    const statusCycle = ['completed', 'pending', 'completed', 'in_progress', 'completed', 'pending'];
    const status = statusCycle[(dayNum + idx) % statusCycle.length];

    const qtyFactor = ((dayNum * 7 + idx * 11) % 5) + 1;
    const quantity = prod.qty * (qtyFactor > 3 ? 2 : 1);

    return {
      id: `task-${dateStr}-${idx}`,
      time: slot.time,
      productCode: prod.productCode,
      orderCode: `LSXCT-${orderNum}`,
      title: prod.title,
      quantity,
      unit: prod.unit,
      note: '(None)',
      endTime: `${dateFormatted} ${slot.end}`,
      status,
    };
  });
};

// Khởi tạo bộ dữ liệu demo cho một số ngày trong tháng
const buildInitialTasks = () => {
  const result = {};

  DEMO_TASK_DATES.forEach(key => {
    result[key] = createDefaultTasksForDate(key);
  });

  return result;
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

const EmbeddedCalendar = () => {
  // Mặc định ngày 17/11/2026 theo ảnh mẫu
  const defaultDate = new Date(2026, 10, 17);

  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [selectedStage, setSelectedStage] = useState('Dập nắp lõ giữa');
  const [isMonthExpanded, setIsMonthExpanded] = useState(false);
  const [tasks, setTasks] = useState({});
  const [hydrated, setHydrated] = useState(false);

  // State điều khiển luồng chi tiết lệnh sản xuất & popup hoàn thành
  const [activeTask, setActiveTask] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const listScrollRef = useRef(null);

  // Đọc dữ liệu từ localStorage
  useEffect(() => {
    try {
      const storedTasks = window.localStorage.getItem(STORAGE_KEY);
      const storedStage = window.localStorage.getItem(STAGE_KEY);

      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        setTasks(buildInitialTasks());
      }

      if (storedStage) {
        setSelectedStage(storedStage);
      }
    } catch {
      setTasks(buildInitialTasks());
    }
    setHydrated(true);
  }, []);

  // Lưu dữ liệu vào localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      window.localStorage.setItem(STAGE_KEY, selectedStage);
    } catch { }
  }, [tasks, selectedStage, hydrated]);

  const selectedDateKey = toDateKey(selectedDate);

  // Dòng hiển thị thứ, ngày/tháng/năm trên đầu danh sách (VD: Thứ Ba, 17/11/2026)
  const formattedHeaderDate = useMemo(() => {
    const dayOfWeek = FULL_WEEKDAYS[selectedDate.getDay()];
    const day = pad(selectedDate.getDate());
    const month = pad(selectedDate.getMonth() + 1);
    const year = selectedDate.getFullYear();
    return `${dayOfWeek}, ${day}/${month}/${year}`;
  }, [selectedDate]);

  // Danh sách công việc của ngày đang chọn
  const currentDayTasks = useMemo(() => {
    return tasks[selectedDateKey] || [];
  }, [tasks, selectedDateKey]);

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
        const dayTasks = prev[selectedDateKey] || createDefaultTasksForDate(selectedDateKey);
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

          {/* 1. HEADER CỐ ĐỊNH PHÍA TRÊN */}
          <div className='w-full bg-[#41B2EE] px-4 py-4 flex items-center justify-between shrink-0 shadow-xs z-20'>
            <div className='flex items-center gap-2 min-w-0'>
              {activeTask && (
                <button
                  type='button'
                  onClick={() => setActiveTask(null)}
                  className='text-white p-1 hover:bg-white/20 rounded-full transition-colors cursor-pointer shrink-0 -ml-1'
                  title='Quay lại lịch'
                >
                  <svg className='size-5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round'>
                    <path d='m15 18-6-6 6-6' />
                  </svg>
                </button>
              )}
              <h1 className='text-white text-[19px] 2xl:text-[21px] font-bold tracking-tight truncate'>
                {selectedStage}
              </h1>
            </div>
            <button
              type='button'
              className='bg-white text-[#41B2EE] font-bold text-[13px] px-3.5 py-1.5 rounded-2xl shadow-sm hover:bg-white/95 active:scale-95 transition-all cursor-pointer shrink-0'
            >
              Chọn công đoạn
            </button>
          </div>

          {/* 2. NỘI DUNG CHÍNH: CHUYỂN ĐỔI GIỮA LỊCH CÔNG VIỆC VÀ CHI TIẾT LỆNH SẢN XUẤT */}
          {!activeTask ? (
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
              currentDayTasks={currentDayTasks}
              onSelectTask={task => setActiveTask(task)}
              listScrollRef={listScrollRef}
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

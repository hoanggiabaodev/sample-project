import Head from 'next/head';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarView } from './components/CalendarView';
import { CompleteOrderModal } from './components/CompleteOrderModal';
import { SelectStageView } from './components/SelectStageView';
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

// Danh mục dữ liệu nhiệm vụ mẫu theo từng công đoạn cụ thể
const STAGE_SPECIFIC_ITEMS = {
  'Đóng gói thành phẩm': [
    { productCode: 'DG-VH011', orderCode: 'LSXCT-161026401', title: 'ĐÓNG THÙNG CARTON VỎ ĐỘNG CƠ DC011', quantity: 75, unit: 'Thùng', time: '17:00', endTime: '17/11/2026 17:30', status: 'completed' },
    { productCode: 'DG-BL009', orderCode: 'LSXCT-161026402', title: 'ĐÓNG HỘP BẢN LỀ GIẢM CHẤN GC009', quantity: 240, unit: 'Hộp', time: '15:30', endTime: '17/11/2026 16:00', status: 'in_progress' },
    { productCode: 'DG-TN008', orderCode: 'LSXCT-161026403', title: 'ĐÓNG KIỆN TAY NẮM CỬA NHÔM CD008', quantity: 90, unit: 'Kiện', time: '14:00', endTime: '17/11/2026 14:30', status: 'pending' },
    { productCode: 'DG-PT001', orderCode: 'LSXCT-161026404', title: 'ĐÓNG GÓI BỘ CHÂN ĐẾ PT001', quantity: 60, unit: 'Bộ', time: '10:30', endTime: '17/11/2026 11:00', status: 'completed' },
  ],
  'Quấn chỉ': [
    { productCode: 'QC-DC011', orderCode: 'LSXCT-161026411', title: 'QUẤN CHỈ ĐỘNG CƠ DC011', quantity: 150, unit: 'Cuộn', time: '16:30', endTime: '17/11/2026 17:00', status: 'completed' },
    { productCode: 'QC-TR002', orderCode: 'LSXCT-161026412', title: 'QUẤN CHỈ CUỘN CẢM BIẾN TR002', quantity: 90, unit: 'Cuộn', time: '15:00', endTime: '17/11/2026 15:30', status: 'in_progress' },
    { productCode: 'QC-CK014', orderCode: 'LSXCT-161026413', title: 'QUẤN CHỈ THANH TRƯỢT CK014', quantity: 110, unit: 'Cuộn', time: '13:30', endTime: '17/11/2026 14:00', status: 'completed' },
    { productCode: 'QC-LK004', orderCode: 'LSXCT-161026414', title: 'QUẤN CHỈ CUỘN KHÓA LK004', quantity: 200, unit: 'Cuộn', time: '10:00', endTime: '17/11/2026 10:30', status: 'completed' },
  ],
  'Xả tôn, xả lưới, xả giấy': [
    { productCode: 'XT-CU001', orderCode: 'LSXCT-161026421', title: 'XẢ TÔN MẠ KẼM CUỘN 1.2MM', quantity: 500, unit: 'Mét', time: '17:00', endTime: '17/11/2026 17:45', status: 'completed' },
    { productCode: 'XL-IN002', orderCode: 'LSXCT-161026422', title: 'XẢ LƯỚI THÉP CHỐNG GỈ INOX 304', quantity: 80, unit: 'Tấm', time: '14:30', endTime: '17/11/2026 15:15', status: 'in_progress' },
    { productCode: 'XG-A3242', orderCode: 'LSXCT-161026423', title: 'XẢ GIẤY CÁCH ĐIỆN A3242', quantity: 250, unit: 'Cuộn', time: '11:00', endTime: '17/11/2026 11:45', status: 'completed' },
  ],
  'Dập dằn': [
    { productCode: 'DD-KE005', orderCode: 'LSXCT-161026431', title: 'DẬP DẰN BÁT KẸP KE005', quantity: 160, unit: 'Cái', time: '16:00', endTime: '17/11/2026 16:30', status: 'completed' },
    { productCode: 'DD-TR013', orderCode: 'LSXCT-161026432', title: 'DẬP DẰN NẮP ĐÁY TRÒN TR013', quantity: 180, unit: 'Cái', time: '13:30', endTime: '17/11/2026 14:00', status: 'in_progress' },
    { productCode: 'DD-PT001', orderCode: 'LSXCT-161026433', title: 'DẬP DẰN KHUNG CHÂN ĐẾ PT001', quantity: 60, unit: 'Cái', time: '09:30', endTime: '17/11/2026 10:00', status: 'completed' },
  ],
  'Cắt , dán nỉ': [
    { productCode: 'CD-VF010', orderCode: 'LSXCT-161026441', title: 'CẮT NỈ TIÊU ÂM KHUNG NHÔM VF010', quantity: 90, unit: 'Tấm', time: '15:30', endTime: '17/11/2026 16:15', status: 'completed' },
    { productCode: 'DN-CD008', orderCode: 'LSXCT-161026442', title: 'DÁN NỈ GIẢM CHẤN TAY NẮM CD008', quantity: 180, unit: 'Cái', time: '13:00', endTime: '17/11/2026 13:45', status: 'in_progress' },
  ],
  'Sấy giấy': [
    { productCode: 'SG-A3242', orderCode: 'LSXCT-161026451', title: 'SẤY KHÔ GIẤY CÁCH ĐIỆN A3242', quantity: 45, unit: 'Lô', time: '16:00', endTime: '17/11/2026 17:00', status: 'completed' },
    { productCode: 'SG-LK004', orderCode: 'LSXCT-161026452', title: 'SẤY GIẤY ĐỆM LÕI KHÓA LK004', quantity: 60, unit: 'Lô', time: '11:00', endTime: '17/11/2026 12:00', status: 'in_progress' },
  ],
  'Dập nắp': [
    { productCode: 'DN-EF111', orderCode: 'LSXCT-161026461', title: 'DẬP NẮP ĐỊNH HÌNH TIÊU CHUẨN', quantity: 250, unit: 'Cái', time: '17:00', endTime: '17/11/2026 17:30', status: 'completed' },
    { productCode: 'DN-TR013', orderCode: 'LSXCT-161026462', title: 'DẬP NẮP ĐÁY TRÒN F45 TR013', quantity: 180, unit: 'Cái', time: '14:00', endTime: '17/11/2026 14:30', status: 'in_progress' },
  ],
  'Dập nắp lỗ lớn': [
    { productCode: 'NAPDAUF5253LL', orderCode: 'LSXCT-161026471', title: 'NẮP DẦU F5253 LỔ LỚN EF1114', quantity: 220, unit: 'Cái', time: '17:00', endTime: '17/11/2026 17:30', status: 'completed' },
    { productCode: 'NL-GH012', orderCode: 'LSXCT-161026472', title: 'NẮP LỚN ỐNG DẪN TRỤC GH012', quantity: 140, unit: 'Cái', time: '13:30', endTime: '17/11/2026 14:00', status: 'in_progress' },
  ],
  'In nắp lỗ nhỏ': [
    { productCode: 'IN-EF110', orderCode: 'LSXCT-161026481', title: 'IN MÃ KỸ THUẬT NẮP LỖ NHỎ EF11', quantity: 350, unit: 'Cái', time: '15:30', endTime: '17/11/2026 16:00', status: 'completed' },
    { productCode: 'IN-DC011', orderCode: 'LSXCT-161026482', title: 'IN LOGO VỎ HỘP ĐỘNG CƠ DC011', quantity: 120, unit: 'Cái', time: '10:30', endTime: '17/11/2026 11:00', status: 'in_progress' },
  ],
  'dán ron lỗ lớn': [
    { productCode: 'DR-F5253', orderCode: 'LSXCT-161026491', title: 'DÁN RON CAO SU NẮP LỖ LỚN EF1114', quantity: 190, unit: 'Cái', time: '16:00', endTime: '17/11/2026 16:30', status: 'completed' },
    { productCode: 'DR-CT015', orderCode: 'LSXCT-161026492', title: 'DÁN VÒNG PHỚT CHẮN DẦU CT015', quantity: 400, unit: 'Cái', time: '14:00', endTime: '17/11/2026 14:30', status: 'in_progress' },
  ],
  'Xả lưới ngoài': [
    { productCode: 'XL-NG001', orderCode: 'LSXCT-161026501', title: 'XẢ LƯỚI THÉP NGOÀI BẢO VỆ F45', quantity: 70, unit: 'Cuộn', time: '15:00', endTime: '17/11/2026 15:45', status: 'completed' },
    { productCode: 'XL-VF010', orderCode: 'LSXCT-161026502', title: 'XẢ LƯỚI NHÔM KHUNG VIỀN VF010', quantity: 95, unit: 'Cuộn', time: '11:30', endTime: '17/11/2026 12:15', status: 'in_progress' },
  ],
};

// Hàm sinh danh sách các lệnh sản xuất cho các ngày demo theo công đoạn
const createDefaultTasksForDate = (dateStr, stageName = 'Dập nắp lõ giữa') => {
  if (!DEMO_TASK_DATES.includes(dateStr)) {
    return [];
  }

  const [year, month, day] = dateStr.split('-');
  const dateFormatted = `${day}/${month}/${year}`;
  const dayNum = parseInt(day, 10) || 17;
  const isDefaultStage = stageName.includes('lỗ giữa') || stageName.includes('lõ giữa');

  // Đối với ngày 17/11/2026
  if (dateStr === '2026-11-17') {
    if (!isDefaultStage && STAGE_SPECIFIC_ITEMS[stageName]) {
      return STAGE_SPECIFIC_ITEMS[stageName].map((item, idx) => ({
        id: `task-17-${idx}`,
        ...item,
        note: '(None)',
      }));
    }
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
      assignee: 'HỒ CÔNG TÚ UYÊN',
    };
  });
};

// Khởi tạo bộ dữ liệu demo cho một số ngày trong tháng theo công đoạn
const buildInitialTasks = (stageName = 'Dập nắp lõ giữa') => {
  const result = {};

  DEMO_TASK_DATES.forEach(key => {
    result[key] = createDefaultTasksForDate(key, stageName);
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
  const [isLoading, setIsLoading] = useState(false);

  // State điều khiển luồng chi tiết lệnh sản xuất & popup hoàn thành & chọn công đoạn
  const [activeTask, setActiveTask] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [isSelectingStage, setIsSelectingStage] = useState(false);

  const listScrollRef = useRef(null);

  // Xử lý khi chọn công đoạn mới: giả lập hiệu ứng tải lại dữ liệu (loading)
  const handleSelectStage = newStage => {
    setSelectedStage(newStage);
    setIsSelectingStage(false);
    setIsLoading(true);

    setTimeout(() => {
      const refreshedTasks = buildInitialTasks(newStage);
      setTasks(refreshedTasks);
      setIsLoading(false);
    }, 600);
  };

  // Đọc dữ liệu từ localStorage
  useEffect(() => {
    try {
      const storedTasks = window.localStorage.getItem(STORAGE_KEY);
      const storedStage = window.localStorage.getItem(STAGE_KEY);

      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        setTasks(buildInitialTasks(storedStage || 'Dập nắp lõ giữa'));
      }

      if (storedStage) {
        setSelectedStage(storedStage);
      }
    } catch {
      setTasks(buildInitialTasks('Dập nắp lõ giữa'));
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
                <div className='w-full h-[70px] bg-[#41B2EE] px-4 flex items-center justify-center relative'>
                  <h1 className='text-white text-[22px] font-bold tracking-tight text-center'>
                    Lịch sản xuất
                  </h1>
                </div>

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
              currentDayTasks={currentDayTasks}
              onSelectTask={task => setActiveTask(task)}
              listScrollRef={listScrollRef}
              isLoading={isLoading}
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

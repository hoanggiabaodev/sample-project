import apiProductionsOrders from '@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders';
import { useCheckTasksByDate, useInfiniteStaffStageCalendar } from '@/hooks/common/useStages';
import useToast from '@/hooks/useToast';
import { useScanCompletedLsx } from '@/managers/api/productions-order/useScanCompletedLsx';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiChevronDown, FiChevronLeft, FiRefreshCw } from 'react-icons/fi';
import { CalendarView } from './components/CalendarView';
import { CompleteOrderModal } from './components/CompleteOrderModal';
import { SelectStageView } from './components/SelectStageView';
import { TaskDetailView } from './components/TaskDetailView';

const FULL_WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const TASK_PAGE_LIMIT = 10;
const PULL_THRESHOLD = 56;
const MAX_PULL_DISTANCE = 84;

const pad = value => String(value).padStart(2, '0');
const toDateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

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
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToast();
  const listScrollRef = useRef(null);
  const pullStartYRef = useRef(null);

  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedStage, setSelectedStage] = useState('Dập nắp lõ giữa');
  const [selectedStageId, setSelectedStageId] = useState(2);
  const [isMonthExpanded, setIsMonthExpanded] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [scanData, setScanData] = useState(null);
  const [endTimerFlag, setEndTimerFlag] = useState(0);
  const [completeTimesheetId, setCompleteTimesheetId] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [isSelectingStage, setIsSelectingStage] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const selectedDateKey = toDateKey(selectedDate);

  const monthRange = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    return {
      from_date: toDateKey(new Date(year, month, 1)),
      to_date: toDateKey(new Date(year, month + 1, 0)),
    };
  }, [selectedDate]);

  const formattedHeaderDate = useMemo(() => {
    const dayOfWeek = FULL_WEEKDAYS[selectedDate.getDay()];
    const day = pad(selectedDate.getDate());
    const month = pad(selectedDate.getMonth() + 1);
    const year = selectedDate.getFullYear();
    return `${dayOfWeek}, ${day}/${month}/${year}`;
  }, [selectedDate]);

  const monthWeeks = useMemo(() => {
    const days = getMonthGridDays(selectedDate.getFullYear(), selectedDate.getMonth());
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  }, [selectedDate]);

  const selectedWeekIndex = useMemo(() => {
    const idx = monthWeeks.findIndex(week =>
      week.some(d => toDateKey(d) === selectedDateKey)
    );
    return idx !== -1 ? idx : 0;
  }, [monthWeeks, selectedDateKey]);

  const {
    data: calendarData,
    isLoading,
    isFetching,
    isFetchingNextPage: isLoadingMore,
    hasNextPage,
    fetchNextPage,
    refetch: refetchCalendar,
  } = useInfiniteStaffStageCalendar(
    {
      stage_id: selectedStageId,
      date: selectedDateKey,
      limit: TASK_PAGE_LIMIT,
    },
    { enabled: !!selectedStageId }
  );

  const { data: checkTasksData, refetch: refetchCheckTasks } = useCheckTasksByDate(
    { stage_id: selectedStageId, ...monthRange },
    { enabled: !!selectedStageId }
  );

  const { mutate: scanCompletedLsx, isPending: isScanning } = useScanCompletedLsx();

  const {
    mutate: fetchActiveStages,
    mutateAsync: fetchActiveStagesAsync,
    data: activeStagesResponse,
    isPending: isLoadingActiveStages,
    reset: resetActiveStages,
  } = useMutation({
    mutationFn: params => apiProductionsOrders.apiActiveStages({ params }),
  });

  const {
    mutate: fetchScanHistory,
    mutateAsync: fetchScanHistoryAsync,
    data: scanHistoryResponse,
    isPending: isLoadingScanHistory,
    reset: resetScanHistory,
  } = useMutation({
    mutationFn: filters => apiProductionsOrders.apiScanCompletedLsxHistory(filters),
  });

  const activeStagesData = activeStagesResponse?.data ?? null;
  const scanHistoryItems = scanHistoryResponse?.data?.items || [];

  const markedDates = useMemo(
    () => new Set(checkTasksData?.data?.dates || []),
    [checkTasksData]
  );

  const currentDayTasks = useMemo(() => {
    if (!calendarData?.pages) return [];
    return calendarData.pages.flatMap(page =>
      (page?.data?.groups || []).flatMap(group => group.tasks || [])
    );
  }, [calendarData?.pages]);

  // Nhận stage_id từ URL query nếu có (ví dụ: ?stage_id=2)
  useEffect(() => {
    if (router.isReady && router.query.stage_id) {
      const sId = Number(router.query.stage_id);
      if (sId && sId !== selectedStageId) {
        setSelectedStageId(sId);
      }
    }
  }, [router.isReady, router.query.stage_id]);

  // Cập nhật tên công đoạn hiện tại từ current_stage
  useEffect(() => {
    const currentStageName = calendarData?.pages?.[0]?.data?.current_stage?.name;
    if (currentStageName) {
      setSelectedStage(currentStageName);
    }
  }, [calendarData?.pages]);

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

  const handleSelectStage = stage => {
    setSelectedStage(stage.name);
    setSelectedStageId(Number(stage.id));
    setIsSelectingStage(false);
  };

  const handleNavigate = step => {
    const nextDate = new Date(selectedDate);
    if (isMonthExpanded) {
      nextDate.setMonth(selectedDate.getMonth() + step);
    } else {
      nextDate.setDate(selectedDate.getDate() + step * 7);
    }
    setSelectedDate(nextDate);
  };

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

  const handleSelectTask = useCallback(
    task => {
      setActiveTask(task);
      setScanData(null);
      setEndTimerFlag(0);
      resetActiveStages();
      resetScanHistory();
      if (!task) return;

      fetchActiveStages({
        po_id: task.po_id,
        poi_id: task.poi_id,
        stage_id: task.stage_id,
        item_variation_id: task.item_variation_id,
        is_product: Number(task.is_semi_product) === 1 ? 0 : 1,
        is_app: 1,
      });
      fetchScanHistory({
        status: 1,
        stage_id: task.stage_id,
        poi_id: task.poi_id,
        item_variation_id: task.item_variation_id,
      });
    },
    [fetchActiveStages, fetchScanHistory, resetActiveStages, resetScanHistory]
  );

  const handleBackToCalendar = () => {
    setActiveTask(null);
    setScanData(null);
    setEndTimerFlag(0);
    resetActiveStages();
    resetScanHistory();
  };

  const handleOpenCompleteModal = useCallback(
    (endTimer = 0, tsId = null) => {
      if (!activeTask || isScanning) return;

      setEndTimerFlag(endTimer);
      setCompleteTimesheetId(tsId);
      setScanData(null);

      scanCompletedLsx(
        {
          pancake_order_id: activeTask.reference_no_detail,
          stage_id: activeTask.stage_id,
          staff_id: checkTasksData?.data?.staff_id,
          is_product: Number(activeTask.is_semi_product) === 1 ? 0 : 1,
        },
        {
          onSuccess: res => {
            if (!res?.isSuccess) {
              showToast('error', res?.message || 'Quét đơn thất bại');
              return;
            }
            const nextScanData = res.data;
            setScanData(nextScanData);
            setShowCompleteModal(true);
          },
          onError: err => {
            showToast('error', err?.response?.data?.message || 'Quét đơn thất bại');
          },
        }
      );
    },
    [activeTask, isScanning, checkTasksData?.data?.staff_id, scanCompletedLsx, showToast]
  );

  const handleConfirmComplete = () => {
    setShowCompleteModal(false);
    setScanData(null);
    setEndTimerFlag(0);
    setCompleteTimesheetId(null);

    if (activeTask) {
      fetchActiveStages({
        po_id: activeTask.po_id,
        poi_id: activeTask.poi_id,
        stage_id: activeTask.stage_id,
        item_variation_id: activeTask.item_variation_id,
        is_product: Number(activeTask.is_semi_product) === 1 ? 0 : 1,
        is_app: 1,
      });
      fetchScanHistory({
        status: 1,
        stage_id: activeTask.stage_id,
        poi_id: activeTask.poi_id,
        item_variation_id: activeTask.item_variation_id,
      });
    }

    queryClient.invalidateQueries({ queryKey: ['api_infinite_staff_stage_calendar'] });
    queryClient.invalidateQueries({ queryKey: ['api_check_tasks_by_date'] });
  };

  // Kiểm tra tất cả phần tử cha có scroll bên trong container đang ở đỉnh (scrollTop <= 0)
  const isAtScrollTop = (target, boundary) => {
    let el = target;
    while (el && el !== boundary) {
      if (el.scrollTop > 0) return false;
      el = el.parentElement;
    }
    return true;
  };

  // Gọi lại API tương ứng với màn hình hiện tại khi vuốt từ trên xuống
  const handlePullRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      if (isSelectingStage) {
        await queryClient.invalidateQueries({ queryKey: ['api_stages_lookup_by_status'] });
      } else if (activeTask) {
        await Promise.all([
          fetchActiveStagesAsync({
            po_id: activeTask.po_id,
            poi_id: activeTask.poi_id,
            stage_id: activeTask.stage_id,
            item_variation_id: activeTask.item_variation_id,
            is_product: Number(activeTask.is_semi_product) === 1 ? 0 : 1,
            is_app: 1,
          }),
          fetchScanHistoryAsync({
            status: 1,
            stage_id: activeTask.stage_id,
            poi_id: activeTask.poi_id,
            item_variation_id: activeTask.item_variation_id,
          }),
        ]);
      } else {
        await Promise.all([refetchCalendar(), refetchCheckTasks()]);
      }
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  }, [
    isRefreshing,
    isSelectingStage,
    activeTask,
    queryClient,
    fetchActiveStagesAsync,
    fetchScanHistoryAsync,
    refetchCalendar,
    refetchCheckTasks,
  ]);

  const handleTouchStart = e => {
    if (isRefreshing || showCompleteModal) return;
    if (e.touches.length !== 1) return;
    if (!isAtScrollTop(e.target, e.currentTarget)) return;
    pullStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = e => {
    if (pullStartYRef.current === null || isRefreshing) return;
    const deltaY = e.touches[0].clientY - pullStartYRef.current;
    if (deltaY > 0) {
      setPullDistance(Math.min(MAX_PULL_DISTANCE, deltaY * 0.45));
    } else {
      pullStartYRef.current = null;
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (pullStartYRef.current === null) return;
    pullStartYRef.current = null;
    if (pullDistance >= PULL_THRESHOLD) {
      setPullDistance(PULL_THRESHOLD);
      handlePullRefresh();
    } else {
      setPullDistance(0);
    }
  };

  return (
    <>
      <Head>
        <title>{selectedStage} - Lịch công việc</title>
        <meta name='viewport' content='width=device-width, initial-scale=1, maximum-scale=1' />
      </Head>

      {/* CONTAINER KHUNG DI ĐỘNG / EMBED */}
      <div className='h-dvh w-full bg-[#F5F8FC] flex flex-col items-center text-[#1F2937] antialiased overflow-hidden'>
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className='w-full max-w-md bg-white h-full flex flex-col shadow-sm overflow-hidden relative overscroll-contain'
        >
          {/* Thanh kéo xuống để làm mới (Pull-to-Refresh) */}
          {(pullDistance > 0 || isRefreshing) && (
            <div
              style={{ height: isRefreshing ? PULL_THRESHOLD : pullDistance }}
              className='w-full flex items-center justify-center gap-2 bg-[#F5F8FC] text-[#0066FF] text-[12.5px] font-medium shrink-0 overflow-hidden transition-[height] duration-150 select-none'
            >
              <FiRefreshCw
                className={`size-4 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`}
                style={
                  !isRefreshing
                    ? { transform: `rotate(${Math.min(180, (pullDistance / PULL_THRESHOLD) * 180)}deg)` }
                    : undefined
                }
              />
              <span>
                {isRefreshing
                  ? 'Đang tải lại...'
                  : pullDistance >= PULL_THRESHOLD
                    ? 'Thả ra để tải lại'
                    : 'Kéo xuống để làm mới'}
              </span>
            </div>
          )}

          {/* 1. HEADER CỐ ĐỊNH PHÍA TRÊN (HEADER CAO 70PX, CHỮ TO RÕ) */}
          {!isSelectingStage && (
            activeTask ? (
              /* MÀN HÌNH CHI TIẾT (DETAIL): ĐỂ NGUYÊN NHƯ CŨ THEO ẢNH MẪU */
              <div className='w-full h-[70px] bg-[#41B2EE] px-4 flex items-center justify-between shrink-0 shadow-xs z-20'>
                <div className='flex items-center gap-2.5 min-w-0'>
                  <button
                    type='button'
                    onClick={handleBackToCalendar}
                    className='text-white p-1 hover:bg-white/20 rounded-full transition-colors cursor-pointer shrink-0 -ml-1'
                    title='Quay lại lịch'
                  >
                    <FiChevronLeft className='size-6' strokeWidth={2.4} />
                  </button>
                  <h1 className='text-white text-[20px] 2xl:text-[22px] font-bold tracking-tight truncate'>
                    {selectedStage}
                  </h1>
                </div>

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
                      {selectedStage}
                    </span>
                    {/* Mũi tên đơn tiêu chuẩn */}
                    <FiChevronDown
                      className='size-4 text-[#0066FF] group-hover:translate-y-0.5 transition-transform'
                      strokeWidth={2.6}
                    />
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
              markedDates={markedDates}
              currentDayTasks={currentDayTasks}
              onSelectTask={handleSelectTask}
              listScrollRef={listScrollRef}
              isLoading={isLoading || (isFetching && !isLoadingMore)}
              isLoadingMore={isLoadingMore}
              onScroll={handleScroll}
              selectedStage={selectedStage}
            />
          ) : (
            <TaskDetailView
              activeTask={activeTask}
              scanData={scanData}
              activeStagesData={activeStagesData}
              isLoadingActiveStages={isLoadingActiveStages}
              scanHistoryItems={scanHistoryItems}
              isLoadingScanHistory={isLoadingScanHistory}
              selectedDate={selectedDate}
              onOpenCompleteModal={handleOpenCompleteModal}
            />
          )}

          {/* 3. POPUP HOÀN THÀNH LỆNH SẢN XUẤT */}
          <CompleteOrderModal
            isOpen={showCompleteModal}
            onClose={() => setShowCompleteModal(false)}
            onConfirm={handleConfirmComplete}
            activeTask={activeTask}
            scanData={scanData}
            activeStagesData={activeStagesData}
            isLoadingActiveStages={isLoadingActiveStages}
            timesheetId={completeTimesheetId}
            endTimer={endTimerFlag}
          />
        </div>
      </div>
    </>
  );
};

export default EmbeddedCalendar;

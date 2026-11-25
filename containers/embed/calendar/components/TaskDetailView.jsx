import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import PopupConfim from '@/components/UI/popupConfim/popupConfim';
import { IMAGES } from '@/constants/images';
import useToast from '@/hooks/useToast';
import { usePauseTimer, useResumeTimer, useStartTimer } from '@/managers/api/piecework-wage/useImportOutput';
import React, { useEffect, useRef, useState } from 'react';
import { FaCheckDouble, FaPause, FaPlay, FaStop } from 'react-icons/fa';
import { FiCheckCircle, FiFileText } from 'react-icons/fi';

const pad = value => String(value).padStart(2, '0');

const formatTime = seconds => {
  const safe = Number.isFinite(Number(seconds)) ? Math.max(0, Math.floor(Number(seconds))) : 0;
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

const getActiveTimerObj = raw =>
  raw && !Array.isArray(raw) && Object.keys(raw).length > 0 ? raw : null;

const getTimerStatus = data => {
  if (!data?.is_timer) return 'idle';
  const activeTimer = getActiveTimerObj(data.active_timer);
  const code = String(activeTimer?.status ?? '');
  if (code === '1') return 'running';
  if (code === '2') return 'paused';
  if (Number(data.timer) > 0) return 'completed';
  return 'idle';
};

export const TaskDetailView = ({
  activeTask,
  scanData,
  activeStagesData,
  isLoadingActiveStages = false,
  scanHistoryItems = [],
  isLoadingScanHistory = false,
  selectedDate,
  onOpenCompleteModal,
}) => {
  const showToast = useToast();
  const intervalRef = useRef(null);
  const timerCalcRef = useRef({
    startMs: null,
    baseSeconds: 0,
    status: null,
  });

  const [statusState, setStatusState] = useState(() => getTimerStatus(activeStagesData));
  const [elapsedSeconds, setElapsedSeconds] = useState(
    () => Number(activeStagesData?.total_timer_with_current) || 0
  );
  const [timesheetId, setTimesheetId] = useState(
    () => getActiveTimerObj(activeStagesData?.active_timer)?.id || null
  );
  const [showConfirmStop, setShowConfirmStop] = useState(false);

  const { mutate: startTimerApi, isPending: isStartingTimer } = useStartTimer();
  const { mutate: pauseTimerApi, isPending: isPausingTimer } = usePauseTimer();
  const { mutate: resumeTimerApi, isPending: isResumingTimer } = useResumeTimer();

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startLocalTick = (baseSeconds = 0) => {
    clearTimer();
    setStatusState('running');
    timerCalcRef.current = {
      startMs: Date.now(),
      baseSeconds: Number(baseSeconds) || 0,
      status: '1',
    };

    intervalRef.current = setInterval(() => {
      const { startMs, baseSeconds: base } = timerCalcRef.current;
      if (!startMs) return;
      const nowSec = Math.floor((Date.now() - startMs) / 1000);
      setElapsedSeconds(Math.max(0, base + nowSec));
    }, 1000);
  };

  const applyRunningUI = base => {
    const baseSeconds = Number(base) || 0;
    setElapsedSeconds(baseSeconds);
    startLocalTick(baseSeconds);
  };

  const applyPausedUI = frozenSeconds => {
    clearTimer();
    const safeSeconds = Number(frozenSeconds) || 0;
    timerCalcRef.current = {
      startMs: null,
      baseSeconds: safeSeconds,
      status: '2',
    };
    setStatusState('paused');
    setElapsedSeconds(safeSeconds);
  };

  const ensureTimesheetId = () => {
    const activeTimer = getActiveTimerObj(activeStagesData?.active_timer);
    const tsId = Number(timesheetId || activeTimer?.id);
    if (!Number.isFinite(tsId) || tsId <= 0) {
      showToast('error', 'Không tìm thấy mã timesheet');
      return null;
    }
    return tsId;
  };

  const startTimer = () => {
    if (statusState === 'running') return;

    if (statusState === 'paused') {
      const tsId = ensureTimesheetId();
      if (!tsId) return;

      resumeTimerApi(
        { id: tsId },
        {
          onSuccess: data => {
            if (!data?.isSuccess) return;
            applyRunningUI(elapsedSeconds);
          },
          onError: err => {
            showToast('error', err?.response?.data?.message || 'Không thể tiếp tục bấm giờ');
          },
        }
      );
      return;
    }

    const poId = Number(scanData?.po_id ?? activeStagesData?.po_id ?? activeTask.po_id);
    const stageId = Number(scanData?.stage_id ?? activeTask.stage_id);
    const typeValue =
      scanData?.is_product !== undefined
        ? Number(scanData.is_product)
        : Number(activeTask.is_semi_product) === 1
          ? 0
          : 1;

    if (!Number.isFinite(poId) || !Number.isFinite(stageId)) {
      showToast('error', 'Thiếu po_id hoặc stage_id');
      return;
    }

    startTimerApi(
      { po_id: poId, stage_id: stageId, type: typeValue },
      {
        onSuccess: data => {
          if (!data?.isSuccess) return;
          const tsId =
            data?.data?.id ??
            data?.data?.timesheet_id ??
            data?.id ??
            data?.timesheet_id ??
            null;
          if (tsId) setTimesheetId(tsId);
          applyRunningUI(activeStagesData?.total_timer_with_current);
        },
        onError: err => {
          showToast('error', err?.response?.data?.message || 'Không thể bắt đầu bấm giờ');
        },
      }
    );
  };

  const pauseTimer = () => {
    if (statusState !== 'running') return;

    const tsId = ensureTimesheetId();
    if (!tsId) return;

    const frozenSeconds = Number(elapsedSeconds) || 0;
    pauseTimerApi(
      { id: tsId },
      {
        onSuccess: data => {
          if (!data?.isSuccess) return;
          applyPausedUI(frozenSeconds);
        },
        onError: err => {
          showToast('error', err?.response?.data?.message || 'Không thể tạm dừng bấm giờ');
        },
      }
    );
  };

  const handleStopClick = () => {
    setShowConfirmStop(true);
  };

  const confirmStopTimer = () => {
    setShowConfirmStop(false);
    const activeTimer = getActiveTimerObj(activeStagesData?.active_timer);
    onOpenCompleteModal(1, timesheetId || activeTimer?.id || null);
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  useEffect(() => {
    if (!activeStagesData) return;

    const activeTimer = getActiveTimerObj(activeStagesData.active_timer);
    setTimesheetId(activeTimer?.id || null);

    const nextStatus = getTimerStatus(activeStagesData);
    const nextSeconds = Number(activeStagesData.total_timer_with_current) || 0;

    setStatusState(nextStatus);
    setElapsedSeconds(nextSeconds);

    if (String(activeTimer?.status ?? '') === '1') {
      startLocalTick(nextSeconds);
    } else {
      timerCalcRef.current = {
        startMs: null,
        baseSeconds: nextSeconds,
        status: activeTimer?.status ? String(activeTimer.status) : null,
      };
      clearTimer();
    }
  }, [activeStagesData]);

  if (!activeTask) return null;

  const poInfo = activeStagesData?.po_info;
  const staffsAssigned = activeStagesData?.staffs_assigned || [];
  const groupMembersAssigned = activeStagesData?.group_members_assigned || [];

  const timerTheme =
    statusState === 'running'
      ? {
          card: 'border-[#BBF7D0] bg-[#F0FDF4]',
          dot: 'bg-[#22C55E] animate-pulse',
          text: 'text-[#15803D]',
          label: 'Đang chạy',
        }
      : statusState === 'paused'
        ? {
            card: 'border-[#FDE68A] bg-[#FFFBEB]',
            dot: 'bg-[#F59E0B]',
            text: 'text-[#B45309]',
            label: 'Tạm dừng',
          }
        : statusState === 'completed'
          ? {
              card: 'border-gray-200 bg-gray-50',
              dot: 'bg-[#6B7280]',
              text: 'text-[#4B5563]',
              label: 'Hoàn thành',
            }
          : {
              card: 'border-[#E2E8F0] bg-white',
              dot: 'bg-[#94A3B8]',
              text: 'text-[#64748B]',
              label: 'Chưa bắt đầu',
            };

  return (
    <div className='flex-1 flex flex-col min-h-0 overflow-hidden bg-[#F5F8FC]'>
      <Customscrollbar className='flex-1 min-h-0 px-3.5 py-3'>
        <div className='flex flex-col gap-3 pb-4'>
          {/* 1. Thẻ thông tin sản phẩm trên cùng */}
          <div className='w-full rounded-2xl px-3.5 py-3 bg-white border border-gray-200/80 shadow-xs'>
            {/* MÃ SẢN PHẨM | MÃ LSXCT */}
            <div className='flex items-center gap-1.5 text-[11px] 2xl:text-[12px] font-semibold text-[#1877F2] leading-tight min-w-0'>
              <span className='truncate'>{activeTask.header_text}</span>
            </div>

            {/* TÊN SẢN PHẨM VÀ SỐ LƯỢNG */}
            <div className='mt-1 flex items-baseline justify-between gap-2 min-w-0'>
              <h4 className='flex-1 min-w-0 text-[13.5px] sm:text-[14.5px] font-bold text-[#111827] uppercase tracking-tight leading-snug break-words whitespace-normal'>
                {activeTask.item_name}
              </h4>
              <span className='text-[13.5px] sm:text-[14.5px] font-bold text-[#10B981] whitespace-nowrap shrink-0 leading-snug'>
                {activeTask.quantity_text}
              </span>
            </div>

            {/* Nhân viên phụ trách từ activeStages.staffs_assigned (hoặc activeTask.staff_name khi đang tải) */}
            <div className='my-2 flex items-center flex-wrap gap-1.5'>
              {staffsAssigned.length > 0 ? (
                staffsAssigned.map(staff => (
                  <div
                    key={staff.staffid}
                    className='inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full bg-[#D0E9FD]'
                  >
                    {staff.profile_image ? (
                      <img
                        src={staff.profile_image}
                        alt={staff.full_name}
                        className='size-[22px] rounded-full object-cover shrink-0 shadow-xs'
                      />
                    ) : (
                      <div className='size-[22px] rounded-full bg-[#0EBAAE] text-white flex items-center justify-center font-bold text-[11px] shrink-0 shadow-xs'>
                        {staff.full_name?.trim().charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className='text-[12px] font-bold text-[#1E293B] tracking-tight leading-none'>
                      {staff.full_name}
                    </span>
                  </div>
                ))
              ) : (
                <div className='inline-flex items-center gap-2 pl-1 pr-3 py-0.5 rounded-full bg-[#D0E9FD]'>
                  {activeTask.ava ? (
                    <img
                      src={activeTask.ava}
                      alt={activeTask.staff_name}
                      className='size-[22px] rounded-full object-cover shrink-0 shadow-xs'
                    />
                  ) : (
                    <div className='size-[22px] rounded-full bg-[#0EBAAE] text-white flex items-center justify-center font-bold text-[11px] shrink-0 shadow-xs'>
                      {activeTask.staff_name?.trim().charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className='text-[12px] font-bold text-[#1E293B] tracking-tight uppercase leading-none'>
                    {activeTask.staff_name}
                  </span>
                </div>
              )}

              {groupMembersAssigned.map(group => (
                <span
                  key={group.id}
                  className='inline-flex items-center px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-[11.5px] font-semibold leading-none'
                >
                  {group.name}
                </span>
              ))}
            </div>

            {/* Ghi chú và thời gian kết thúc */}
            <div className='mt-1 flex items-center justify-between gap-2 text-[12px] text-[#6B7280] leading-tight min-w-0'>
              <span className='truncate min-w-0'>{activeTask.variation_text}</span>
              <span className='text-[#94A3B8] shrink-0'>|</span>
              <div className='flex items-center gap-1 text-[#4B5563] shrink-0 whitespace-nowrap'>
                <FiCheckCircle className='size-3.5 text-[#4B5563]' strokeWidth={2} />
                <span>{activeTask.time_end_text}</span>
              </div>
            </div>
          </div>

          {/* 2. Thẻ bấm giờ theo đúng luồng ImportOutput */}
          {isLoadingActiveStages ? (
            <div className='w-full rounded-2xl p-4 border border-gray-200/80 bg-white flex items-center justify-center gap-2.5 shadow-xs'>
              <div className='size-4 border-2 border-[#3BACEE] border-t-transparent rounded-full animate-spin' />
              <span className='text-[13px] font-medium text-[#64748B]'>
                Đang tải thông tin công đoạn...
              </span>
            </div>
          ) : activeStagesData?.is_timer ? (
            <div className={`w-full rounded-2xl p-4 border flex items-center justify-between shadow-xs transition-colors ${timerTheme.card}`}>
              <div>
                <div className='text-[28px] font-bold text-[#111827] tracking-tight font-mono'>
                  {formatTime(elapsedSeconds)}
                </div>
                <div className={`flex items-center gap-1.5 mt-0.5 text-[13px] font-semibold ${timerTheme.text}`}>
                  <span className={`w-2.5 h-2.5 rounded-full ${timerTheme.dot}`} />
                  <span>{timerTheme.label}</span>
                </div>
              </div>

              <div className='flex items-center gap-2 shrink-0'>
                {statusState === 'idle' && (
                  <button
                    type='button'
                    onClick={startTimer}
                    disabled={isStartingTimer}
                    className='px-3 py-2 rounded-xl flex items-center gap-1.5 bg-[#4BBA5E] text-white shadow-[0px_2px_8px_0px_#4CD96466] hover:bg-[#3FA550] disabled:opacity-60 transition-all active:scale-95 cursor-pointer'
                    title='Bắt đầu'
                  >
                    <FaPlay className='size-3.5' />
                    <span className='text-[13px] font-semibold whitespace-nowrap'>Bắt đầu</span>
                  </button>
                )}

                {statusState === 'running' && (
                  <>
                    <button
                      type='button'
                      onClick={pauseTimer}
                      disabled={isPausingTimer}
                      className='px-3 py-2 rounded-xl flex items-center gap-1.5 bg-[#F5BF40] text-white shadow-[0px_2px_8px_0px_#EEC52126] hover:bg-[#E5AF30] disabled:opacity-60 transition-all active:scale-95 cursor-pointer'
                      title='Dừng'
                    >
                      <FaPause className='size-3.5' />
                      <span className='text-[13px] font-semibold whitespace-nowrap'>Dừng</span>
                    </button>
                    <button
                      type='button'
                      onClick={handleStopClick}
                      className='px-3 py-2 rounded-xl flex items-center gap-1.5 bg-[#F4646B] text-white shadow-[0px_2px_8px_0px_#FB2C3633] hover:bg-[#E4545B] transition-all active:scale-95 cursor-pointer'
                      title='Kết thúc'
                    >
                      <FaStop className='size-3.5' />
                      <span className='text-[13px] font-semibold whitespace-nowrap'>Kết thúc</span>
                    </button>
                  </>
                )}

                {statusState === 'paused' && (
                  <>
                    <button
                      type='button'
                      onClick={startTimer}
                      disabled={isResumingTimer}
                      className='px-3 py-2 rounded-xl flex items-center gap-1.5 bg-[#4BBA5E] text-white shadow-[0px_2px_8px_0px_#4CD96466] hover:bg-[#3FA550] disabled:opacity-60 transition-all active:scale-95 cursor-pointer'
                      title='Tiếp tục'
                    >
                      <FaPlay className='size-3.5' />
                      <span className='text-[13px] font-semibold whitespace-nowrap'>Tiếp tục</span>
                    </button>
                    <button
                      type='button'
                      onClick={handleStopClick}
                      className='px-3 py-2 rounded-xl flex items-center gap-1.5 bg-[#F4646B] text-white shadow-[0px_2px_8px_0px_#FB2C3633] hover:bg-[#E4545B] transition-all active:scale-95 cursor-pointer'
                      title='Kết thúc'
                    >
                      <FaStop className='size-3.5' />
                      <span className='text-[13px] font-semibold whitespace-nowrap'>Kết thúc</span>
                    </button>
                  </>
                )}

                {statusState === 'completed' && (
                  <button
                    type='button'
                    onClick={() => {
                      const activeTimer = getActiveTimerObj(activeStagesData?.active_timer);
                      onOpenCompleteModal(0, timesheetId || activeTimer?.id || null);
                    }}
                    className='px-3 py-2 rounded-xl flex items-center gap-1.5 bg-[#9F9F9F] text-white shadow-[0px_2px_8px_0px_#9F9F9F] hover:bg-[#8F8F8F] transition-all active:scale-95 cursor-pointer'
                    title='Hoàn thành'
                  >
                    <FaCheckDouble className='size-3.5' />
                    <span className='text-[13px] font-semibold whitespace-nowrap'>Hoàn thành</span>
                  </button>
                )}
              </div>
            </div>
          ) : null}

          {/* 3. Lịch sử quét từ API scan-completed-lsx/history */}
          <div className='flex items-center justify-between pt-1 pb-0.5 px-0.5'>
            <div className='flex items-center gap-2'>
              <div className='w-1 h-5 rounded-full bg-[#0088FF]' />
              <h3 className='text-[16px] font-bold text-[#111827]'>
                Lịch sử quét ({scanHistoryItems.length})
              </h3>
            </div>
            <span className='text-[13px] font-medium text-[#6B7280]'>
              {pad(selectedDate.getDate())}/{pad(selectedDate.getMonth() + 1)}/{selectedDate.getFullYear()}
            </span>
          </div>

          {isLoadingScanHistory ? (
            <div className='w-full rounded-2xl p-4 border border-gray-200/80 bg-white flex items-center justify-center gap-2.5 shadow-xs'>
              <div className='size-4 border-2 border-[#3BACEE] border-t-transparent rounded-full animate-spin' />
              <span className='text-[13px] font-medium text-[#64748B]'>
                Đang tải lịch sử quét...
              </span>
            </div>
          ) : scanHistoryItems.length > 0 ? (
            scanHistoryItems.map(history => (
              <div
                key={history.id}
                className='w-full rounded-2xl border border-gray-200/80 bg-white overflow-hidden shadow-xs'
              >
                {/* Header thẻ lịch sử */}
                <div className='bg-[#FFF8F0] px-3.5 py-2.5 flex items-center justify-between border-b border-orange-100/70'>
                  <div className='flex items-center gap-1.5 min-w-0'>
                    <FiFileText className='size-4 text-[#EA580C] shrink-0' strokeWidth={2} />
                    <span className='font-bold text-[13px] text-[#1877F2] truncate'>
                      {history.reference_no_detail}
                    </span>
                  </div>
                  <span className='text-[11.5px] font-medium text-[#6B7280] shrink-0'>
                    {history.scanned_at?.split(' ')[1]}
                  </span>
                </div>

                {/* Thân thẻ: danh sách items_summary */}
                {(history.items_summary || []).map((item, idx) => (
                  <div
                    key={`${history.id}-${item.item_variation_id}-${idx}`}
                    className='p-3.5 flex items-start gap-3 border-b border-gray-100'
                  >
                    <img
                      src={item.image || IMAGES.noImage}
                      alt={item.item_name}
                      className='w-14 h-14 rounded-xl object-cover border border-gray-200/60 shrink-0 bg-[#E2E5E9]'
                    />

                    <div className='flex-1 min-w-0'>
                      <div className='text-[11px] font-semibold text-[#0284C7] leading-tight truncate'>
                        {item.item_code} | {history.order_reference_no}
                      </div>
                      <h4 className='text-[13.5px] font-bold text-[#111827] uppercase tracking-tight leading-snug mt-0.5 break-words'>
                        {item.item_name}
                      </h4>
                      <div className='text-[11px] text-[#9CA3AF] mt-0.5 leading-tight'>
                        {item.variant_name}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Chân thẻ: người quét & tổng số lượng */}
                <div className='px-3.5 py-2.5 flex items-center justify-between bg-white'>
                  <div className='flex items-center gap-2 min-w-0'>
                    {history.scanned_by_image ? (
                      <img
                        src={history.scanned_by_image}
                        alt={history.scanned_by_name}
                        className='w-6 h-6 rounded-full object-cover shrink-0 shadow-2xs'
                      />
                    ) : (
                      <div className='w-6 h-6 rounded-full bg-[#DBEAFE] text-[#1D4ED8] font-bold text-[11px] flex items-center justify-center shrink-0 shadow-2xs'>
                        {history.scanned_by_name?.trim().charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className='font-bold text-[12.5px] text-[#1F2937] truncate'>
                      {history.scanned_by_name}
                    </span>
                  </div>

                  <div className='flex items-center gap-1 text-[13px] shrink-0'>
                    <span className='text-[#6B7280] font-medium'>SL:</span>
                    <span className='font-bold text-[16px] text-[#1877F2]'>
                      {history.total_quantity_scanned}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className='w-full rounded-2xl border border-gray-200/80 bg-white py-6 text-center text-[13px] font-medium text-[#9CA3AF] shadow-xs'>
              Chưa có lịch sử quét.
            </div>
          )}
        </div>
      </Customscrollbar>

      {/* Nút Hoàn thành cố định ở đáy */}
      <div className='w-full px-4 pt-2.5 pb-2 shrink-0 bg-white border-t border-gray-100 z-10'>
        <button
          type='button'
          onClick={() => {
            const activeTimer = getActiveTimerObj(activeStagesData?.active_timer);
            onOpenCompleteModal(0, timesheetId || activeTimer?.id || null);
          }}
          className='w-full bg-[#0088FF] hover:bg-[#0077EE] text-white font-bold py-3.5 px-6 rounded-2xl text-center text-[15px] sm:text-[16px] shadow-sm active:scale-[0.98] transition-all cursor-pointer'
        >
          Hoàn thành
        </button>
      </div>

      {/* Popup xác nhận kết thúc bấm giờ (giống ImportOutput) */}
      <PopupConfim
        isOpen={showConfirmStop}
        onClose={() => setShowConfirmStop(false)}
        save={confirmStopTimer}
        cancel={() => setShowConfirmStop(false)}
        title='Xác nhận kết thúc'
        subtitle='Bạn có chắc chắn muốn kết thúc công việc này không?'
        nameModel='timer_stop'
        forceConfirm={true}
      />
    </div>
  );
};

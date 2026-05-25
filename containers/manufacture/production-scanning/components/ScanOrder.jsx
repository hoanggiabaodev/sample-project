import React, { useEffect, useMemo, useState, useRef } from "react";
import Image from "next/image";
import Cookies from "js-cookie";
import { IMAGES } from "@/constants/images";
import { FORMAT_MOMENT } from "@/constants/formatDate/formatDate";
import { Customscrollbar } from "@/components/UI/common/Customscrollbar";
import CustomAvatar from "@/components/UI/common/user/CustomAvatar";
import { useScanCompletedLsx } from "@/managers/api/productions-order/useScanCompletedLsx";
import apiProductionsOrders from "@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders";
import { useScanCompletedLsxCountHistory } from "@/managers/api/productions-order/useScanCompletedLsxCountHistory";
import { useStartTimer } from "@/managers/api/production-scanning/useStartTimer";
import { usePauseTimer } from "@/managers/api/production-scanning/usePauseTimer";
import { useResumeTimer } from "@/managers/api/production-scanning/useResumeTimer";
import { useEndTimer } from "@/managers/api/production-scanning/useEndTimer";
import useToast from "@/hooks/useToast";
import PopupConfirmSimple from "@/components/UI/popupConfim/popupConfirmSimple";
import moment from "moment";
import { formatMoment } from "@/utils/helpers/formatMoment";

const SELECTED_EMPLOYEE_COOKIE = "scan_selected_employee_id";

const normalizeSearchText = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d");

const getProductDisplayData = (item) => {
  const summary = Array.isArray(item?.items_summary)
    ? item.items_summary.find(
      (summaryItem) =>
        summaryItem?.reference_no_detail ||
        summaryItem?.item_code ||
        summaryItem?.item_name
    ) || item.items_summary[0]
    : null;

  const referenceNoDetail =
    summary?.reference_no_detail || item?.reference_no_detail || "";

  const totalQty =
    summary?.total_qty ??
    item?.total_qty ??
    item?.quantity ??
    item?.quantity_completed ??
    0;

  const topLine = [summary?.code_variation, referenceNoDetail]
    .filter(Boolean)
    .join(" | ");

  const mainLine =
    summary?.item_code ||
    summary?.item_name ||
    item?.product_name ||
    item?.product ||
    "-";

  const subLine =
    summary?.variant_name || summary?.item_name || item?.product_name || "";

  const imageUrl =
    summary?.image || item?.image || item?.product_image || IMAGES.noImage;

  return {
    referenceNoDetail,
    totalQty,
    topLine,
    mainLine,
    subLine,
    imageUrl,
  };
};

const ScanOrder = ({
  selectedStage,
  selectedEmployeeId,
  employees,
  orderCode,
  onChangeOrderCode,
  onSelectEmployee,
  onBack,
  onChangeStage,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchEmployee, setSearchEmployee] = useState("");
  const showToast = useToast();

  const [showChangeStageConfirm, setShowChangeStageConfirm] = useState(false);
  const [showChangeEmployeeConfirm, setShowChangeEmployeeConfirm] =
    useState(false);
  const [showStartConfirm, setShowStartConfirm] = useState(false);
  const [pendingRunningTimer, setPendingRunningTimer] = useState(null);
  const [pendingEmployeeId, setPendingEmployeeId] = useState(null);

  const { mutate: scanOrder, isPending: isScanLoading } =
    useScanCompletedLsx();

  const inputRef = useRef(null);
  const searchInputRef = useRef(null);
  const restoredTimerRef = useRef(null); // Track which employee+stage combo was restored

  // =========================
  // TIMER STATE (persisted to localStorage so reloads keep it running)
  // =========================
  const [timerStatus, setTimerStatus] = useState("idle");
  // idle | running | paused | ended

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const { mutate: startTimerMutate } = useStartTimer();
  const { mutate: pauseTimerMutate } = usePauseTimer();
  const { mutate: resumeTimerMutate } = useResumeTimer();
  const { mutate: endTimerMutate } = useEndTimer();

  const TIMER_KEY = (stageId, staffId) => `production_timer_${stageId}_${staffId}`;

  const findRunningTimerInStorage = () => {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("production_timer_")) {
        try {
          const value = JSON.parse(localStorage.getItem(key));
          if (
            value?.status === "running" &&
            String(value?.stage_id) !== String(selectedStage?.id)
          ) {
            return value;
          }
        } catch (e) { }
      }
    }
    return null;
  };

  // local interval handling
  useEffect(() => {
    if (timerStatus !== "running") return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timerStatus]);

  const formatTimer = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hrs, mins, secs]
      .map((item) => String(item).padStart(2, "0"))
      .join(":");
  };

  // Restore persisted timer when stage + staff available
  useEffect(() => {
    try {
      if (!selectedStage?.id || !selectedEmployeeId) {
        restoredTimerRef.current = null;
        return;
      }

      const timerCombo = `${selectedStage.id}_${selectedEmployeeId}`;

      // Only restore if this employee+stage combo hasn't been restored yet
      if (restoredTimerRef.current === timerCombo) {
        return; // Already restored for this combo, skip
      }

      restoredTimerRef.current = timerCombo;

      const raw = localStorage.getItem(TIMER_KEY(selectedStage.id, selectedEmployeeId));
      if (!raw) {
        setElapsedSeconds(0);
        setTimerStatus("idle");
        return;
      }

      const parsed = JSON.parse(raw);
      if (!parsed) {
        setElapsedSeconds(0);
        setTimerStatus("idle");
        return;
      }

      // If saved as running, compute elapsed from start_time and continue from there
      if (parsed.status === "running" && parsed.start_time) {
        const startTs = new Date(parsed.start_time).getTime();
        if (!Number.isNaN(startTs)) {
          const now = Date.now();
          const seconds = Math.floor((now - startTs) / 1000);
          // Set elapsed to continue from where it left off
          setElapsedSeconds(seconds >= 0 ? seconds : 0);
          setTimerStatus("running");
          return;
        }
      }

      // If paused, restore saved elapsed
      if (parsed.status === "paused" && typeof parsed.elapsed === "number") {
        setElapsedSeconds(parsed.elapsed);
        setTimerStatus("paused");
        return;
      }

      if (parsed.status === "ended") {
        setElapsedSeconds(parsed.elapsed ?? 0);
        setTimerStatus("ended");
        return;
      }

      // Fallback: reset to idle if status is unknown
      setElapsedSeconds(0);
      setTimerStatus("idle");
    } catch (err) {
      // On error, reset to idle
      setElapsedSeconds(0);
      setTimerStatus("idle");
    }
    // only run when selectedStage or selectedEmployee changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStage?.id, selectedEmployeeId]);

  const persistTimer = (obj) => {
    try {
      if (!selectedStage?.id || !selectedEmployeeId) return;
      localStorage.setItem(TIMER_KEY(selectedStage.id, selectedEmployeeId), JSON.stringify(obj));
    } catch (err) { }
  };

  const clearPersistedTimer = () => {
    try {
      if (!selectedStage?.id || !selectedEmployeeId) return;
      localStorage.removeItem(TIMER_KEY(selectedStage.id, selectedEmployeeId));
    } catch (err) { }
  };

  const doStartTimer = () => {
    const stageId = selectedStage?.id;
    const staffId = selectedEmployeeId;

    if (!stageId || !staffId) {
      showToast("error", "Chọn công đoạn và nhân viên trước khi bắt đầu");
      return;
    }

    const payload = {
      stage_id: Number(stageId),
      staff_id: Number(staffId),
    };

    startTimerMutate(payload, {
      onSuccess: (res) => {
        const id = res?.data?.id ?? res?.data?.data?.id ?? res?.data?.timer_id ?? res?.id ?? null;
        const start_time = res?.data?.start_time ?? res?.data?.data?.start_time ?? new Date().toISOString();
        setElapsedSeconds(0);
        setTimerStatus("running");
        persistTimer({ id, start_time, status: "running", stage_id: Number(stageId), staff_id: Number(staffId) });
      },
      onError: (err) => {
        showToast("error", err?.response?.data?.message || "Bắt đầu bấm giờ thất bại");
      }
    });
  };

  const handleStartTimer = () => {
    if (!selectedStage?.id || !selectedEmployeeId) {
      showToast("error", "Chọn công đoạn và nhân viên trước khi bắt đầu");
      return;
    }

    const runningTimer = findRunningTimerInStorage();
    if (runningTimer) {
      setPendingRunningTimer(runningTimer);
      setShowStartConfirm(true);
      return;
    }

    doStartTimer();
  };

  const handlePauseTimer = () => {
    try {
      let raw = localStorage.getItem(TIMER_KEY(selectedStage?.id, selectedEmployeeId));
      if (!raw) {
        // try to find any timer key as fallback
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("production_timer_")) {
            const v = localStorage.getItem(key);
            if (v) {
              const p = JSON.parse(v);
              if (p?.id) {
                raw = v;
                break;
              }
            }
          }
        }
      }

      if (!raw) return;
      const parsed = JSON.parse(raw);
      let timerId = parsed?.id;
      if (!timerId) {
        // try fallback to stage/staff if id missing
        timerId = null;
      }

      // optimistic UI update
      setTimerStatus("paused");
      const optimisticElapsed = elapsedSeconds;
      persistTimer({ ...parsed, status: "paused", elapsed: optimisticElapsed });

      const payload = timerId ? { id: Number(timerId), staff_id: Number(selectedEmployeeId) } : { stage_id: Number(selectedStage?.id), staff_id: Number(selectedEmployeeId) };
      pauseTimerMutate(payload, {
        onSuccess: (res) => {
          const working = res?.data?.working_time ?? optimisticElapsed;
          setElapsedSeconds(working);
          // ensure persisted reflects server value
          persistTimer({ ...parsed, status: "paused", elapsed: working });
        },
        onError: (err) => {
          console.error("pauseTimer error", err);
          showToast("error", "Tạm dừng thất bại");
          // rollback optimistic
          setTimerStatus("running");
          persistTimer(parsed);
        },
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleResumeTimer = () => {
    try {
      let raw = localStorage.getItem(
        TIMER_KEY(selectedStage?.id, selectedEmployeeId)
      );

      if (!raw) {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);

          if (key && key.startsWith("production_timer_")) {
            const value = localStorage.getItem(key);

            if (value) {
              const parsedValue = JSON.parse(value);

              if (
                String(parsedValue?.stage_id) === String(selectedStage?.id) &&
                String(parsedValue?.staff_id) === String(selectedEmployeeId)
              ) {
                raw = value;
                break;
              }
            }
          }
        }
      }

      if (!raw) {
        showToast("error", "Không tìm thấy dữ liệu bấm giờ để tiếp tục");
        return;
      }

      const parsed = JSON.parse(raw);
      const timerId = parsed?.id;

      const payload = timerId
        ? {
          id: Number(timerId),
          staff_id: Number(selectedEmployeeId),
        }
        : {
          stage_id: Number(selectedStage?.id),
          staff_id: Number(selectedEmployeeId),
        };

      const adjustedStart = new Date(
        Date.now() - Number(elapsedSeconds || 0) * 1000
      ).toISOString();

      // Cập nhật UI trước cho mượt
      setTimerStatus("running");

      persistTimer({
        ...parsed,
        status: "running",
        start_time: adjustedStart,
        stage_id: Number(selectedStage?.id),
        staff_id: Number(selectedEmployeeId),
      });

      resumeTimerMutate(payload, {
        onSuccess: (res) => {
          const responseData = res?.data?.data || res?.data || res || {};

          const nextId =
            responseData?.id ??
            responseData?.timer_id ??
            parsed?.id ??
            null;

          const nextStartTime =
            responseData?.start_time ||
            responseData?.started_at ||
            adjustedStart;

          persistTimer({
            ...parsed,
            id: nextId,
            status: "running",
            start_time: nextStartTime,
            stage_id: Number(selectedStage?.id),
            staff_id: Number(selectedEmployeeId),
          });

          setTimerStatus("running");
        },
        onError: (err) => {
          console.error("resumeTimer error", err);

          showToast(
            "error",
            err?.response?.data?.message || "Tiếp tục thất bại"
          );

          // Rollback lại paused nếu API lỗi
          setTimerStatus("paused");

          persistTimer({
            ...parsed,
            status: "paused",
            elapsed: elapsedSeconds,
            stage_id: Number(selectedStage?.id),
            staff_id: Number(selectedEmployeeId),
          });
        },
      });
    } catch (err) {
      console.error("handleResumeTimer error", err);
      showToast("error", "Tiếp tục thất bại");
    }
  };

  const handleEndTimer = () => {
    try {
      let raw = localStorage.getItem(TIMER_KEY(selectedStage?.id, selectedEmployeeId));
      if (!raw) {
        // fallback find any timer
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("production_timer_")) {
            const v = localStorage.getItem(key);
            if (v) {
              const p = JSON.parse(v);
              if (p?.id) {
                raw = v;
                break;
              }
            }
          }
        }
      }

      if (!raw) return;
      const parsed = JSON.parse(raw);
      let timerId = parsed?.id;
      const payload = timerId ? { id: Number(timerId), staff_id: Number(selectedEmployeeId) } : { stage_id: Number(selectedStage?.id), staff_id: Number(selectedEmployeeId) };

      // optimistic end UI: go back to idle (show Start immediately)
      setTimerStatus("idle");
      setElapsedSeconds(0);
      persistTimer({ ...parsed, status: "ended", elapsed: elapsedSeconds });

      endTimerMutate(payload, {
        onSuccess: (res) => {
          // server acknowledged end; clear persisted
          clearPersistedTimer();
        },
        onError: (err) => {
          console.error("endTimer error", err);
          showToast("error", "Kết thúc thất bại");
          // rollback to running state
          setTimerStatus("running");
          persistTimer(parsed);
        },
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmChangeStage = () => {
    handlePauseTimer();
    setShowChangeStageConfirm(false);
    onChangeStage();
  };

  const handleCancelChangeStage = () => {
    setShowChangeStageConfirm(false);
  };

  const handleConfirmChangeEmployee = () => {
    if (!pendingEmployeeId) {
      setShowChangeEmployeeConfirm(false);
      return;
    }

    handlePauseTimer();
    Cookies.set(SELECTED_EMPLOYEE_COOKIE, pendingEmployeeId, { expires: 30 });
    onSelectEmployee(pendingEmployeeId);
    setPendingEmployeeId(null);
    setShowChangeEmployeeConfirm(false);
  };

  const handleCancelChangeEmployee = () => {
    setPendingEmployeeId(null);
    setShowChangeEmployeeConfirm(false);
  };

  const handleConfirmStartWithRunning = () => {
    if (!pendingRunningTimer) return;

    pauseTimerMutate(
      {
        stage_id: Number(pendingRunningTimer.stage_id),
        staff_id: Number(pendingRunningTimer.staff_id),
      },
      {
        onSuccess: () => {
          const otherKey = TIMER_KEY(
            pendingRunningTimer.stage_id,
            pendingRunningTimer.staff_id
          );
          localStorage.removeItem(otherKey);
          setPendingRunningTimer(null);
          setShowStartConfirm(false);
          doStartTimer();
        },
        onError: () => {
          showToast("error", "Tạm dừng công đoạn khác thất bại");
        },
      }
    );
  };

  const handleCancelStartWithRunning = () => {
    setShowStartConfirm(false);
    setPendingRunningTimer(null);
  };

  const handleResetTimer = () => {
    setElapsedSeconds(0);
    setTimerStatus("idle");
    clearPersistedTimer();
  };

  const todayStart = useMemo(() => {
    return moment().startOf("day").format("DD/MM/YYYY");
  }, []);

  const todayEnd = useMemo(() => {
    return moment().endOf("day").format("DD/MM/YYYY");
  }, []);

  const [historyDataItems, setHistoryDataItems] = useState([]);
  const [historyNextCursor, setHistoryNextCursor] = useState(null);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);

  const fetchHistory = async (cursor = null) => {
    const isLoadMore = Boolean(cursor);

    try {
      if (isLoadMore) {
        setIsLoadingMore(true);
      } else {
        setIsHistoryLoading(true);
      }

      const filters = {
        stage_id: selectedStage?.id,
        staff_id: selectedEmployeeId,
        status: 1,
        date_start: todayStart,
        date_end: todayEnd,
        limit: 15,
      };

      if (cursor) {
        filters.cursor = cursor;
      }

      const response =
        await apiProductionsOrders.apiScanCompletedLsxHistory(filters);

      const data = response?.data || {};

      if (!isLoadMore) {
        setHistoryDataItems(Array.isArray(data.items) ? data.items : []);
      } else {
        setHistoryDataItems((prev) => [
          ...prev,
          ...(Array.isArray(data.items) ? data.items : []),
        ]);
      }

      setHistoryNextCursor(data.next_cursor ?? null);
      setHasMoreHistory(Boolean(data.has_more));
    } catch (err) {
      console.error("fetchHistory error", err);
    } finally {
      setIsHistoryLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    setHistoryDataItems([]);
    setHistoryNextCursor(null);
    setHasMoreHistory(false);

    if (selectedStage?.id) {
      fetchHistory(null);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStage?.id, selectedEmployeeId, todayStart, todayEnd]);

  const handleScrollHistory = (e) => {
    try {
      if (!hasMoreHistory || isLoadingMore) return;

      const target = e?.target;
      if (!target) return;

      const scrollTop = target.scrollTop;
      const scrollHeight = target.scrollHeight;
      const clientHeight = target.clientHeight;

      const threshold = 100;

      if (scrollHeight - (scrollTop + clientHeight) <= threshold) {
        if (historyNextCursor) {
          fetchHistory(historyNextCursor);
        }
      }
    } catch (err) {
      console.error("handleScrollHistory", err);
    }
  };

  const { data: countData = {}, refetch: refetchCount } =
    useScanCompletedLsxCountHistory({
      payload: {
        stage_id: selectedStage?.id,
        staff_id: selectedEmployeeId,
        status: 1,
        date_start: todayStart,
        date_end: todayEnd,
      },
      enabled: !!(selectedStage?.id && selectedEmployeeId),
    });

  const employeeList = useMemo(() => {
    if (!Array.isArray(employees) || employees.length === 0) {
      return [];
    }

    return employees.map((staff) => {
      const fullName = staff?.full_name || staff?.name || "Không tên";

      const avatarText = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((item) => item?.[0] || "")
        .join("")
        .toUpperCase();

      return {
        id: String(staff?.staffid ?? staff?.id ?? ""),
        name: fullName,
        sub: staff?.name_position || staff?.code || staff?.email || "--- ---",
        avatar: avatarText,
        avatarUrl: staff?.profile_image || "",
      };
    });
  }, [employees]);

  const filteredEmployeeList = useMemo(() => {
    const keyword = normalizeSearchText(searchEmployee.trim());

    if (!keyword) return employeeList;

    return employeeList.filter((employee) => {
      const searchableText = normalizeSearchText(
        [employee.name, employee.sub, employee.code].filter(Boolean).join(" ")
      );

      return searchableText.includes(keyword);
    });
  }, [employeeList, searchEmployee]);

  const selectedEmployee = useMemo(() => {
    return employeeList.find(
      (employee) => String(employee.id) === String(selectedEmployeeId)
    );
  }, [employeeList, selectedEmployeeId]);

  useEffect(() => {
    if (selectedEmployeeId) return;
    if (!employeeList.length) return;

    const savedEmployeeId = Cookies.get(SELECTED_EMPLOYEE_COOKIE);

    if (!savedEmployeeId) return;

    const isExist = employeeList.some(
      (employee) => String(employee.id) === String(savedEmployeeId)
    );

    if (isExist) {
      onSelectEmployee(savedEmployeeId);
    }
  }, [employeeList, selectedEmployeeId, onSelectEmployee]);

  useEffect(() => {
    const handleGlobalKeydown = (e) => {
      try {
        if (!inputRef?.current) return;

        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const active = document.activeElement;

        if (active === inputRef.current) return;

        const tagName = active?.tagName;

        const isEditableField =
          active?.isContentEditable ||
          tagName === "INPUT" ||
          tagName === "TEXTAREA" ||
          tagName === "SELECT";

        if (isEditableField) return;

        const key = e?.key || "";

        if (key.length === 1 || key === "Enter") {
          inputRef.current.focus();
        }
      } catch (err) { }
    };

    window.addEventListener("keydown", handleGlobalKeydown);

    return () => {
      window.removeEventListener("keydown", handleGlobalKeydown);
    };
  }, []);

  useEffect(() => {
    if (sidebarOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }
  }, [sidebarOpen]);

  const handleScanOrder = (code) => {
    if (!code?.trim() || !selectedStage?.id) return;

    const employeeId = selectedEmployeeId || selectedEmployee?.id;

    if (!employeeId) {
      showToast("error", "Vui lòng chọn nhân viên thực hiện quét");
      return;
    }

    const isSemiProductFlag = [
      selectedStage?.is_product,
      selectedStage?.isProduct,
    ].some((val) => val === 1 || val === "1" || val === true);

    const scanData = {
      pancake_order_id: code.trim(),
      stage_id: selectedStage.id,
      staff_id: employeeId,
      is_product: isSemiProductFlag ? "0" : "1",
    };

    scanOrder(scanData, {
      onSuccess: (data) => {
        if (data?.isSuccess === false || data?.isSuccess === 0) {
          showToast("error", data?.message || "Quét mã thất bại");
          return;
        }

        showToast("success", data?.message || "Quét mã thành công");
        fetchHistory(null);
        refetchCount();
      },
      onError: (error) => {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Quét mã thất bại";

        showToast("error", message);
      },
      onSettled: () => {
        onChangeOrderCode("");

        setTimeout(() => {
          inputRef.current?.focus();
        }, 0);
      },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleScanOrder(orderCode);
    }
  };

  const handleSelectEmployee = (employeeId) => {
    const nextEmployeeId = String(employeeId);
    const currentEmployeeId = String(selectedEmployeeId || selectedEmployee?.id || "");

    if (
      timerStatus === "running" &&
      currentEmployeeId &&
      nextEmployeeId !== currentEmployeeId
    ) {
      setPendingEmployeeId(nextEmployeeId);
      setShowChangeEmployeeConfirm(true);
      return;
    }

    Cookies.set(SELECTED_EMPLOYEE_COOKIE, employeeId, { expires: 30 });
    onSelectEmployee(employeeId);
  };

  return (
    <div className="h-screen overflow-hidden bg-[#F3F6FA] text-[#172033] flex flex-col">
      <div className="h-[72px] shrink-0 bg-[#003DA0] flex items-center justify-between px-5">
        <div className="flex items-center gap-5">
          {/* <button
            type="button"
            onClick={onBack}
            className="text-white text-3xl leading-none hover:opacity-80"
          >
            ‹
          </button> */}

          <h1 className="text-white text-2xl font-bold">
            {selectedStage?.name || "Công đoạn"}
          </h1>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-white font-semibold text-[15px]">
            <Image src={IMAGES.date} alt="calendar" width={16} height={16} />
            <span>21/05/2026</span>
          </div>

          <button
            type="button"
            onClick={() => {
              try {
                if (timerStatus === "running") {
                  setShowChangeStageConfirm(true);
                  return;
                }

                onChangeStage();
              } catch (err) {
                console.error("handleChangeStage click error", err);
                onChangeStage();
              }
            }}
            className="h-[30px] px-5 rounded-[9px] bg-white text-[#0F4AA2] font-bold text-[14px] hover:bg-blue-50"
          >
            Chọn công đoạn
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 p-2 pr-3 min-w-0 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-3 mt-5 shrink-0">
            <span className="w-[4px] h-[22px] rounded bg-[#2463D8]" />
            <h2 className="text-[22px] font-bold text-[#172033]">
              Danh sách đơn hàng quét
            </h2>
          </div>

          <div className="grid grid-cols-[1fr_350px_350px] gap-4 mb-5 shrink-0 items-start">
            <div className="h-[50px] bg-white border border-[#DCE5F2] rounded-[13px] flex items-center px-5">
              <Image
                src={IMAGES.qrIcon}
                alt="scan"
                width={20}
                height={20}
                className="mr-3"
              />

              <input
                ref={inputRef}
                value={orderCode}
                onChange={(e) => onChangeOrderCode(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Quét mã vận đơn hoặc nhập mã"
                disabled={isScanLoading}
                className="flex-1 h-full outline-none text-[16px] font-semibold placeholder:text-[#9AA8BE] bg-transparent disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>

            <div className="w-full h-[50px]">
              {timerStatus === "idle" ? (
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="w-full h-full rounded-[15px] bg-[#12B981] text-white flex items-center justify-center gap-3 text-base font-extrabold uppercase hover:bg-[#0EA572] transition"
                >
                  <span className="text-lg leading-none">▶</span>
                  Bắt đầu
                </button>
              ) : (
                <div
                  className={[
                    "w-full h-full rounded-[15px] border px-3 flex items-center justify-between gap-3",
                    timerStatus === "running"
                      ? "border-[#A7F3D0] bg-[#ECFDF3]"
                      : timerStatus === "paused"
                        ? "border-[#FEDF89] bg-[#FFFAEB]"
                        : "border-[#CBD5E1] bg-[#F8FAFC]",
                  ].join(" ")}
                >
                  {/* Bên trái: trạng thái + thời gian */}
                  <div className="min-w-0 flex items-center gap-3">
                    <div
                      className={[
                        "flex items-center gap-1.5 text-xs whitespace-nowrap",
                        timerStatus === "running"
                          ? "text-[#079455]"
                          : timerStatus === "paused"
                            ? "text-[#B54708]"
                            : "text-[#475569]",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "w-2 h-2 rounded-full shrink-0",
                          timerStatus === "running"
                            ? "bg-[#12B981]"
                            : timerStatus === "paused"
                              ? "bg-[#F59E0B]"
                              : "bg-[#94A3B8]",
                        ].join(" ")}
                      />

                      {timerStatus === "running"
                        ? "Đang sản xuất"
                        : timerStatus === "paused"
                          ? "Đang tạm dừng"
                          : "Đã kết thúc"}
                    </div>

                    <div className="flex items-center gap-1.5 text-[#172033] text-[20px] font-black leading-none whitespace-nowrap">
                      <Image
                        src={IMAGES.timesvg}
                        alt="Time"
                        width={20}
                        height={20}
                      />
                      {formatTimer(elapsedSeconds)}
                    </div>
                  </div>

                  {/* Bên phải: nút thao tác */}
                  <div className="shrink-0 flex items-center gap-2">
                    {timerStatus === "ended" ? (
                      <button
                        type="button"
                        onClick={handleResetTimer}
                        title="Bắt đầu lại"
                        className="w-[34px] h-[34px] rounded-[9px] bg-[#12B981] text-white flex items-center justify-center hover:bg-[#0EA572] transition"
                      >
                        <span className="text-lg leading-none">↻</span>
                      </button>
                    ) : (
                      <>
                        {timerStatus === "running" ? (
                          <button
                            type="button"
                            onClick={handlePauseTimer}
                            title="Tạm dừng"
                            className="w-[34px] h-[34px] rounded-[9px] border border-[#CBD5E1] bg-white/80 flex items-center justify-center text-[#475569] hover:bg-white transition"
                          >
                            <span className="text-base leading-none">Ⅱ</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleResumeTimer}
                            title="Tiếp tục"
                            className="w-[34px] h-[34px] rounded-[9px] border border-[#CBD5E1] bg-white/80 flex items-center justify-center text-[#475569] hover:bg-white transition"
                          >
                            <span className="text-base leading-none">▶</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={handleEndTimer}
                          title="Kết thúc"
                          className="w-[34px] h-[34px] rounded-[9px] bg-[#12B981] text-white flex items-center justify-center hover:bg-[#0EA572] transition"
                        >
                          <span className="text-base leading-none">✓</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-[50px] rounded-[15px] border border-[#2563D9] bg-[#EAF4FF] flex items-center px-4">
              <div className="w-[35px] h-[35px] rounded-full bg-[#38BDF8] border border-[#0891D4] flex items-center justify-center text-white font-black text-[14px] overflow-hidden">
                {selectedEmployee?.avatarUrl ? (
                  <img
                    src={selectedEmployee.avatarUrl}
                    alt={selectedEmployee.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  selectedEmployee?.avatar || "?"
                )}
              </div>

              <div className="ml-5 min-w-0">
                <h3 className="text-sm font-bold text-[#172033] truncate">
                  {selectedEmployee?.name || "Chọn nhân viên"}
                </h3>

                <p className="text-xs font-semibold text-[#2463D8]">
                  {countData?.data?.total || 0} đơn đã quét
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[12px] border border-[#DDE5F0] overflow-hidden flex-1 min-h-0 flex flex-col">
            <div className="grid grid-cols-[180px_160px_1fr_140px_210px] 2xl:grid-cols-[250px_200px_1fr_140px_210px] h-[48px] shrink-0 bg-[#FFE6BC] text-[#111827] font-bold text-[15px] items-center px-5">
              <div>Mã vận đơn</div>
              <div>Thời gian</div>
              <div>Sản phẩm</div>
              <div>Số lượng</div>
              <div>Nhân viên</div>
            </div>

            <Customscrollbar
              className="flex-1 min-h-0"
              onScroll={handleScrollHistory}
            >
              {isHistoryLoading ? (
                <div className="flex items-center justify-center h-full min-h-[300px]">
                  <div className="text-center flex flex-col items-center">
                    <Image
                      src={IMAGES.logoViethung}
                      alt="Viet Hung"
                      width={64}
                      height={64}
                      className="mb-4"
                    />
                    <p className="text-[14px] font-medium text-[#66748A]">
                      Đang tải danh sách...
                    </p>
                  </div>
                </div>
              ) : Array.isArray(historyDataItems) &&
                historyDataItems.length > 0 ? (
                <div className="divide-y divide-[#DDE5F0]">
                  {historyDataItems.map((item, idx) => {
                    const productDisplay = getProductDisplayData(item);

                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-[180px_160px_1fr_140px_210px] 2xl:grid-cols-[250px_200px_1fr_140px_210px] min-h-[68px] items-center px-5 py-2 hover:bg-[#F9FAFB] transition"
                      >
                        <div className="min-w-0 leading-tight">
                          <div className="text-base font-semibold text-brand-color truncate">
                            {item?.internal_plan_reference_no || "-"}
                          </div>

                          {productDisplay.referenceNoDetail ? (
                            <div className="text-xs text-[#66748A] truncate mt-0.5">
                              {productDisplay.referenceNoDetail}
                            </div>
                          ) : null}
                        </div>

                        <div className="leading-tight">
                          {item?.scanned_at
                            ? (() => {
                              const formattedDateTime = formatMoment(
                                item.scanned_at,
                                FORMAT_MOMENT.DATE_TIME_SLASH_LONG
                              );

                              const [datePart, ...timeParts] = (
                                formattedDateTime || ""
                              ).split(" ");

                              return (
                                <>
                                  <div className="truncate text-base text-[#172033]">
                                    {datePart || "-"}
                                  </div>

                                  <div className="truncate mt-0.5 text-xs text-[#66748A]">
                                    {timeParts.join(" ") || "-"}
                                  </div>
                                </>
                              );
                            })()
                            : "-"}
                        </div>

                        <div className="min-w-0 flex items-center gap-3">
                          <div className="w-[48px] h-[48px] shrink-0 rounded-[10px] bg-[#F1F5F9] border border-[#E2E8F0] overflow-hidden flex items-center justify-center">
                            <Image
                              src={productDisplay.imageUrl}
                              alt={productDisplay.mainLine}
                              width={48}
                              height={48}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {!productDisplay.topLine &&
                            !productDisplay.subLine &&
                            productDisplay.mainLine ===
                            (item?.product_name || item?.product || "-") ? (
                            <div className="min-w-0">
                              <div className="text-[14px] font-semibold text-[#172033] truncate">
                                {productDisplay.mainLine}
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col min-w-0 leading-tight">
                              <div className="text-xs text-[#3B82F6] truncate">
                                {productDisplay.topLine || "-"}
                              </div>

                              <div className="text-base font-semibold text-[#172033] truncate mt-0.5">
                                {productDisplay.mainLine}
                              </div>

                              <div className="text-xs text-[#66748A] truncate mt-0.5">
                                {productDisplay.subLine || "-"}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="text-[14px] font-semibold text-[#172033]">
                          {productDisplay.totalQty || "0"}
                        </div>

                        <div className="text-[14px] text-[#66748A] truncate">
                          {item?.scanned_by_name || item?.scanned_by_image ? (
                            <CustomAvatar
                              fullName={
                                item?.scanned_by_name ||
                                item?.staff_name ||
                                item?.employee_name ||
                                ""
                              }
                              profileImage={
                                item?.scanned_by_image ||
                                item?.staff_image ||
                                ""
                              }
                              classNameAvatar="!w-[24px] !min-w-[24px] !max-w-[24px]"
                            />
                          ) : (
                            "-"
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {isLoadingMore ? (
                    <div className="flex items-center justify-center gap-3 py-4 text-[14px] font-medium text-[#66748A]">
                      <span className="h-4 w-4 rounded-full border-2 border-[#B9C8DC] border-t-[#2463D8] animate-spin" />
                      <span>Đang tải thêm dữ liệu...</span>
                    </div>
                  ) : null}

                  {hasMoreHistory && !isLoadingMore ? (
                    <div className="py-3 text-center text-[12px] font-medium text-[#9AA8BE]">
                      Kéo xuống để tải thêm
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex h-full min-h-[300px] items-center justify-center">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-[108px] h-[108px] rounded-full bg-[#EAF4FF] flex items-center justify-center mb-6">
                      <div className="w-[42px] h-[42px] rounded-[5px] border-[5px] border-[#80BFF2] relative">
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-[-4px] w-6 h-3 rounded-b-md bg-[#80BFF2]" />
                      </div>
                    </div>

                    <h3 className="text-[17px] font-extrabold text-[#172033] mb-2">
                      Chưa có đơn hàng nào
                    </h3>

                    <p className="text-[14px] font-medium text-[#66748A]">
                      Quét mã vận đơn để bắt đầu kiểm tra
                    </p>
                  </div>
                </div>
              )}
            </Customscrollbar>
          </div>
        </div>

        <div
          className={[
            "bg-white border-l border-[#DDE5F0] transition-all duration-300 overflow-hidden flex flex-col min-h-0",
            sidebarOpen ? "w-[270px] p-3" : "w-[78px] px-2 py-3",
          ].join(" ")}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className={[
              "w-[40px] h-[40px] rounded-[8px] bg-[#EAF4FF] text-[#0F4AA2]",
              "flex items-center justify-center mb-5 cursor-pointer shrink-0",
              "hover:bg-[#DDEEFF] transition",
              sidebarOpen ? "ml-0 mr-auto" : "mx-auto",
            ].join(" ")}
          >
            <Image src={IMAGES.sideBar} alt="sidebar" width={20} height={20} />
          </button>

          <div
            className={[
              "flex items-center gap-2 mb-4 justify-start overflow-hidden shrink-0",
              sidebarOpen ? "w-full" : "w-[58px]",
            ].join(" ")}
          >
            <span className="w-[4px] h-[22px] rounded bg-[#2463D8] shrink-0" />

            <h3
              className={[
                "font-bold whitespace-nowrap overflow-hidden text-ellipsis",
                sidebarOpen
                  ? "text-[18px] max-w-full"
                  : "text-[16px] max-w-[38px]",
              ].join(" ")}
            >
              Chọn nhân viên
            </h3>
          </div>

          {sidebarOpen ? (
            <div className="h-[42px] flex mb-4 shrink-0">
              <input
                ref={searchInputRef}
                placeholder="Tìm nhân viên"
                value={searchEmployee}
                onChange={(e) => setSearchEmployee(e.target.value)}
                className="flex-1 min-w-0 border border-[#E3EAF4] border-r-0 px-4 outline-none text-[14px] font-medium placeholder:text-[#A0AEC0]"
              />

              <button className="w-[45px] bg-[#0F4AA2] text-white flex items-center justify-center text-xl rounded-r-[8px]">
                <Image
                  src={IMAGES.search}
                  alt="search"
                  width={20}
                  height={20}
                />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="w-[56px] h-[56px] mx-auto mb-4 rounded-[12px] bg-[#0F4AA2] text-white flex items-center justify-center text-xl shrink-0"
            >
              <Image
                src={IMAGES.search}
                alt="search"
                width={20}
                height={20}
              />
            </button>
          )}

          <Customscrollbar
            className="flex-1 min-h-0"
            scrollableNodePropsClassName="!overflow-x-hidden"
          >
            <div className="flex flex-col gap-3 pr-2">
              {filteredEmployeeList.length > 0 ? (
                filteredEmployeeList.map((employee) => {
                  const isSelected =
                    String(selectedEmployeeId) === String(employee.id);

                  return (
                    <button
                      key={employee.id}
                      type="button"
                      onClick={() => handleSelectEmployee(employee.id)}
                      title={employee.name}
                      className={[
                        "transition-all shrink-0 box-border",
                        sidebarOpen
                          ? "w-full min-w-0 h-[64px] rounded-[13px] px-3 flex items-center text-left"
                          : "w-[56px] h-[56px] rounded-[13px] mx-auto flex items-center justify-center",
                        isSelected
                          ? "bg-[#EAF4FF] border border-[#2563D9]"
                          : "bg-[#EEF3F9] border border-transparent hover:bg-[#E7EEF8]",
                      ].join(" ")}
                    >
                      <div
                        className={[
                          "w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0 border",
                          sidebarOpen ? "mr-3" : "mr-0",
                          employee.avatarUrl || employee.avatar
                            ? "bg-[#38BDF8] text-white border-transparent font-bold"
                            : "bg-white border-[#DDE5F0]",
                        ].join(" ")}
                      >
                        {employee.avatarUrl ? (
                          <img
                            src={employee.avatarUrl}
                            alt={employee.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          employee.avatar
                        )}
                      </div>

                      {sidebarOpen && (
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[14px] font-extrabold text-[#172033] truncate">
                            {employee.name}
                          </h4>

                          <p className="text-[13px] font-semibold text-[#9AA8BE] truncate">
                            {employee.sub}
                          </p>
                        </div>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="py-8 text-center text-[14px] font-medium text-[#9AA8BE]">
                  Không tìm thấy nhân viên phù hợp
                </div>
              )}
            </div>
          </Customscrollbar>
        </div>
      </div>

      <PopupConfirmSimple
        type="warning"
        title="Thông báo"
        subtitle="Tạm dừng công đoạn hiện tại để chuyển sang công đoạn khác"
        isOpen={showChangeStageConfirm}
        save={handleConfirmChangeStage}
        cancel={handleCancelChangeStage}
        onClose={handleCancelChangeStage}
      />

      <PopupConfirmSimple
        type="warning"
        title="Thông báo"
        subtitle="Tạm dừng công đoạn hiện tại để chuyển sang công đoạn khác"
        isOpen={showStartConfirm}
        save={handleConfirmStartWithRunning}
        cancel={handleCancelStartWithRunning}
        onClose={handleCancelStartWithRunning}
      />

      <PopupConfirmSimple
        type="warning"
        title="Thông báo"
        subtitle="Tạm dừng công đoạn hiện tại để chuyển sang nhân viên khác"
        isOpen={showChangeEmployeeConfirm}
        save={handleConfirmChangeEmployee}
        cancel={handleCancelChangeEmployee}
        onClose={handleCancelChangeEmployee}
      />
    </div>
  );
};

export default ScanOrder;
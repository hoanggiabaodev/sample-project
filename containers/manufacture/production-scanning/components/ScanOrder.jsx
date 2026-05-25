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
import useToast from "@/hooks/useToast";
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
    ? item.items_summary.find((summaryItem) => summaryItem?.reference_no_detail || summaryItem?.item_code || summaryItem?.item_name) || item.items_summary[0]
    : null;
  const referenceNoDetail = summary?.reference_no_detail || item?.reference_no_detail || "";
  const totalQty = summary?.total_qty ?? item?.total_qty ?? item?.quantity ?? item?.quantity_completed ?? 0;

  const topLine = [summary?.code_variation, referenceNoDetail]
    .filter(Boolean)
    .join(" | ");
  const mainLine = summary?.item_code || summary?.item_name || item?.product_name || item?.product || "-";
  const subLine = summary?.variant_name || summary?.item_name || item?.product_name || "";
  const imageUrl = summary?.image || item?.image || item?.product_image || IMAGES.noImage;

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

  const { mutate: scanOrder, isPending: isScanLoading } = useScanCompletedLsx();

  const inputRef = useRef(null);
  const searchInputRef = useRef(null);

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
      if (isLoadMore) setIsLoadingMore(true);
      else setIsHistoryLoading(true);

      const filters = {
        stage_id: selectedStage?.id,
        staff_id: selectedEmployeeId,
        status: 1,
        date_start: todayStart,
        date_end: todayEnd,
        limit: 15,
      };

      if (cursor) filters.cursor = cursor;

      const response = await apiProductionsOrders.apiScanCompletedLsxHistory(filters);
      const data = response?.data || {};

      if (!isLoadMore) {
        setHistoryDataItems(Array.isArray(data.items) ? data.items : []);
      } else {
        setHistoryDataItems((prev) => [...prev, ...(Array.isArray(data.items) ? data.items : [])]);
      }

      setHistoryNextCursor(data.next_cursor ?? null);
      setHasMoreHistory(Boolean(data.has_more));
    } catch (err) {
      // swallow — UI shows empty state
      console.error('fetchHistory error', err);
    } finally {
      setIsHistoryLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    // reset and load initial when stage or employee changes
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

      const threshold = 100; // px from bottom

      if (scrollHeight - (scrollTop + clientHeight) <= threshold) {
        // load more
        if (historyNextCursor) fetchHistory(historyNextCursor);
      }
    } catch (err) {
      console.error('handleScrollHistory', err);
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
      } catch (err) {
      }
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
    Cookies.set(SELECTED_EMPLOYEE_COOKIE, employeeId, { expires: 30 });
    onSelectEmployee(employeeId);
  };

  return (
    <div className="h-screen overflow-hidden bg-[#F3F6FA] text-[#172033] flex flex-col">
      <div className="h-[72px] shrink-0 bg-[#003DA0] flex items-center justify-between px-5">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onBack}
            className="text-white text-3xl leading-none hover:opacity-80"
          >
            ‹
          </button>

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
            onClick={onChangeStage}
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

          <div className="grid grid-cols-[1fr_350px] gap-4 mb-5 shrink-0">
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

              {/* Removed explicit scan button — press Enter to scan */}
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

            <Customscrollbar className="flex-1 min-h-0" onScroll={handleScrollHistory}>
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
              ) : Array.isArray(historyDataItems) && historyDataItems.length > 0 ? (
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
                          {item?.scanned_at ? (() => {
                            const formattedDateTime = formatMoment(item.scanned_at, FORMAT_MOMENT.DATE_TIME_SLASH_LONG);
                            const [datePart, ...timeParts] = (formattedDateTime || "").split(" ");

                            return (
                              <>
                                <div className="truncate text-base text-[#172033]">{datePart || "-"}</div>
                                <div className="truncate mt-0.5 text-xs text-[#66748A]">{timeParts.join(" ") || "-"}</div>
                              </>
                            );
                          })() : "-"}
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

                          {!productDisplay.topLine && !productDisplay.subLine && productDisplay.mainLine === (item?.product_name || item?.product || "-") ? (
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
                          {(item?.scanned_by_name || item?.scanned_by_image) ? (
                            <CustomAvatar
                              fullName={item?.scanned_by_name || item?.staff_name || item?.employee_name || ""}
                              profileImage={item?.scanned_by_image || item?.staff_image || ""}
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
    </div>
  );
};

export default ScanOrder;
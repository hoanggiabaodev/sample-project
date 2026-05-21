import React, { useState } from "react";
import Image from "next/image";
import { IMAGES } from "@/constants/images";

const employees = [
  { id: 1, name: "VH", sub: "--- ---", avatar: "" },
  { id: 2, name: "A LẬP", sub: "--- ---", avatar: "A" },
  { id: 3, name: "A Hoàng", sub: "--- ---", avatar: "" },
  { id: 4, name: "A Hoàng 1", sub: "--- ---", avatar: "" },
  { id: 5, name: "FOSO", sub: "--- ---", avatar: "F" },
];

const ScanOrder = ({
  selectedStage,
  selectedEmployeeId,
  orderCode,
  onChangeOrderCode,
  onSelectEmployee,
  onBack,
  onChangeStage,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#172033] flex flex-col">
      <div className="h-[72px] bg-[#003DA0] flex items-center justify-between px-5">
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

      <div className="flex flex-1 min-h-0">
        <div className="flex-1 p-2 pr-3 min-w-0 flex flex-col min-h-0">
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
                value={orderCode}
                onChange={(e) => onChangeOrderCode(e.target.value)}
                placeholder="Quét mã vận đơn"
                className="w-full h-full outline-none text-[16px] font-semibold placeholder:text-[#9AA8BE] bg-transparent"
              />
            </div>

            <div className="h-[50px] rounded-[15px] border border-[#2563D9] bg-[#EAF4FF] flex items-center px-4">
              <div className="w-[35px] h-[35px] rounded-full bg-[#38BDF8] border border-[#0891D4] flex items-center justify-center text-white font-black text-[24px]">
                ?
              </div>

              <div className="ml-5">
                <h3 className="text-sm font-bold text-[#172033]">
                  Chọn nhân viên
                </h3>
                <p className="text-xs font-semibold text-[#2463D8]">
                  0 đơn đã quét
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[12px] border border-[#DDE5F0] overflow-hidden flex-1 min-h-0">
            <div className="grid grid-cols-[260px_140px_1fr_140px_210px] h-[48px] bg-[#FFE6BC] text-[#111827] font-bold text-[15px] items-center px-5">
              <div>Mã vận đơn</div>
              <div>Thời gian</div>
              <div>Sản phẩm</div>
              <div>Số lượng</div>
              <div>Nhân viên</div>
            </div>

            <div className="h-[calc(100%-48px)] flex items-center justify-center">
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
          </div>
        </div>

        <div
          className={[
            "bg-white border-l border-[#DDE5F0] transition-all duration-300 overflow-hidden",
            sidebarOpen ? "w-[270px] p-3" : "w-[78px] px-2 py-3",
          ].join(" ")}
        >
          {/* Toggle button */}
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className={[
              "w-[40px] h-[40px] rounded-[8px] bg-[#EAF4FF] text-[#0F4AA2]",
              "flex items-center justify-center mb-5 cursor-pointer",
              "hover:bg-[#DDEEFF] transition",
              sidebarOpen ? "ml-0 mr-auto" : "mx-auto",
            ].join(" ")}
          >
            <Image src={IMAGES.sideBar} alt="sidebar" width={20} height={20} />
          </button>

          {/* Title */}
          <div
            className={[
              "flex items-center gap-2 mb-4 justify-start overflow-hidden",
              sidebarOpen ? "w-full" : "w-[58px]",
            ].join(" ")}
          >
            <span className="w-[4px] h-[22px] rounded bg-[#2463D8] shrink-0" />

            <h3
              className={[
                "font-bold whitespace-nowrap overflow-hidden text-ellipsis",
                sidebarOpen ? "text-[18px] max-w-full" : "text-[16px] max-w-[38px]",
              ].join(" ")}
            >
              Chọn nhân viên
            </h3>
          </div>

          {/* Search */}
          {sidebarOpen ? (
            <div className="h-[42px] flex mb-4">
              <input
                placeholder="Tìm nhân viên"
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
              className="w-[56px] h-[56px] mx-auto mb-4 rounded-[12px] bg-[#0F4AA2] text-white flex items-center justify-center text-xl"
            >
              <Image 
                src={IMAGES.search}
                alt="search"
                width={20}
                height={20}
              />
            </button>
          )}

          {/* Employee list */}
          <div className="flex flex-col gap-3">
            {employees.map((employee) => {
              const isSelected = selectedEmployeeId === employee.id;

              return (
                <button
                  key={employee.id}
                  type="button"
                  onClick={() => onSelectEmployee(employee.id)}
                  title={employee.name}
                  className={[
                    "transition-all",
                    sidebarOpen
                      ? "h-[64px] rounded-[13px] px-3 flex items-center text-left"
                      : "w-[56px] h-[56px] rounded-[13px] mx-auto flex items-center justify-center",
                    isSelected
                      ? "bg-[#EAF4FF] ring-1 ring-[#2563D9]"
                      : "bg-[#EEF3F9] hover:bg-[#E7EEF8]",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0 border",
                      sidebarOpen ? "mr-3" : "mr-0",
                      employee.avatar
                        ? "bg-[#38BDF8] text-white border-transparent font-bold"
                        : "bg-white border-[#DDE5F0]",
                    ].join(" ")}
                  >
                    {employee.avatar}
                  </div>

                  {sidebarOpen && (
                    <div className="min-w-0">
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
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanOrder;

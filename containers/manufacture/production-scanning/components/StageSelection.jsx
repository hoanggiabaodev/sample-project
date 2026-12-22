import React from "react";
import TabSwitcherWithSlidingBackground from '@/components/common/tab/TabSwitcherWithSlidingBackground';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { useRouter } from "next/router";

const StageSelection = ({
  activeTab,
  stages,
  selectedStageId,
  isLoading,
  onChangeTab,
  onSelectStage,
  onContinue,
}) => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#344054]">
      <div className="h-[72px] bg-[#003DA0] flex items-center justify-between px-5">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-2 py-1 rounded-full bg-[#E2F0FE] hover:bg-blue-fmrp transition-colors hover:text-white hover:border-white border border-transparent responsive-text-base font-medium text-new-blue capitalize"
        >
          Trang Quản Lý
        </button>
      </div>

      <div className="px-4 py-2">
        <div className="mb-4">
          <Breadcrumb
            items={[
              { label: 'Sản xuất', href: '/manufacture' },
              { label: 'Quét sản xuất' },
            ]}
            className="3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]"
          />
          <h1 className="text-[22px] mt-2 text-title-section text-[#52575E] capitalize font-medium">Quét sản xuất</h1>
        </div>

        <div className="flex items-center justify-between gap-4 mb-7">
          <p className="text-[16px] font-medium text-[#344054]">
            Vui lòng chọn công đoạn làm việc
          </p>

          <button
            type="button"
            onClick={onContinue}
            disabled={!selectedStageId}
            className="h-[38px] min-w-[150px] rounded-[10px] bg-[#2563D9] text-white flex items-center justify-center gap-2 text-[16px] font-bold hover:bg-[#1E56C5] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <span className="text-lg leading-none">✓</span>
            Tiếp tục
          </button>
        </div>

        <div className="flex justify-center mb-7">
          <TabSwitcherWithSlidingBackground
            tabs={[
              { id: 'finished', name: 'Công đoạn thành phẩm' },
              { id: 'semiFinished', name: 'Công đoạn bán thành phẩm' },
            ]}
            activeTab={(() => {
              const tabs = [
                { id: 'finished', name: 'Công đoạn thành phẩm' },
                { id: 'semiFinished', name: 'Công đoạn bán thành phẩm' },
              ];
              return tabs.find((t) => t.id === activeTab) || tabs[0];
            })()}
            onChange={(t) => onChangeTab(t.id)}
            className="!bg-[#E4EAF2] !p-1"
            buttonClassName="!px-6 !py-2"
            buttonActiveClassName="!top-1 !bottom-1 rounded-md"
          />
        </div>

        <div className="grid grid-cols-4 gap-4 md:px-36 lg:px-48 2xl:px-64">
          {isLoading ? (
            // Loading skeleton
            Array.from({ length: 8 }).map((_, idx) => (
              <div key={`skeleton-${idx}`} className="h-[98px] rounded-[10px] border border-[#DDE5F0] bg-white px-4 flex items-center animate-pulse">
                <div className="flex items-center gap-4 w-full">
                  <div className="w-5 h-5 rounded-full bg-[#E5E7EB]" />
                  <div className="flex-1 h-4 bg-[#E5E7EB] rounded" />
                </div>
              </div>
            ))
          ) : stages && stages.length > 0 ? (
            stages.map((stage) => {
              const isSelected = String(selectedStageId) === String(stage.id);

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  className={[
                    "h-[98px] rounded-[10px] border bg-white px-4 flex items-center text-left transition-all",
                    isSelected
                      ? "border-[#2563D9] bg-[#EAF4FF] shadow-[0_0_0_1px_#2563D9]"
                      : "border-[#DDE5F0] hover:border-[#2563D9] hover:bg-[#F8FBFF]",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={[
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0",
                        isSelected ? "border-[#2563D9]" : "border-[#C7D4E5]",
                      ].join(" ")}
                    >
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#2563D9]" />
                      )}
                    </span>

                    <span
                      className={[
                        "text-[16px] font-semibold",
                        isSelected ? "text-[#2563D9]" : "text-[#53627A]",
                      ].join(" ")}
                    >
                      {stage.name}
                    </span>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="col-span-4 py-12 text-center">
              <p className="text-[#66748A] text-[16px]">Không có công đoạn nào</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StageSelection;

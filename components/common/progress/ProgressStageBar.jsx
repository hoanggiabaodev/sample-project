import formatNumber from "@/utils/helpers/formatnumber";
import React, { useMemo } from "react";
import { Customscrollbar } from "@/components/UI/common/Customscrollbar";

const ACTIVE_FILL = "linear-gradient(170.32deg, #1FC583 3.94%, #1F9285 95.71%)";
const INACTIVE_FILL =
  "linear-gradient(160.12deg, #EEF1F5 -28.32%, #F5F7FA 156.47%)";
const TAB_OVERLAP = 10;
const STAGE_BORDER = "#D8DCE3";

const getStageLabel = (stage, index) => stage?.name_stage ?? stage?.title ?? stage?.stage_name ?? stage?.label ?? `Công đoạn ${index + 1}`;

const isStageActive = (stage, index, activeIndex) => {
    if (stage?.active === "1" || stage?.active === 1 || stage?.active === true || stage?.is_active || stage?.status === "1") {
        return true;
    }

    return index <= activeIndex;
};

const StageArrowIcon = ({ active = false, className = "", width = 88 }) => {
    const fillColor = active ? "#1FC583" : "#F3F3F3";

    return (
        <svg
            viewBox="0 0 84 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            width={width}
            height="30"
            className={className}
            aria-hidden="true"
        >
            <path
                d="M75.0595 26.4645C74.3014 27.4337 73.1394 28 71.9089 28H4C1.79086 28 0 26.2091 0 24V4C0 1.79086 1.79086 0 4 0H71.9089C73.1394 0 74.3014 0.566327 75.0595 1.53551L82.8818 11.5355C84.0143 12.9833 84.0143 15.0167 82.8818 16.4645L75.0595 26.4645Z"
                fill={fillColor}
                stroke={STAGE_BORDER}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
};

const ProgressStageBar = ({ total = 4, done = 0, quantity = 5, name_active, stages = [] }) => {
    const { percent, backgroundBar, backgroundFill, isDoneAll, hasStageList, activeIndex, normalizedStages } = useMemo(() => {
        const safeTotal = Math.max(Number(total) || 0, 0);
        const safeDone = Math.max(0, Math.min(Number(done) || 0, safeTotal));
        const percent = safeTotal === 0 ? 0 : Math.round((safeDone / safeTotal) * 100);
        const isDoneAll = safeTotal > 0 && safeDone === safeTotal;
        const isNothingDone = safeDone === 0;
        const hasStageList = Array.isArray(stages) && stages.length > 0;
        const activeIndex = safeDone > 0 ? Math.min(safeDone - 1, hasStageList ? stages.length - 1 : safeTotal - 1) : -1;

        const normalizedStages = hasStageList
            ? stages.map((stage, index) => ({
                ...stage,
                label: getStageLabel(stage, index),
            }))
            : [];

        const backgroundBar = "linear-gradient(160.12deg, rgba(31, 197, 131, 0.2) -28.32%, rgba(31, 146, 133, 0.2) 156.47%)";
        const backgroundFill = isNothingDone ? "transparent" : ACTIVE_FILL;

        return { percent, backgroundBar, backgroundFill, isDoneAll, hasStageList, activeIndex, normalizedStages };
    }, [done, stages, total]);

    if (hasStageList) {
        return (
            <Customscrollbar
                horizontalOnly
                showOnHover
                className="w-full overflow-x-auto"
            >
                <div className="inline-flex min-w-max items-stretch">
                    {normalizedStages.map((stage, index) => {
                        const activeState = isStageActive(stage, index, activeIndex);

                        return (
                            <div
                                key={`${stage?.id ?? stage?.name_stage ?? index}`}
                                className="relative shrink-0"
                                style={{ marginLeft: index > 0 ? -TAB_OVERLAP : 0, zIndex: normalizedStages.length - index }}
                            >
                                <StageArrowIcon active={activeState} className="block h-7 w-[88px]" />
                                <span
                                    className={`pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center text-[10px] 3xl:text-xs xl:text-[11px] font-medium ${activeState ? "text-white" : "text-[#9295A4]"}`}
                                    title={stage?.label}
                                >
                                    <span className="block w-full min-w-0 truncate">{stage?.label}</span>
                                </span>
                            </div>
                        );
                    })}
                </div>
            </Customscrollbar>
        );
    }

    return (
        <div className="flex items-center gap-2 w-full">
            <div
                className="relative w-full 3xl:h-7 h-6 rounded-full overflow-hidden"
                style={{ background: backgroundBar }}
            >
                <div
                    className={`rounded-full h-full transition-all duration-300`}
                    style={{
                        width: `${percent}%`,
                        background: backgroundFill,
                    }}
                />
                <div className={`${name_active ? "justify-between" : "justify-end"} absolute inset-0 flex items-center px-3 text-white 3xl:text-xs xl:text-[11px] text-[10px] font-normal`}>
                    {name_active && (
                        <span className="text-white">
                            {name_active}: {formatNumber(Number(quantity))}
                        </span>
                    )}
                    <span className={`${isDoneAll ? "text-white" : "text-black-color"}`}>
                        {done}/{total} công đoạn
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ProgressStageBar;

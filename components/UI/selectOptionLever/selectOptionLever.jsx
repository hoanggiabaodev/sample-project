import React from "react";

const SelectOptionLever = (props, meta) => {
    const { label, level = 0, code, lineContinues, isLastChild } = props || {};
    const lvl = parseInt(level, 10) || 0; 

    // Hiển thị thêm mã chi phí trong ngoặc nếu có: ví dụ "Tài Chính Kế toán (345)"
    const displayLabel =
        code && !label?.includes(`(${code})`)
            ? `${label} (${code})`
            : label;

    // Khi được chọn và hiển thị trong ô input của Select, chỉ hiển thị nhãn chữ
    if (meta?.context === "value") {
        return <span className="truncate">{displayLabel}</span>;
    }

    // Cấp 0 (root): hiển thị chữ không có đường nét
    if (lvl <= 0) {
        return (
            <div className="flex items-center text-sm font-semibold text-gray-800 py-2 px-3 min-h-[36px] w-full">
                <span className="truncate">{displayLabel}</span>
            </div>
        );
    }

    // Cấp con (> 0): vẽ đường nét dạng cây (đường kẻ dọc và nhánh cong rẽ ngang ╰─ / ├─)
    const columns = [];
    for (let i = 0; i < lvl; i++) {
        const isCurrentBranch = i === lvl - 1;
        if (isCurrentBranch) {
            // Xác định xem đường dọc có tiếp tục đi xuống dưới hay dừng lại tại nhánh cong này
            const continuesDown =
                Array.isArray(lineContinues) && lineContinues.length > i
                    ? lineContinues[i]
                    : isLastChild !== undefined
                        ? !isLastChild
                        : false;

            columns.push(
                <span
                    key={i}
                    className="relative inline-flex items-center justify-center w-[18px] self-stretch flex-shrink-0"
                >
                    <svg
                        className="w-[18px] h-full overflow-visible"
                        viewBox="0 0 18 36"
                        preserveAspectRatio="none"
                    >
                        {continuesDown ? (
                            <>
                                {/* Đường trục dọc thẳng tắp đi xuyên suốt từ trên xuống dưới, vượt mép để nối liền khít giữa các option */}
                                <line
                                    x1="6"
                                    y1="-6"
                                    x2="6"
                                    y2="42"
                                    stroke="#CBD5E1"
                                    strokeWidth="1.5"
                                />
                                {/* Nhánh cong bo tròn rẽ mượt từ trục dọc sang phải */}
                                <path
                                    d="M 6 10 Q 6 18 14 18 H 18"
                                    fill="none"
                                    stroke="#CBD5E1"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                />
                            </>
                        ) : (
                            /* Item cuối của nhánh: đường dọc đi từ trên xuống và uốn cong rẽ ngang, dừng hoàn toàn */
                            <path
                                d="M 6 -6 V 10 Q 6 18 14 18 H 18"
                                fill="none"
                                stroke="#CBD5E1"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                            />
                        )}
                    </svg>
                </span>
            );
        } else {
            // Các cấp cha trước đó: kiểm tra xem trục dọc của cấp cha có tiếp tục đi qua dòng này không
            const ancestorContinues =
                Array.isArray(lineContinues) && lineContinues.length > i
                    ? lineContinues[i]
                    : true;

            columns.push(
                <span
                    key={i}
                    className="relative inline-flex items-center justify-center w-[18px] self-stretch flex-shrink-0"
                >
                    {ancestorContinues && (
                        <svg
                            className="w-[18px] h-full overflow-visible"
                            viewBox="0 0 18 36"
                            preserveAspectRatio="none"
                        >
                            <line
                                x1="6"
                                y1="-6"
                                x2="6"
                                y2="42"
                                stroke="#CBD5E1"
                                strokeWidth="1.5"
                            />
                        </svg>
                    )}
                </span>
            );
        }
    }

    return (
        <div className="flex items-center text-sm py-1.5 px-3 min-h-[36px] w-full">
            {columns}
            <span className="ml-1 text-gray-700 truncate">{displayLabel}</span>
        </div>
    );
};

export default SelectOptionLever;

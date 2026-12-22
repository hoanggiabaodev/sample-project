// components/ProgressCircle.jsx

export default function ProgressCircle({
    className,
    title,
    step,
    total,
    quantity,
    stages = [],
    name = 'công đoạn',
    showStepWhenZero = true,
    useProgressColor = false,
    isOnTime = false,
    showName = true,
}) {
    const safeTotal = total || 0
    const percent = isOnTime ? 100 : safeTotal > 0 ? (step / safeTotal) * 100 : 0
    const strokeDashoffset = 100 - percent
    const progressHue = useProgressColor
        ? percent <= 50
            ? 120 - (percent / 50) * 85
            : 35 - ((percent - 50) / 50) * 35
        : 0
    const progressLightness = percent <= 10 ? 40 : 52
    const strokeColor = isOnTime ? '#16a34a' : useProgressColor ? `hsl(${progressHue}, 85%, ${progressLightness}%)` : '#007bff'
    return (
        <div className={`${className} relative w-full h-full`}>
            {/* Circle SVG */}
            <div className='flex flex-col items-center justify-center 3xl:size-[90px] size-[80px] mx-auto relative'>
                <svg className="absolute top-0 left-0 w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" stroke="#E5E7EB" strokeWidth="4" />
                    {(step || isOnTime) && (
                        <circle
                            cx="18"
                            cy="18"
                            r="16"
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="4"
                            strokeDasharray="100"
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                        />
                    )}
                </svg>

                {/* Info */}
                <div className="relative z-10 flex flex-col items-center">
                    {showName && (
                        <span className="text-[7px] text-[#9295A4] font-medium">
                            {step === 0 && !showStepWhenZero ? `${total} ${name}` : `${step}/${total} ${name}`}
                        </span>
                    )}
                    <h3 className="text-[10px] font-semibold text-center">{title}</h3>
                    {quantity && <span className="text-[9px] font-medium text-[#9295A4]">SL: {quantity}</span>}
                </div>
            </div>
        </div>
    )
}

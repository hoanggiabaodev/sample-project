import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import { useState } from 'react';

const toNumber = value => Number(String(value ?? 0).replace(/[^\d.-]/g, '')) || 0;
const formatNumber = value => toNumber(value).toLocaleString('vi-VN');

const getNiceAxis = (maxVal, tickCount = 4) => {
  const safeMax = maxVal > 0 ? maxVal : 1;
  const stepRaw = safeMax / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(stepRaw || 1)));
  const niceStep = Math.ceil(stepRaw / magnitude) * magnitude || 1;
  const axisMax = niceStep * tickCount;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => axisMax - i * niceStep);
  return { axisMax, ticks };
};

const formatCompact = val => {
  if (val >= 1000000) return `${formatNumber(+(val / 1000000).toFixed(1))}M`;
  if (val >= 1000) return `${formatNumber(+(val / 1000).toFixed(0))}k`;
  return formatNumber(val);
};

// Combo Bar (order_count) + Line (amount) Chart — Tab Đơn hàng
export const ComboBarLineChart = ({ chart, title = 'Xu hướng đơn hàng', groupBy, groupByOptions, loading = false, onGroupByChange }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const points = Array.isArray(chart?.points) ? chart.points : [];

  const counts = points.map(p => toNumber(p.order_count));
  const amounts = points.map(p => toNumber(p.amount));
  const countAxis = getNiceAxis(Math.max(0, ...counts));
  const amountAxis = getNiceAxis(Math.max(0, ...amounts));

  const W = 520;
  const H = 145;
  const slotW = points.length > 0 ? W / points.length : W;
  const barW = Math.min(26, Math.max(6, slotW * 0.52));

  const plotPoints = points.map((p, i) => {
    const cx = slotW * i + slotW / 2;
    const barH = (counts[i] / countAxis.axisMax) * (H - 12);
    const barY = H - barH;
    const lineY = H - (amounts[i] / amountAxis.axisMax) * (H - 12);
    return {
      ...p,
      count: counts[i],
      amount: amounts[i],
      cx,
      barY,
      barH,
      lineY,
      displayDate: p.full_date || p.date || p.label,
    };
  });

  const linePolyline = plotPoints.map(p => `${p.cx},${p.lineY}`).join(' ');
  const activePoint = activeIndex !== null && plotPoints[activeIndex] ? plotPoints[activeIndex] : null;
  const xLabelStep = plotPoints.length > 10 ? Math.ceil(plotPoints.length / 8) : 1;

  return (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">{title}</h3>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-[#6F839A]">
            <span className="flex items-center gap-1">
              <span className="inline-block size-2 rounded-sm bg-[#93C5FD]" /> Số đơn
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-0.5 w-3 bg-[#1687F8]" /> Giá trị (VND)
            </span>
          </div>
        </div>
        {onGroupByChange && (
          <SelectComponent
            options={groupByOptions}
            value={groupByOptions.find(o => o.value === groupBy) || groupByOptions[0]}
            onChange={selected => onGroupByChange(selected?.value || 'day')}
            isClearable={false}
            className="!min-w-[130px]"
            styles={{
              control: base => ({ ...base, minHeight: 34, height: 34, borderRadius: '8px', cursor: 'pointer' }),
              option: base => ({ ...base, cursor: 'pointer' }),
            }}
          />
        )}
      </div>

      {loading ? (
        <div className="mt-2 flex h-[170px] items-center justify-center">
          <Loading className="h-32" color="#0f4f9e" />
        </div>
      ) : plotPoints.length ? (
        <div className="relative mt-2 h-[175px]">
          <div className="absolute inset-x-0 top-0 flex h-[145px] flex-col justify-between">
            {countAxis.ticks.map((tick, idx) => (
              <div key={idx} className="flex items-center">
                <span className="w-8 shrink-0 text-[9px] text-[#91A2B4]">{formatNumber(tick)}</span>
                <span className="h-px flex-1 bg-[#EDF2F7]" />
                <span className="w-10 shrink-0 pl-1 text-right text-[9px] text-[#91A2B4]">
                  {formatCompact(amountAxis.ticks[idx])}
                </span>
              </div>
            ))}
          </div>

          <div className="absolute bottom-[22px] left-8 right-10 top-0">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
              {plotPoints.map((p, i) => (
                <rect
                  key={`b-${i}`}
                  x={p.cx - barW / 2}
                  y={p.barY}
                  width={barW}
                  height={Math.max(0, p.barH)}
                  rx={3}
                  fill={activeIndex === i ? '#3B82F6' : '#93C5FD'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(null)}
                />
              ))}
              {plotPoints.length > 1 && (
                <polyline
                  points={linePolyline}
                  fill="none"
                  stroke="#0875F5"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  className="pointer-events-none"
                />
              )}
              {plotPoints.map((p, i) => (
                <circle
                  key={`c-${i}`}
                  cx={p.cx}
                  cy={p.lineY}
                  r={activeIndex === i ? 4.5 : 3}
                  fill="#FFFFFF"
                  stroke="#0875F5"
                  strokeWidth={activeIndex === i ? 3 : 2}
                  vectorEffect="non-scaling-stroke"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(null)}
                />
              ))}
            </svg>

            {activePoint && (
              <div
                className="pointer-events-none absolute z-20 min-w-[155px] -translate-x-1/2 rounded-md border border-[#D8E3EF] bg-white px-3 py-2 shadow-[0_4px_12px_rgba(16,42,86,0.12)]"
                style={{
                  left: `${Math.min(Math.max((activePoint.cx / W) * 100, 15), 82)}%`,
                  top: `${Math.max((Math.min(activePoint.barY, activePoint.lineY) / H) * 100 - 30, 0)}%`,
                }}
              >
                <p className="text-[10px] text-[#63809E]">{activePoint.displayDate}</p>
                <p className="mt-0.5 text-xs font-medium text-[#264B78]">Số đơn: {formatNumber(activePoint.count)}</p>
                <p className="text-xs font-medium text-[#0875F5]">Giá trị: {formatNumber(activePoint.amount)} đ</p>
              </div>
            )}
          </div>

          <div className="absolute bottom-0 left-8 right-10 flex justify-between text-[9px] text-[#8295A9]">
            {plotPoints
              .filter((_, i) => i % xLabelStep === 0 || i === plotPoints.length - 1)
              .map((p, i) => (
                <span key={i}>{p.label}</span>
              ))}
          </div>
        </div>
      ) : (
        <div className="flex h-[170px] items-center justify-center"><NoData type="table" classNameImage="max-w-[90px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Chưa có dữ liệu" /></div>
      )}
    </div>
  );
};

// Grouped Bar Chart (SL đặt vs SL đã giao) — Tab Sản phẩm
export const GroupedBarChart = ({ chart, title = 'So sánh SL đặt & SL đã giao', loading = false }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const items = Array.isArray(chart?.items) ? chart.items.slice(0, 8) : [];

  const maxVal = Math.max(
    0,
    ...items.flatMap(it => [toNumber(it.quantity_ordered), toNumber(it.quantity_delivered)])
  );
  const { axisMax, ticks } = getNiceAxis(maxVal);

  return (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">{title}</h3>
        <div className="flex items-center gap-4 text-[11px] text-[#6F839A]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-sm bg-[#3B82F6]" /> SL đặt
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-sm bg-[#22C55E]" /> SL đã giao
          </span>
        </div>
      </div>

      {loading ? (
        <div className="mt-3 flex h-[190px] items-center justify-center">
          <Loading className="h-32" color="#0f4f9e" />
        </div>
      ) : items.length ? (
        <div className="relative mt-4 flex h-[190px]">
          <div className="flex w-10 shrink-0 flex-col justify-between pb-6 text-right pr-2 text-[9px] text-[#91A2B4]">
            {ticks.map((tick, idx) => (
              <span key={idx}>{formatCompact(tick)}</span>
            ))}
          </div>

          <div className="relative flex flex-1 items-end justify-around gap-3 border-b border-l border-[#EDF2F7] px-3 pb-6">
            {items.map((item, idx) => {
              const ordered = toNumber(item.quantity_ordered);
              const delivered = toNumber(item.quantity_delivered);
              const remaining = toNumber(item.quantity_remaining ?? Math.max(0, ordered - delivered));
              const rate = toNumber(item.fulfillment_rate_percent);
              const orderedH = Math.max(ordered > 0 ? 4 : 0, (ordered / axisMax) * 100);
              const deliveredH = Math.max(delivered > 0 ? 4 : 0, (delivered / axisMax) * 100);

              return (
                <div
                  key={`${item.code || item.name}-${idx}`}
                  className="relative flex h-full flex-1 flex-col items-center justify-end"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  <div className="flex h-full w-full max-w-[56px] items-end justify-center gap-1">
                    <div
                      className="w-1/2 rounded-t bg-[#3B82F6] transition-all"
                      style={{ height: `${orderedH}%` }}
                    />
                    <div
                      className="w-1/2 rounded-t bg-[#22C55E] transition-all"
                      style={{ height: `${deliveredH}%` }}
                    />
                  </div>
                  <span
                    title={item.name}
                    className="absolute bottom-[-20px] max-w-[78px] truncate text-center text-[10px] text-[#647B95]"
                  >
                    {item.code || item.name}
                  </span>

                  {activeIndex === idx && (
                    <div className="pointer-events-none absolute -top-2 z-20 min-w-[165px] -translate-y-full rounded-md border border-[#D8E3EF] bg-white px-3 py-2 text-xs shadow-[0_4px_12px_rgba(16,42,86,0.12)]">
                      <p className="font-semibold text-[#173A69] line-clamp-1">{item.name || item.code}</p>
                      <p className="mt-1 text-[#3B82F6]">SL đặt: {formatNumber(ordered)}</p>
                      <p className="text-[#22C55E]">SL đã giao: {formatNumber(delivered)}</p>
                      <p className="text-[#6F839A]">Còn lại: {formatNumber(remaining)}</p>
                      <p className="text-[#173A69] font-medium">Hoàn thành: {formatNumber(rate)}%</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex h-[170px] items-center justify-center"><NoData type="table" classNameImage="max-w-[90px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Chưa có dữ liệu" /></div>
      )}
    </div>
  );
};

// Stacked Bar Chart (Giao sớm / Đúng hạn / Trễ hạn) — Tab Giao hàng
export const StackedBarChart = ({ chart, title = 'Hiệu suất giao hàng', groupBy, groupByOptions, loading = false, onGroupByChange }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const points = Array.isArray(chart?.points) ? chart.points : [];

  const totals = points.map(p => toNumber(p.early) + toNumber(p.on_time) + toNumber(p.late));
  const { axisMax, ticks } = getNiceAxis(Math.max(0, ...totals));
  const xLabelStep = points.length > 10 ? Math.ceil(points.length / 8) : 1;

  return (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">{title}</h3>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-[#6F839A]">
            <span className="flex items-center gap-1">
              <span className="inline-block size-2 rounded-sm bg-[#3B82F6]" /> Giao sớm
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block size-2 rounded-sm bg-[#22C55E]" /> Đúng hạn
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block size-2 rounded-sm bg-[#EF4444]" /> Trễ hạn
            </span>
          </div>
        </div>
        {onGroupByChange && (
          <SelectComponent
            options={groupByOptions}
            value={groupByOptions.find(o => o.value === groupBy) || groupByOptions[0]}
            onChange={selected => onGroupByChange(selected?.value || 'day')}
            isClearable={false}
            className="!min-w-[130px]"
            styles={{
              control: base => ({ ...base, minHeight: 34, height: 34, borderRadius: '8px', cursor: 'pointer' }),
              option: base => ({ ...base, cursor: 'pointer' }),
            }}
          />
        )}
      </div>

      {loading ? (
        <div className="mt-2 flex h-[170px] items-center justify-center">
          <Loading className="h-32" color="#0f4f9e" />
        </div>
      ) : points.length ? (
        <div className="relative mt-3 flex h-[170px]">
          <div className="flex w-8 shrink-0 flex-col justify-between pb-5 text-right pr-2 text-[9px] text-[#91A2B4]">
            {ticks.map((tick, idx) => (
              <span key={idx}>{formatNumber(tick)}</span>
            ))}
          </div>

          <div className="relative flex flex-1 items-end justify-around gap-1.5 border-b border-l border-[#EDF2F7] px-2 pb-5">
            {points.map((p, idx) => {
              const early = toNumber(p.early);
              const onTime = toNumber(p.on_time);
              const late = toNumber(p.late);
              const earlyH = (early / axisMax) * 100;
              const onTimeH = (onTime / axisMax) * 100;
              const lateH = (late / axisMax) * 100;

              return (
                <div
                  key={`${p.label}-${idx}`}
                  className="relative flex h-full flex-1 flex-col items-center justify-end"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  <div className="flex h-full w-full max-w-[26px] flex-col-reverse overflow-hidden rounded-t">
                    {early > 0 && <div className="w-full bg-[#3B82F6]" style={{ height: `${earlyH}%` }} />}
                    {onTime > 0 && <div className="w-full bg-[#22C55E]" style={{ height: `${onTimeH}%` }} />}
                    {late > 0 && <div className="w-full bg-[#EF4444]" style={{ height: `${lateH}%` }} />}
                  </div>

                  {(idx % xLabelStep === 0 || idx === points.length - 1) && (
                    <span className="absolute bottom-[-18px] whitespace-nowrap text-[9px] text-[#8295A9]">
                      {p.label}
                    </span>
                  )}

                  {activeIndex === idx && (
                    <div className="pointer-events-none absolute -top-2 z-20 min-w-[140px] -translate-y-full rounded-md border border-[#D8E3EF] bg-white px-3 py-2 text-xs shadow-[0_4px_12px_rgba(16,42,86,0.12)]">
                      <p className="font-semibold text-[#173A69]">{p.full_date || p.label}</p>
                      <p className="mt-0.5 text-[#3B82F6]">Giao sớm: {formatNumber(early)}</p>
                      <p className="text-[#22C55E]">Đúng hạn: {formatNumber(onTime)}</p>
                      <p className="text-[#EF4444]">Trễ hạn: {formatNumber(late)}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex h-[170px] items-center justify-center"><NoData type="table" classNameImage="max-w-[90px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Chưa có dữ liệu" /></div>
      )}
    </div>
  );
};


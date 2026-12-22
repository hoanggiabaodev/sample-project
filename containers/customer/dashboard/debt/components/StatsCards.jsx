import { DEBT_STATS_CONFIG } from './data';
import { useDebt } from '../context/DebtContext';

const FALLBACK_VALUE = '0 đ';

const StatsCards = () => {
  const { debt } = useDebt();

  const kpi = debt?.kpi ?? {};

  return (
    <div className="grid grid-cols-5 gap-2">
      {DEBT_STATS_CONFIG.map(item => {
        const Icon = item.icon;

        return (
          <div
            key={item.key}
            className="flex min-h-[90px] items-start gap-3 rounded-lg border border-[#E5EBF2] bg-white p-3 shadow-[0_2px_8px_rgba(16,42,86,0.03)]"
          >
            <div
              className="flex size-11 shrink-0 items-center justify-center rounded-lg"
              style={{
                color: item.color,
                backgroundColor: item.bg,
              }}
            >
              <Icon
                size={25}
                variant="Bold"
              />
            </div>

            <div className="min-w-0">
              <p className="text-[13px] text-[#607894]">
                {item.label}
              </p>

              <p className="mt-1 whitespace-nowrap text-lg font-bold leading-5 text-[#102A56]">
                {kpi[item.valueKey] ?? FALLBACK_VALUE}
              </p>

              <p className="mt-2 text-[12px] text-[#7890AA]">
                {kpi[item.subKey] ?? '0% tổng công nợ'}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;

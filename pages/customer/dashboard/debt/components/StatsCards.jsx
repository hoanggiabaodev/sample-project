import { DEBT_STATS } from './data';

const StatsCards = () => {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-5">
      {DEBT_STATS.map(item => {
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

              <p className="mt-1 whitespace-nowrap text-[21px] font-bold leading-5 text-[#102A56]">
                {item.value}
              </p>

              <p
                className="mt-2 text-[11px]"
                style={{
                  color:
                    item.subColor ||
                    '#7890AA',
                }}
              >
                {item.sub}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
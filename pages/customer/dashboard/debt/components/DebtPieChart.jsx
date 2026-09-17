import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { DEBT_STATUS } from './data';

const DebtPieChart = () => {
  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <h2 className="text-[15px] font-semibold text-[#203D66]">
        Tình trạng công nợ
      </h2>

      <div className="mt-2 flex items-center gap-2">
        <div className="relative h-[125px] w-[125px] shrink-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <PieChart>
              <Pie
                data={DEBT_STATUS}
                dataKey="value"
                innerRadius={37}
                outerRadius={58}
                stroke="none"
              >
                {DEBT_STATUS.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[14px] font-bold text-[#102A56]">
              125,400,000
            </p>

            <p className="text-[10px] text-[#7A91AA]">
              Tổng công nợ
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          {DEBT_STATUS.map(item => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-[11px]"
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    item.color,
                }}
              />

              <span className="w-[72px] text-[#56708F]">
                {item.name}
              </span>

              <span className="whitespace-nowrap font-semibold text-[#24456F]">
                {item.amount}
              </span>

              <span className="text-[#8EA0B4]">
                ({item.percent})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DebtPieChart;
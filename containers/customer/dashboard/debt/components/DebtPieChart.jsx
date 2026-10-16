import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { useDebt } from '../context/DebtContext';

const DebtPieChart = () => {
  const { debt } = useDebt();

  const items = (debt?.aging?.items ?? []).map(item => ({
    name: item.label,
    value: Number(item.amount) || 0,
    amount: item.amount_formatted,
    percent: `${Number(item.percent) || 0}%`,
    color: item.color,
  }));

  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <h2 className="text-[14px] font-semibold leading-tight text-[#203D66]">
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
                data={items}
                dataKey="value"
                innerRadius={37}
                outerRadius={58}
                stroke="none"
              >
                {items.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[12px] font-bold text-[#102A56]">
              {debt?.aging?.donut_center_text ?? '0 đ'}
            </p>

            <p className="text-[10px] text-[#7A91AA]">
              {debt?.aging?.donut_center_subtext ?? 'Tổng công nợ'}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          {items.map(item => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-[11px]"
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="w-[85px] shrink-0 whitespace-nowrap text-[#56708F]">
                {item.name}
              </span>

              <span className="whitespace-nowrap font-semibold text-[#24456F]">
                {item.amount}
              </span>

              <span className="whitespace-nowrap text-[#8EA0B4]">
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

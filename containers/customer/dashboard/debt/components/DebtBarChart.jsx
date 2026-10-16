import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDebt } from '../context/DebtContext';

const formatAxis = value => {
  const number = Number(value) || 0;

  if (number >= 1e9) return `${(number / 1e9).toFixed(1)}B`;
  if (number >= 1e6) return `${(number / 1e6).toFixed(1)}M`;
  if (number >= 1e3) return `${(number / 1e3).toFixed(0)}K`;

  return number;
};

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;

  return (
    <div className="rounded-md border border-[#E5EBF2] bg-white px-2 py-1 shadow-sm">
      <p className="text-[11px] font-medium text-[#203D66]">{item?.name}</p>
      <p className="text-[11px] text-[#536E8B]">{item?.amount}</p>
    </div>
  );
};

const DebtBarChart = () => {
  const { debt } = useDebt();

  const items = (debt?.aging?.items ?? []).map(item => ({
    name: item.label,
    value: Number(item.amount) || 0,
    amount: item.amount_formatted,
    color: item.color,
  }));

  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[14px] font-semibold leading-tight text-[#203D66]">
          Phân bổ công nợ theo thời hạn
        </h2>

        <span className="text-[11px] text-[#8297AF]">
          Đơn vị: VNĐ
        </span>
      </div>

      <div className="h-[140px]">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <BarChart
            data={items}
            margin={{
              top: 10,
              right: 5,
              left: -20,
              bottom: 0,
            }}
          >
            <CartesianGrid
              stroke="#EDF1F5"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tick={{
                fill: '#667F9C',
                fontSize: 11,
              }}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{
                fill: '#667F9C',
                fontSize: 11,
              }}
              tickFormatter={formatAxis}
            />

            <Tooltip content={<ChartTooltip />} />

            <Bar
              dataKey="value"
              radius={[4, 4, 0, 0]}
              maxBarSize={46}
            >
              {items.map(item => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DebtBarChart;

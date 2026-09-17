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
import { DEBT_BY_TERM } from './data';

const DebtBarChart = () => {
  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#203D66]">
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
            data={DEBT_BY_TERM}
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
              tickFormatter={value =>
                `${value}M`
              }
            />

            <Tooltip />

            <Bar
              dataKey="value"
              radius={[4, 4, 0, 0]}
              maxBarSize={46}
            >
              {DEBT_BY_TERM.map(item => (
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
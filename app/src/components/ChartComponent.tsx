import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from 'recharts';
import type { ChartDataPoint } from '@/types';

interface ChartComponentProps {
  data: ChartDataPoint[];
  title: string;
  color?: string;
  alertThreshold?: number;
  alertDirection?: 'above' | 'below';
  unit?: string;
  height?: number;
}

export default function ChartComponent({
  data,
  title,
  color = '#7c3aed',
  alertThreshold,
  alertDirection = 'above',
  unit = '',
  height = 280,
}: ChartComponentProps) {
  // Guard against empty data to prevent -Infinity/Infinity
  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center justify-center" style={{ height }}>
        <p className="text-gray-500 text-sm">No data available</p>
      </div>
    );
  }

  const values = data.map((d) => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding  = maxValue === minValue ? 5 : (maxValue - minValue) * 0.15;
  const yDomain  = [
    Math.floor(minValue - padding),
    Math.ceil(maxValue + padding),
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const isAlert = payload[0]?.payload?.alert;
      return (
        <div className="bg-gray-900/95 backdrop-blur-xl rounded-lg shadow-xl border border-white/20 px-3 py-2">
          <p className="text-xs text-gray-400">{label}</p>
          <p className={`text-sm font-bold ${isAlert ? 'text-orange-400' : 'text-white'}`}>
            {payload[0].value}
            {unit && <span className="text-xs text-gray-400 ml-1">{unit}</span>}
            {isAlert && <span className="text-[10px] text-orange-400 ml-1.5">⚠ ALERT</span>}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      {title && <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.3)" horizontal={true} vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={{ stroke: 'rgba(255,255,255,0.3)' }}
            tickLine={false}
          />
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={{ stroke: 'rgba(255,255,255,0.3)' }}
            tickLine={false}
            width={42}
          />
          <Tooltip content={<CustomTooltip />} />
          {alertThreshold && alertDirection === 'above' && (
            <ReferenceArea
              y1={alertThreshold}
              y2={yDomain[1]}
              fill="rgba(249,115,22,0.08)"
              stroke="rgba(249,115,22,0.25)"
            />
          )}
          {alertThreshold && alertDirection === 'below' && (
            <ReferenceArea
              y1={yDomain[0]}
              y2={alertThreshold}
              fill="rgba(249,115,22,0.08)"
              stroke="rgba(249,115,22,0.25)"
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            dot={(props: any) => {
              const { cx, cy, payload } = props;
              return (
                <circle
                  cx={cx}
                  cy={cy}
                  r={payload.alert ? 5 : 3}
                  fill={payload.alert ? '#f97316' : color}
                  stroke="rgba(0,0,0,0.5)"
                  strokeWidth={2}
                />
              );
            }}
            activeDot={{ r: 6, fill: color, stroke: 'rgba(255,255,255,0.3)', strokeWidth: 2 }}
            animationDuration={800}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

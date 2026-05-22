import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TimingDataPoint } from '../types';
import { cc } from '../lib/format';

interface Props {
  data: TimingDataPoint[];
  selectedK: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <div className="font-semibold text-gray-700 mb-1">{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex gap-2 items-center">
          <span style={{ color: entry.color }} className="font-medium">{entry.name}:</span>
          <span className="tabular-nums">{cc(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function TimingChart({ data, selectedK }: Props) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-3">
        How your new monthly payment changes depending on when you recast (with the same lump sum + extra monthly payments applied during the wait)
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#edf2f7" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10 }}
            interval={1}
          />
          <YAxis
            tickFormatter={(v: number) => '$' + Math.round(v).toLocaleString()}
            tick={{ fontSize: 11 }}
            width={72}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="newPayment"
            name="New Payment After Recast"
            stroke="#3182ce"
            strokeWidth={2}
            fill="rgba(49,130,206,0.07)"
            dot={(props: any) => {
              const { cx, cy, index } = props;
              const isSelected = data[index]?.k === selectedK;
              if (isSelected) {
                return (
                  <circle
                    key={`dot-${index}`}
                    cx={cx}
                    cy={cy}
                    r={7}
                    fill="#3182ce"
                    stroke="#3182ce"
                  />
                );
              }
              return (
                <circle
                  key={`dot-${index}`}
                  cx={cx}
                  cy={cy}
                  r={3}
                  fill="rgba(49,130,206,0.3)"
                  stroke="rgba(49,130,206,0.3)"
                />
              );
            }}
            activeDot={{ r: 7 }}
          />
          <Line
            type="monotone"
            dataKey="currentPayment"
            name="Current Payment (no recast)"
            stroke="#fc8181"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
            activeDot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

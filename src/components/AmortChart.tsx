import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { AmortDataPoint } from '../types';
import { c } from '../lib/format';

interface Props {
  data: AmortDataPoint[];
  moLeft: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string | number;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const mo = Number(label);
  const yr = Math.floor(mo / 12);
  const rem = mo % 12;
  const timeLabel = mo === 0 ? 'Now' : rem === 0 ? `Yr ${yr}` : `Yr ${yr}, Mo ${rem}`;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <div className="font-semibold text-gray-700 mb-1">{timeLabel}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex gap-2 items-center">
          <span style={{ color: entry.color }} className="font-medium">{entry.name}:</span>
          <span className="tabular-nums">{c(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

function xTickFormatter(value: number): string {
  if (value % 12 === 0) return `Yr ${value / 12}`;
  return '';
}

export default function AmortChart({ data }: Props) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-3">
        Loan balance trajectory — without recast vs. with recast at the selected timing
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#edf2f7" />
          <XAxis
            dataKey="month"
            tickFormatter={xTickFormatter}
            tick={{ fontSize: 10 }}
            interval={11}
          />
          <YAxis
            tickFormatter={(v: number) => '$' + Math.round(v / 1000) + 'k'}
            tick={{ fontSize: 11 }}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Area
            type="monotone"
            dataKey="noRecast"
            name="No Recast"
            stroke="#fc8181"
            strokeWidth={2}
            fill="rgba(252,129,129,0.07)"
          />
          <Area
            type="monotone"
            dataKey="withRecast"
            name="With Recast"
            stroke="#48bb78"
            strokeWidth={2}
            fill="rgba(72,187,120,0.07)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

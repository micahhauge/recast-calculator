import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { HomeValueInputs, LifeEvent, TimelinePoint, TimelineScenario } from '../../types';
import { addMonths, dateToIso, formatMonthYear, monthsBetween, projectHomeValue } from '../../lib/timeline';
import { c } from '../../lib/format';

interface Props {
  data: TimelinePoint[];
  scenarios: TimelineScenario[];
  events: LifeEvent[];
  startDate: string;
  homeValue: HomeValueInputs;
  onAddEventAt?: (dateIso: string) => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}

function makeTooltip(startDate: string, homeValue: HomeValueInputs) {
  return function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
    if (!active || !payload || payload.length === 0 || label === undefined) return null;
    const dateLabel = formatMonthYear(addMonths(startDate, label));
    const homeValueAtMonth = homeValue.currentValue > 0
      ? projectHomeValue(homeValue.currentValue, homeValue.appreciationPct, label)
      : null;
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
        <div className="font-semibold text-gray-700 mb-1">{dateLabel}</div>
        {homeValueAtMonth !== null && (
          <div className="flex gap-3 items-center justify-between text-gray-400 mb-1">
            <span>Est. sale price</span>
            <span className="tabular-nums">{c(homeValueAtMonth)}</span>
          </div>
        )}
        {payload.map((entry) => {
          const realtorFee = homeValueAtMonth !== null
            ? homeValueAtMonth * (homeValue.realtorFeePct / 100)
            : null;
          const equity = homeValueAtMonth !== null ? homeValueAtMonth - entry.value : null;
          return (
            <div key={entry.name} className="mb-1 last:mb-0">
              <div className="flex gap-3 items-center justify-between">
                <span style={{ color: entry.color }} className="font-medium">
                  Mortgage Balance
                </span>
                <span className="tabular-nums text-gray-700">{c(entry.value)}</span>
              </div>
              {homeValueAtMonth !== null && equity !== null && realtorFee !== null && (
                <>
                  <div className="flex gap-3 items-center justify-between text-gray-600">
                    <span>Equity</span>
                    <span className="tabular-nums">{c(equity)}</span>
                  </div>
                  <div className="flex gap-3 items-center justify-between text-red-500">
                    <span>Realtor fees ({homeValue.realtorFeePct}%)</span>
                    <span className="tabular-nums">-{c(realtorFee)}</span>
                  </div>
                  <div className="flex gap-3 items-center justify-between text-emerald-700 font-semibold border-t border-gray-100 mt-1 pt-1">
                    <span>Net to next home</span>
                    <span className="tabular-nums">{c(equity - realtorFee)}</span>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  };
}

export default function BalanceTimelineChart({
  data,
  scenarios,
  events,
  startDate,
  homeValue,
  onAddEventAt,
}: Props) {
  const maxMonth = data.length > 0 ? Number(data[data.length - 1].month) : 0;

  const handleChartClick = (state: { activeLabel?: number | string }) => {
    if (!onAddEventAt) return;
    const month = Number(state?.activeLabel);
    if (!Number.isFinite(month)) return;
    onAddEventAt(dateToIso(addMonths(startDate, month)));
  };

  const eventPoints = events
    .map((ev) => ({ ...ev, month: monthsBetween(startDate, ev.date) }))
    .filter((ev) => ev.month >= 0 && ev.month <= maxMonth)
    .sort((a, b) => a.month - b.month);

  const tickStep = maxMonth <= 12 ? 1 : maxMonth <= 36 ? 3 : maxMonth <= 72 ? 6 : 12;
  const xTicks: number[] = [];
  for (let m = 0; m <= maxMonth; m += tickStep) xTicks.push(m);
  if (xTicks[xTicks.length - 1] !== maxMonth) xTicks.push(maxMonth);
  const CustomTooltip = makeTooltip(startDate, homeValue);

  return (
    <div>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart
          data={data}
          margin={{ top: 40, right: 16, left: 10, bottom: 5 }}
          onClick={handleChartClick}
          style={{ cursor: onAddEventAt ? 'copy' : undefined }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e1e0d9" />
          <XAxis
            dataKey="month"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(m: number) => formatMonthYear(addMonths(startDate, m))}
            tick={{ fontSize: 10, fill: '#898781' }}
            ticks={xTicks}
          />
          <YAxis
            tickFormatter={(v: number) => '$' + Math.round(v / 1000) + 'k'}
            tick={{ fontSize: 11, fill: '#898781' }}
            width={56}
          />
          <Tooltip content={<CustomTooltip />} />
          {scenarios.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
          {eventPoints.map((ev, i) => (
            <ReferenceLine
              key={ev.id}
              x={ev.month}
              stroke="#898781"
              strokeDasharray="4 4"
              label={{
                value: `${ev.emoji} ${ev.label}`,
                position: 'top',
                offset: i % 2 === 0 ? 8 : 24,
                fontSize: 10,
                fill: '#52514e',
              }}
            />
          ))}
          {scenarios.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {onAddEventAt && (
        <div className="text-xs text-gray-400 mt-1 text-center">
          Click a point on the chart to add a life event there
        </div>
      )}
    </div>
  );
}

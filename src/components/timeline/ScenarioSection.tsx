import React, { useMemo } from 'react';
import { HomeValueInputs, LifeEvent, LoanInputs, TimelinePoint, TimelineScenario } from '../../types';
import { addMonths, buildBalanceSeries, formatMonthYear, monthsBetween } from '../../lib/timeline';
import LifeEventManager from './LifeEventManager';
import BalanceTimelineChart from './BalanceTimelineChart';

interface Props {
  scenario: TimelineScenario;
  loan: LoanInputs;
  payment: number;
  onUpdate: (u: Partial<TimelineScenario>) => void;
  onRemove: () => void;
  onCopy: () => void;
  canRemove: boolean;
}

export default function ScenarioSection({
  scenario,
  loan,
  payment,
  onUpdate,
  onRemove,
  onCopy,
  canRemove,
}: Props) {
  const updateHomeValue = (u: Partial<HomeValueInputs>) =>
    onUpdate({ homeValue: { ...scenario.homeValue, ...u } });

  const updateEvents = (events: LifeEvent[]) => onUpdate({ events });

  const addEventAt = (dateIso: string) => {
    updateEvents([
      ...scenario.events,
      { id: crypto.randomUUID(), emoji: '📌', label: 'New Event', date: dateIso },
    ]);
  };

  const maxMonth = useMemo(() => {
    const eventMonths = scenario.events
      .map((e) => monthsBetween(scenario.startDate, e.date))
      .filter((m) => m >= 0);
    const furthest = eventMonths.length > 0 ? Math.max(...eventMonths) : 0;
    return Math.max(1, Math.min(loan.moLeft, furthest + 3));
  }, [scenario.events, scenario.startDate, loan.moLeft]);

  const series = useMemo(
    () => buildBalanceSeries(loan.curBal, payment, loan.rate, maxMonth, scenario.extraMonthly),
    [loan.curBal, payment, loan.rate, maxMonth, scenario.extraMonthly],
  );

  const chartData = useMemo<TimelinePoint[]>(() => {
    const points: TimelinePoint[] = [];
    for (let m = 0; m <= maxMonth; m++) {
      points.push({
        month: m,
        dateLabel: formatMonthYear(addMonths(scenario.startDate, m)),
        [scenario.id]: parseFloat((series[m] ?? 0).toFixed(2)),
      });
    }
    return points;
  }, [maxMonth, series, scenario.startDate, scenario.id]);

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Left: scenario config */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: scenario.color }}
              aria-hidden
            />
            <input
              type="text"
              value={scenario.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-sm font-semibold border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />
            <button
              type="button"
              onClick={onCopy}
              className="shrink-0 px-2 py-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition"
              aria-label={`Copy ${scenario.name}`}
            >
              Copy
            </button>
            {canRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
                aria-label={`Remove ${scenario.name}`}
              >
                ×
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Extra Monthly Payment</label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-sm text-gray-400 pointer-events-none select-none">
                  $
                </span>
                <input
                  type="number"
                  value={scenario.extraMonthly}
                  step={50}
                  onChange={(e) => onUpdate({ extraMonthly: parseFloat(e.target.value) || 0 })}
                  className="w-full pl-6 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Starting From</label>
              <input
                type="date"
                value={scenario.startDate}
                onChange={(e) => onUpdate({ startDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Current Home Value</label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-sm text-gray-400 pointer-events-none select-none">
                  $
                </span>
                <input
                  type="number"
                  value={scenario.homeValue.currentValue}
                  step={5000}
                  onChange={(e) => updateHomeValue({ currentValue: parseFloat(e.target.value) || 0 })}
                  className="w-full pl-6 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Annual Appreciation</label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  value={scenario.homeValue.appreciationPct}
                  step={0.5}
                  onChange={(e) => updateHomeValue({ appreciationPct: parseFloat(e.target.value) || 0 })}
                  className="w-full pr-8 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
                <span className="absolute right-3 text-sm text-gray-400 pointer-events-none select-none">
                  %
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-600">Realtor Fees</label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  value={scenario.homeValue.realtorFeePct}
                  step={0.5}
                  onChange={(e) => updateHomeValue({ realtorFeePct: parseFloat(e.target.value) || 0 })}
                  className="w-full pr-8 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
                <span className="absolute right-3 text-sm text-gray-400 pointer-events-none select-none">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: life events */}
        <LifeEventManager events={scenario.events} onChange={updateEvents} />
      </div>

      {/* Chart */}
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
          Remaining Balance Over Time
        </div>
        <BalanceTimelineChart
          data={chartData}
          scenarios={[scenario]}
          events={scenario.events}
          startDate={scenario.startDate}
          homeValue={scenario.homeValue}
          onAddEventAt={addEventAt}
        />
      </div>
    </div>
  );
}

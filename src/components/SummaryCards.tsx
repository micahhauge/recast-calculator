import React from 'react';
import { RecastResult } from '../types';
import { cc, c, pct } from '../lib/format';

interface Props {
  result: RecastResult;
  selectedK: number;
}

export default function SummaryCards({ result, selectedK }: Props) {
  const {
    curPmt, curInt, curPri,
    recastBal,
    newPmt, newInt, newPri,
    moSave, breakeven,
  } = result;

  const timingLabel = selectedK === 0 ? 'Now' : `+${selectedK} mo`;

  return (
    <div className="grid grid-cols-2 gap-4 mb-4">

      {/* Card 1 — Current Payment */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
          Current Payment
        </div>
        <div className="text-xs text-gray-500 mb-1">Monthly (original terms)</div>
        <div className="text-3xl font-black tracking-tight tabular-nums text-gray-900">
          {cc(curPmt)}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="bg-gray-50 rounded-lg p-3 border-l-[3px] border-red-400">
            <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Interest</div>
            <div className="text-base font-bold tabular-nums text-gray-800">{cc(curInt)}</div>
            <div className="text-xs text-gray-400">{pct(curInt / curPmt)} of payment</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 border-l-[3px] border-green-400">
            <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Principal</div>
            <div className="text-base font-bold tabular-nums text-gray-800">{cc(curPri)}</div>
            <div className="text-xs text-gray-400">{pct(curPri / curPmt)} of payment</div>
          </div>
        </div>
      </div>

      {/* Card 2 — After Recast */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
          After Recast
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
            {timingLabel}
          </span>
        </div>
        <div className="text-xs text-gray-500 mb-1">New Monthly Payment</div>
        <div className="text-3xl font-black tracking-tight tabular-nums text-gray-900">
          {cc(newPmt)}
        </div>
        <div className="bg-gray-50 rounded-lg p-3 mt-3 border-l-[3px] border-blue-400">
          <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Principal Balance</div>
          <div className="text-base font-bold tabular-nums text-gray-800">{cc(recastBal)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <div className="bg-gray-50 rounded-lg p-3 border-l-[3px] border-red-400">
            <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">1st Mo Interest</div>
            <div className="text-base font-bold tabular-nums text-gray-800">{cc(newInt)}</div>
            <div className="text-xs text-gray-400">{newPmt > 0 ? pct(newInt / newPmt) : '0.0%'} of payment</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 border-l-[3px] border-green-400">
            <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">1st Mo Principal</div>
            <div className="text-base font-bold tabular-nums text-gray-800">{cc(newPri)}</div>
            <div className="text-xs text-gray-400">{newPmt > 0 ? pct(newPri / newPmt) : '0.0%'} of payment</div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-600 text-white rounded-lg p-4 mt-4 flex justify-between items-center">
          <div>
            <div className="text-xs opacity-80 mb-0.5">Monthly Savings</div>
            <div className="text-xl font-extrabold tabular-nums">{cc(moSave)}/mo</div>
          </div>
          <div className="text-right">
            <div className="text-xs opacity-80 mb-0.5">Break-even</div>
            <div className="text-xl font-extrabold tabular-nums">
              {breakeven != null ? `${breakeven} mo` : '—'}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

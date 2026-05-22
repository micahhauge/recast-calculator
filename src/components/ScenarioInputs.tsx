import React from 'react';
import { ScenarioInputs as ScenarioInputsType } from '../types';

interface Props {
  scenario: ScenarioInputsType;
  onUpdate: (u: Partial<ScenarioInputsType>) => void;
}

export default function ScenarioInputs({ scenario, onUpdate }: Props) {
  const sliderLabel =
    scenario.monthsUntilRecast === 0 ? 'Now' : `${scenario.monthsUntilRecast} mo`;

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        Recast Scenario
      </div>

      {/* Lump Sum */}
      <div className="flex flex-col gap-1 mb-4">
        <label className="text-xs font-medium text-gray-600">Lump Sum Payment at Recast</label>
        <div className="relative flex items-center">
          <span className="absolute left-3 text-sm text-gray-400 pointer-events-none select-none">$</span>
          <input
            type="number"
            value={scenario.lumpSum}
            step={1000}
            onChange={(e) => onUpdate({ lumpSum: parseFloat(e.target.value) || 0 })}
            className="w-full pl-6 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition"
          />
        </div>
        <span className="text-xs text-gray-400 mt-0.5">One-time paydown at recast</span>
      </div>

      {/* Months Until Recast Slider */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-gray-600">Months until recast</label>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 tabular-nums min-w-[52px] justify-center">
            {sliderLabel}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={24}
          value={scenario.monthsUntilRecast}
          onChange={(e) => onUpdate({ monthsUntilRecast: parseInt(e.target.value) })}
          className="w-full h-1 cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Now</span>
          <span>6mo</span>
          <span>12mo</span>
          <span>18mo</span>
          <span>24mo</span>
        </div>
      </div>

      {/* Extra Monthly */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">Extra Monthly Principal</label>
        <div className="relative flex items-center">
          <span className="absolute left-3 text-sm text-gray-400 pointer-events-none select-none">$</span>
          <input
            type="number"
            value={scenario.extraMonthly}
            step={100}
            onChange={(e) => onUpdate({ extraMonthly: parseFloat(e.target.value) || 0 })}
            className="w-full pl-6 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition"
          />
        </div>
        <span className="text-xs text-gray-400 mt-0.5">Additional principal each month before recast</span>
      </div>
    </div>
  );
}

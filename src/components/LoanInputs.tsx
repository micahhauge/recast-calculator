import React from 'react';
import { LoanInputs as LoanInputsType } from '../types';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  step?: number;
  prefix?: string;
  suffix?: string;
}

function NumberInput({ label, value, onChange, step = 1, prefix, suffix }: NumberInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm text-gray-400 pointer-events-none select-none">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          step={step}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className={`w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition ${prefix ? 'pl-6' : ''} ${suffix ? 'pr-8' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 text-sm text-gray-400 pointer-events-none select-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

interface Props {
  loan: LoanInputsType;
  onUpdate: (u: Partial<LoanInputsType>) => void;
}

export default function LoanInputs({ loan, onUpdate }: Props) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        Loan Details
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <NumberInput
          label="Original Loan Amount"
          value={loan.origBal}
          onChange={(v) => onUpdate({ origBal: v })}
          step={1000}
          prefix="$"
        />
        <NumberInput
          label="Annual Interest Rate"
          value={loan.rate}
          onChange={(v) => onUpdate({ rate: v })}
          step={0.125}
          suffix="%"
        />
        <NumberInput
          label="Original Term (months)"
          value={loan.termMo}
          onChange={(v) => onUpdate({ termMo: Math.round(v) })}
          step={1}
        />
        <NumberInput
          label="Current Balance"
          value={loan.curBal}
          onChange={(v) => onUpdate({ curBal: v })}
          step={1000}
          prefix="$"
        />
        <NumberInput
          label="Months Remaining"
          value={loan.moLeft}
          onChange={(v) => onUpdate({ moLeft: Math.round(v) })}
          step={1}
        />
      </div>
    </div>
  );
}

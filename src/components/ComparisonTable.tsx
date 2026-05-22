import React from 'react';
import { ScenarioRow } from '../types';
import { c, cc } from '../lib/format';

interface Props {
  rows: ScenarioRow[];
  noRecastPmt: number;
  noRecastBal: number;
}

export default function ComparisonTable({ rows, noRecastPmt, noRecastBal }: Props) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        Scenario Comparison — All Timings
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="bg-gray-100 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-gray-500">
                Scenario
              </th>
              <th className="bg-gray-100 px-3 py-2 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                Balance at Recast
              </th>
              <th className="bg-gray-100 px-3 py-2 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                New Payment
              </th>
              <th className="bg-gray-100 px-3 py-2 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                Monthly Savings
              </th>
              <th className="bg-gray-100 px-3 py-2 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                Total Interest Saved
              </th>
              <th className="bg-gray-100 px-3 py-2 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                Break-even
              </th>
            </tr>
          </thead>
          <tbody>
            {/* No Recast row */}
            <tr className="text-gray-400 italic">
              <td className="px-3 py-2.5 border-b border-gray-100 font-medium text-left">
                No Recast
              </td>
              <td className="px-3 py-2.5 border-b border-gray-100 text-right tabular-nums">
                {c(noRecastBal)}
              </td>
              <td className="px-3 py-2.5 border-b border-gray-100 text-right tabular-nums">
                {cc(noRecastPmt)}
              </td>
              <td className="px-3 py-2.5 border-b border-gray-100 text-right">—</td>
              <td className="px-3 py-2.5 border-b border-gray-100 text-right">—</td>
              <td className="px-3 py-2.5 border-b border-gray-100 text-right">—</td>
            </tr>

            {rows.map((row) => (
              <tr
                key={row.k}
                className={row.isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}
              >
                <td className={`px-3 py-2.5 border-b border-gray-100 text-left ${row.isSelected ? 'font-bold' : 'font-medium'} text-gray-800`}>
                  {row.label}
                  {row.isSelected && (
                    <span className="inline-flex items-center ml-1.5 px-1.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                      selected
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 border-b border-gray-100 text-right tabular-nums text-gray-700">
                  {c(row.recastBal)}
                </td>
                <td className={`px-3 py-2.5 border-b border-gray-100 text-right tabular-nums ${row.isSelected ? 'font-bold text-gray-900' : 'text-gray-700'}`}>
                  {cc(row.newPmt)}
                </td>
                <td className={`px-3 py-2.5 border-b border-gray-100 text-right tabular-nums font-semibold ${row.moSave > 0 ? 'text-emerald-700' : 'text-gray-700'}`}>
                  {row.moSave > 0 ? `${cc(row.moSave)}/mo` : `${cc(row.moSave)}/mo`}
                </td>
                <td className="px-3 py-2.5 border-b border-gray-100 text-right tabular-nums font-semibold text-emerald-700">
                  {c(row.intSaved)}
                </td>
                <td className="px-3 py-2.5 border-b border-gray-100 text-right tabular-nums text-gray-700">
                  {row.breakeven != null ? `${row.breakeven} mo` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

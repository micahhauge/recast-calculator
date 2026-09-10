import React, { useState, useMemo, useEffect } from 'react';
import { LoanInputs, ScenarioInputs, RecastResult, TimingDataPoint, AmortDataPoint, ScenarioRow } from './types';
import {
  pmt,
  projectBalance,
  totalRemainingInterest,
  buildNoRecastArray,
  buildRecastArray,
} from './lib/mortgage';
import LoanInputsComponent from './components/LoanInputs';
import ScenarioInputsComponent from './components/ScenarioInputs';
import SummaryCards from './components/SummaryCards';
import TimingChart from './components/TimingChart';
import AmortChart from './components/AmortChart';
import ComparisonTable from './components/ComparisonTable';
import EquityTimelinePage from './pages/EquityTimelinePage';

const DEFAULT_LOAN: LoanInputs = {
  origBal: 352000,
  rate: 5.875,
  termMo: 180,
  curBal: 227645,
  moLeft: 153,
};

const DEFAULT_SCENARIO: ScenarioInputs = {
  lumpSum: 0,
  monthsUntilRecast: 0,
  extraMonthly: 0,
};

type Page = 'recast' | 'timeline';

function getPageFromLocation(): Page {
  const base = import.meta.env.BASE_URL;
  const path = window.location.pathname;
  const rel = path.startsWith(base) ? path.slice(base.length) : path.replace(/^\//, '');
  return rel.replace(/\/+$/, '') === 'equity-timeline' ? 'timeline' : 'recast';
}

export default function App() {
  const [page, setPage] = useState<Page>(getPageFromLocation);

  useEffect(() => {
    const onPopState = () => setPage(getPageFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [loan, setLoan] = useState<LoanInputs>(DEFAULT_LOAN);
  const [scenario, setScenario] = useState<ScenarioInputs>(DEFAULT_SCENARIO);

  const updateLoan = (u: Partial<LoanInputs>) => setLoan((prev) => ({ ...prev, ...u }));
  const updateScenario = (u: Partial<ScenarioInputs>) => setScenario((prev) => ({ ...prev, ...u }));

  // 1. Current payment based on original loan terms
  const curPmt = useMemo(() => pmt(loan.origBal, loan.rate, loan.termMo), [loan]);

  // 2. Full recast result for the selected scenario
  const result = useMemo<RecastResult>(() => {
    const r = loan.rate / 100 / 12;
    const k = scenario.monthsUntilRecast;

    // Current month breakdown (before any recast)
    const curInt = loan.curBal * r;
    const curPri = curPmt - curInt;

    // Balance at recast date, then subtract lump sum
    const balAtK = projectBalance(loan.curBal, curPmt, loan.rate, k, scenario.extraMonthly);
    const recastBal = Math.max(0, balAtK - scenario.lumpSum);
    const moAfter = loan.moLeft - k;

    // New payment after recast
    const newPmt = pmt(recastBal, loan.rate, moAfter);
    const newInt = recastBal * r;
    const newPri = newPmt - newInt;

    // Savings
    const moSave = curPmt - newPmt;
    const breakeven =
      scenario.lumpSum > 0 && moSave > 0 ? Math.ceil(scenario.lumpSum / moSave) : null;

    // Total interest without recast
    const intNoRecast = totalRemainingInterest(loan.curBal, curPmt, loan.rate, loan.moLeft);

    // Interest during wait period
    let intWait = 0;
    let b = loan.curBal;
    for (let i = 0; i < k; i++) {
      if (b <= 0) break;
      const int = b * r;
      intWait += int;
      b = Math.max(0, b - (curPmt - int) - scenario.extraMonthly);
    }

    const intAfterRecast = totalRemainingInterest(recastBal, newPmt, loan.rate, moAfter);
    const intWithRecast = intWait + intAfterRecast;
    const intSaved = intNoRecast - intWithRecast;

    // Balance drop = how much the balance was reduced vs. current balance
    const balDrop = loan.curBal - recastBal;

    return {
      curPmt,
      curInt,
      curPri,
      recastBal,
      newPmt,
      newInt,
      newPri,
      moSave,
      breakeven,
      intNoRecast,
      intSaved,
      balDrop,
    };
  }, [loan, scenario, curPmt]);

  // 3. Timing chart data: k = 0..24
  const timingData = useMemo<TimingDataPoint[]>(() => {
    const points: TimingDataPoint[] = [];
    for (let k = 0; k <= 24; k++) {
      const bal = projectBalance(loan.curBal, curPmt, loan.rate, k, scenario.extraMonthly);
      const rb = Math.max(0, bal - scenario.lumpSum);
      const mo = loan.moLeft - k;
      const np = mo > 0 ? pmt(rb, loan.rate, mo) : 0;
      points.push({
        k,
        label: k === 0 ? 'Now' : `${k}mo`,
        newPayment: parseFloat(np.toFixed(2)),
        currentPayment: parseFloat(curPmt.toFixed(2)),
      });
    }
    return points;
  }, [loan, scenario, curPmt]);

  // 4. Amortization chart data
  const amortData = useMemo<AmortDataPoint[]>(() => {
    const noRecastArr = buildNoRecastArray(loan.curBal, curPmt, loan.rate, loan.moLeft);
    const withRecastArr = buildRecastArray(
      loan.curBal,
      curPmt,
      loan.rate,
      loan.moLeft,
      scenario.monthsUntilRecast,
      scenario.extraMonthly,
      scenario.lumpSum,
    );

    const len = Math.max(noRecastArr.length, withRecastArr.length);
    const noRecastPadded = [...noRecastArr, ...Array(Math.max(0, len - noRecastArr.length)).fill(0)];
    const withRecastPadded = [...withRecastArr, ...Array(Math.max(0, len - withRecastArr.length)).fill(0)];

    return Array.from({ length: len }, (_, i) => ({
      month: i,
      noRecast: noRecastPadded[i],
      withRecast: withRecastPadded[i],
    }));
  }, [loan, scenario, curPmt]);

  // 5. Scenario rows for comparison table
  const scenarioRows = useMemo<ScenarioRow[]>(() => {
    const milestones = [0, 1, 2, 3, 6, 9, 12, 18, 24].filter((m) => m <= loan.moLeft - 1);
    const r = loan.rate / 100 / 12;

    return milestones.map((k) => {
      const bal = projectBalance(loan.curBal, curPmt, loan.rate, k, scenario.extraMonthly);
      const rb = Math.max(0, bal - scenario.lumpSum);
      const mo = loan.moLeft - k;
      if (mo <= 0) return null;

      const np = pmt(rb, loan.rate, mo);
      const moSave = curPmt - np;

      // Interest during wait
      let intWait = 0;
      let b = loan.curBal;
      for (let i = 0; i < k; i++) {
        if (b <= 0) break;
        const int = b * r;
        intWait += int;
        b = Math.max(0, b - (curPmt - int) - scenario.extraMonthly);
      }

      const intAfter = totalRemainingInterest(rb, np, loan.rate, mo);
      const intSaved = result.intNoRecast - (intWait + intAfter);
      const breakeven =
        scenario.lumpSum > 0 && moSave > 0 ? Math.ceil(scenario.lumpSum / moSave) : null;

      const label = k === 0 ? 'Recast Now' : `In ${k} month${k !== 1 ? 's' : ''}`;

      return {
        k,
        label,
        recastBal: rb,
        newPmt: np,
        moSave,
        intSaved,
        breakeven,
        isSelected: k === scenario.monthsUntilRecast,
      } satisfies ScenarioRow;
    }).filter((row): row is ScenarioRow => row !== null);
  }, [loan, scenario, curPmt, result.intNoRecast]);

  if (page === 'timeline') {
    return <EquityTimelinePage />;
  }

  return (
    <div className="bg-slate-100 min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-950 to-blue-800 text-white px-8 py-5">
        <h1 className="text-xl font-bold tracking-tight">Mortgage Recast Calculator</h1>
        <p className="text-sm opacity-70 mt-0.5">
          Visualize how a lump-sum recast changes your payment — and whether timing matters
        </p>
      </header>

      <div className="max-w-[1380px] mx-auto px-6 py-5 pb-10">

        {/* Inputs row */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <LoanInputsComponent loan={loan} onUpdate={updateLoan} />
          <ScenarioInputsComponent scenario={scenario} onUpdate={updateScenario} />
        </div>

        {/* Summary Cards */}
        <SummaryCards result={result} selectedK={scenario.monthsUntilRecast} />

        {/* Charts */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
              New Payment vs. Recast Timing
            </div>
            <TimingChart data={timingData} selectedK={scenario.monthsUntilRecast} />
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
              Remaining Balance Over Time (no extra payments)
            </div>
            <AmortChart data={amortData} moLeft={loan.moLeft} />
          </div>
        </div>

        {/* Comparison Table */}
        <ComparisonTable
          rows={scenarioRows}
          noRecastPmt={curPmt}
          noRecastBal={loan.curBal}
        />

      </div>
    </div>
  );
}

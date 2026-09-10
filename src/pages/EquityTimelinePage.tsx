import React, { useEffect, useMemo, useState } from 'react';
import { HomeValueInputs, LoanInputs, TimelineScenario } from '../types';
import { pmt } from '../lib/mortgage';
import { addMonths, dateToIso, nextMonthDate, nextScenarioColor } from '../lib/timeline';
import LoanInputsComponent from '../components/LoanInputs';
import ScenarioSection from '../components/timeline/ScenarioSection';

const DEFAULT_LOAN: LoanInputs = {
  origBal: 352000,
  rate: 5.875,
  termMo: 180,
  curBal: 215000,
  moLeft: 150,
};

const TODAY_ISO = new Date().toISOString().slice(0, 10);
const PREGNANT_DATE = nextMonthDate(TODAY_ISO, 0); // next January

const DEFAULT_HOME_VALUE: HomeValueInputs = {
  currentValue: 650000,
  appreciationPct: 1,
  realtorFeePct: 6,
};

const DEFAULT_SCENARIOS: TimelineScenario[] = [
  {
    id: 'current-plan',
    name: 'Current Plan',
    color: '#2a78d6',
    extraMonthly: 1500,
    startDate: TODAY_ISO,
    homeValue: DEFAULT_HOME_VALUE,
    events: [
      { id: 'pregnant', emoji: '🤰', label: 'Get Pregnant', date: PREGNANT_DATE },
      { id: 'baby-2', emoji: '👶', label: 'Baby #2', date: dateToIso(addMonths(PREGNANT_DATE, 9)) },
      { id: 'list-house', emoji: '🏷️', label: 'List House', date: nextMonthDate(TODAY_ISO, 3) },
      { id: 'sell-1', emoji: '🏡', label: 'Sell House', date: nextMonthDate(TODAY_ISO, 5) },
      { id: 'purchase-next', emoji: '🔑', label: 'Purchase Next House', date: nextMonthDate(TODAY_ISO, 7) },
    ],
  },
  {
    id: 'sell-a-year-later',
    name: 'Sell a Year Later',
    color: '#eb6834',
    extraMonthly: 1500,
    startDate: TODAY_ISO,
    homeValue: DEFAULT_HOME_VALUE,
    events: [
      { id: 'pregnant-2', emoji: '🤰', label: 'Get Pregnant', date: PREGNANT_DATE },
      { id: 'baby-2-2', emoji: '👶', label: 'Baby #2', date: dateToIso(addMonths(PREGNANT_DATE, 9)) },
      { id: 'list-house-2', emoji: '🏷️', label: 'List House', date: nextMonthDate(TODAY_ISO, 3, 1) },
      { id: 'sell-1-2', emoji: '🏡', label: 'Sell House', date: nextMonthDate(TODAY_ISO, 5, 1) },
      { id: 'purchase-next-2', emoji: '🔑', label: 'Purchase Next House', date: nextMonthDate(TODAY_ISO, 7, 1) },
    ],
  },
];

const STORAGE_KEY = 'equity-timeline-scenarios';

function loadScenarios(): TimelineScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SCENARIOS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return DEFAULT_SCENARIOS;
  } catch {
    return DEFAULT_SCENARIOS;
  }
}

export default function EquityTimelinePage() {
  const [loan, setLoan] = useState<LoanInputs>(DEFAULT_LOAN);
  const [scenarios, setScenarios] = useState<TimelineScenario[]>(loadScenarios);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
    } catch {
      // localStorage unavailable — silently skip persistence
    }
  }, [scenarios]);

  const updateLoan = (u: Partial<LoanInputs>) => setLoan((prev) => ({ ...prev, ...u }));

  const payment = useMemo(() => pmt(loan.origBal, loan.rate, loan.termMo), [loan]);

  const updateScenario = (id: string, u: Partial<TimelineScenario>) =>
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, ...u } : s)));

  const removeScenario = (id: string) => setScenarios((prev) => prev.filter((s) => s.id !== id));

  const addScenario = () =>
    setScenarios((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: `Scenario ${prev.length + 1}`,
        color: nextScenarioColor(prev.length),
        extraMonthly: 0,
        startDate: TODAY_ISO,
        homeValue: DEFAULT_HOME_VALUE,
        events: [],
      },
    ]);

  const copyScenario = (id: string) =>
    setScenarios((prev) => {
      const index = prev.findIndex((s) => s.id === id);
      if (index === -1) return prev;
      const source = prev[index];
      const copy: TimelineScenario = {
        ...source,
        id: crypto.randomUUID(),
        name: `${source.name} (Copy)`,
        color: nextScenarioColor(prev.length),
        homeValue: { ...source.homeValue },
        events: source.events.map((e) => ({ ...e, id: crypto.randomUUID() })),
      };
      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)];
    });

  const resetToDefaults = () => {
    if (!window.confirm('Reset loan details and all scenarios back to their defaults? This cannot be undone.')) {
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // localStorage unavailable — nothing to clear
    }
    setLoan(DEFAULT_LOAN);
    setScenarios(DEFAULT_SCENARIOS);
  };

  return (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-[1380px] mx-auto px-6 py-5 pb-10">
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={resetToDefaults}
            className="text-xs font-semibold text-gray-400 hover:text-red-500 transition"
          >
            Reset to Defaults
          </button>
        </div>

        {/* Loan Details */}
        <div className="mb-4">
          <LoanInputsComponent loan={loan} onUpdate={updateLoan} />
        </div>

        {/* One section per scenario: its own settings, life events, and chart */}
        {scenarios.map((s) => (
          <ScenarioSection
            key={s.id}
            scenario={s}
            loan={loan}
            payment={payment}
            onUpdate={(u) => updateScenario(s.id, u)}
            onRemove={() => removeScenario(s.id)}
            onCopy={() => copyScenario(s.id)}
            canRemove={scenarios.length > 1}
          />
        ))}

        <button
          type="button"
          onClick={addScenario}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
        >
          + Add Scenario
        </button>
      </div>
    </div>
  );
}

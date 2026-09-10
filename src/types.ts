export interface LoanInputs {
  origBal: number;
  rate: number;
  termMo: number;
  curBal: number;
  moLeft: number;
}

export interface ScenarioInputs {
  lumpSum: number;
  monthsUntilRecast: number;
  extraMonthly: number;
}

export interface RecastResult {
  curPmt: number;
  curInt: number;
  curPri: number;
  recastBal: number;
  newPmt: number;
  newInt: number;
  newPri: number;
  moSave: number;
  breakeven: number | null;
  intNoRecast: number;
  intSaved: number;
  balDrop: number;
}

export interface TimingDataPoint {
  k: number;
  label: string;
  newPayment: number;
  currentPayment: number;
}

export interface AmortDataPoint {
  month: number;
  noRecast: number;
  withRecast: number;
}

export interface ScenarioRow {
  k: number;
  label: string;
  recastBal: number;
  newPmt: number;
  moSave: number;
  intSaved: number;
  breakeven: number | null;
  isSelected: boolean;
}

export interface LifeEvent {
  id: string;
  emoji: string;
  label: string;
  date: string; // ISO yyyy-mm-dd
}

export interface HomeValueInputs {
  currentValue: number;
  appreciationPct: number;
  realtorFeePct: number;
}

export interface TimelineScenario {
  id: string;
  name: string;
  color: string;
  extraMonthly: number;
  startDate: string; // ISO yyyy-mm-dd
  homeValue: HomeValueInputs;
  events: LifeEvent[];
}

export type TimelinePoint = Record<string, number | string>;

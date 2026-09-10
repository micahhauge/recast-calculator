/**
 * Date and projection helpers for the Equity Timeline page.
 * All dates are plain ISO strings (yyyy-mm-dd) to keep state serializable.
 */

export function addMonths(iso: string, months: number): Date {
  const d = new Date(iso + 'T00:00:00');
  d.setMonth(d.getMonth() + months);
  return d;
}

export function monthsBetween(fromIso: string, toIso: string): number {
  const from = new Date(fromIso + 'T00:00:00');
  const to = new Date(toIso + 'T00:00:00');
  return (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

/** The 1st of the next occurrence of `monthIndex` (0-11) on or after `fromIso`, optionally further out by `yearsAhead` additional years. */
export function nextMonthDate(fromIso: string, monthIndex: number, yearsAhead = 0): string {
  const d = new Date(fromIso + 'T00:00:00');
  let year = d.getFullYear();
  if (d.getMonth() >= monthIndex) year += 1;
  return `${year + yearsAhead}-${String(monthIndex + 1).padStart(2, '0')}-01`;
}

/** The next March 1st on or after `fromIso`, optionally further out by `yearsAhead` additional years. */
export function nextSpringDate(fromIso: string, yearsAhead = 0): string {
  return nextMonthDate(fromIso, 2, yearsAhead);
}

export function dateToIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Monthly loan balance, applying the fixed contractual payment plus a flat
 * extra-principal amount each month. Returns an array of length months+1
 * (index 0 = starting balance).
 */
export function buildBalanceSeries(
  startBal: number,
  payment: number,
  annualRatePct: number,
  months: number,
  extraMonthly: number,
): number[] {
  const r = annualRatePct / 100 / 12;
  const arr: number[] = [startBal];
  let bal = startBal;
  for (let i = 0; i < months; i++) {
    if (bal <= 0) {
      arr.push(0);
      continue;
    }
    const interest = bal * r;
    bal = Math.max(0, bal - (payment - interest) - extraMonthly);
    arr.push(bal);
  }
  return arr;
}

/** Projected home value `months` from now, compounding a flat annual appreciation rate monthly. */
export function projectHomeValue(currentValue: number, appreciationPctAnnual: number, months: number): number {
  if (!currentValue) return 0;
  const monthlyRate = appreciationPctAnnual / 100 / 12;
  return currentValue * Math.pow(1 + monthlyRate, months);
}

/** What's left to put toward the next home after paying off the loan balance and realtor fees on the sale. */
export function netProceeds(homeValue: number, realtorFeePct: number, balance: number): number {
  return homeValue * (1 - realtorFeePct / 100) - balance;
}

/** Fixed categorical color order — never cycle/reassign once a scenario has one. */
export const SCENARIO_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#e87ba4', '#eda100', '#4a3aa7'];

export function nextScenarioColor(existingCount: number): string {
  return SCENARIO_COLORS[existingCount % SCENARIO_COLORS.length];
}

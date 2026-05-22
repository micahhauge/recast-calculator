/**
 * Standard mortgage payment formula (PMT).
 * Returns monthly payment for the given balance, annual rate, and term.
 */
export function pmt(balance: number, annualRatePct: number, months: number): number {
  if (months <= 0 || balance <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return balance / months;
  return balance * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
}

/**
 * Project balance forward k months, applying the regular payment plus
 * optional extra principal each month.
 */
export function projectBalance(
  startBal: number,
  payment: number,
  annualRatePct: number,
  k: number,
  extraMonthly = 0,
): number {
  const r = annualRatePct / 100 / 12;
  let bal = startBal;
  for (let i = 0; i < k; i++) {
    if (bal <= 0) break;
    const interest = bal * r;
    const principalInPayment = payment - interest;
    bal -= (principalInPayment + extraMonthly);
    if (bal < 0) bal = 0;
  }
  return bal;
}

/**
 * Total remaining interest for a standard amortization schedule.
 */
export function totalRemainingInterest(
  startBal: number,
  payment: number,
  annualRatePct: number,
  months: number,
): number {
  const r = annualRatePct / 100 / 12;
  let bal = startBal;
  let totalInt = 0;
  for (let i = 0; i < months; i++) {
    if (bal <= 0) break;
    const interest = bal * r;
    totalInt += interest;
    bal -= (payment - interest);
    if (bal < 0) bal = 0;
  }
  return totalInt;
}

/**
 * Balance array for the "no recast" scenario.
 * Returns an array of length months+1 (index 0 = starting balance).
 */
export function buildNoRecastArray(
  startBal: number,
  payment: number,
  annualRatePct: number,
  months: number,
): number[] {
  const r = annualRatePct / 100 / 12;
  const arr = [startBal];
  let bal = startBal;
  for (let i = 0; i < months; i++) {
    if (bal <= 0) { arr.push(0); continue; }
    const interest = bal * r;
    bal = Math.max(0, bal - (payment - interest));
    arr.push(bal);
  }
  return arr;
}

/**
 * Balance array for the recast scenario:
 * - Phase 1 (months 0..k): normal payment + extraMonthly each month
 * - At index k: balance drops by lumpSum (arr[k] = post-lump-sum balance)
 * - Phase 2 (months k+1..end): new payment based on remaining balance and months
 */
export function buildRecastArray(
  startBal: number,
  payment: number,
  annualRatePct: number,
  months: number,
  k: number,
  extraMonthly: number,
  lumpSum: number,
): number[] {
  const r = annualRatePct / 100 / 12;
  const arr: number[] = [];
  let bal = startBal;

  // Phase 1: before recast
  for (let i = 0; i <= k && i <= months; i++) {
    arr.push(bal);
    if (i < k) {
      const interest = bal * r;
      bal = Math.max(0, bal - (payment - interest) - extraMonthly);
    }
  }

  // Apply lump sum at recast — update the last entry to post-lump-sum balance
  bal = Math.max(0, bal - lumpSum);
  if (arr.length > 0) arr[arr.length - 1] = bal;

  // Phase 2: after recast with new payment
  const moAfter = months - k;
  const newPmt = pmt(bal, annualRatePct, moAfter);
  for (let i = 0; i < moAfter; i++) {
    if (bal <= 0) { arr.push(0); continue; }
    const interest = bal * r;
    bal = Math.max(0, bal - (newPmt - interest));
    arr.push(bal);
  }

  return arr;
}

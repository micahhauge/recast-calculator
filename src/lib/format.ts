/** Currency, no cents: $352,000 */
export const c = (n: number) => '$' + Math.round(n).toLocaleString();

/** Currency with cents: $2,948.57 */
export const cc = (n: number) =>
  '$' +
  n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** Percentage: 63.4% */
export const pct = (n: number) => (n * 100).toFixed(1) + '%';

/**
 * Indicative exchange rates to PKR.
 * Update these periodically — they are used only for cross-currency
 * aggregate comparisons (median, range, level breakdown).
 * Individual submission rows are always stored and displayed in their
 * original submitted currency.
 */
export const RATES_TO_PKR: Record<string, number> = {
  PKR: 1,
  USD: 278,
  EUR: 308,
};

export function toPKR(amount: number, currency = "PKR"): number {
  return amount * (RATES_TO_PKR[currency] ?? 1);
}

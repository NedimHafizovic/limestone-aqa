/**
 * Money is handled in integer cents so sums and comparisons are exact.
 * Floats only appear when parsing page text and when applying a rate, and both are rounded immediately.
 */

/** Parses the first dollar amount in a label such as "$29.99" or "Item total: $39.98" into cents. */
export function parseCents(text: string): number {
  const match = /\$\s*(\d+(?:\.\d+)?)/.exec(text);
  if (!match?.[1]) {
    throw new Error(`No dollar amount found in "${text}"`);
  }
  return Math.round(Number(match[1]) * 100);
}

export function sumCents(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => total + amount, 0);
}

/** Applies a rate (e.g. 0.08 for 8%) to an amount in cents, rounded to the nearest cent. */
export function applyRate(amountCents: number, rate: number): number {
  return Math.round(amountCents * rate);
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

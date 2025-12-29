/**
 * Formats price from cents to dollars
 * Backend stores all prices as integers in cents (e.g., 35000 = $350.00)
 */
export function formatPrice(priceInCents: number): string {
  const dollars = priceInCents / 100;
  return dollars.toFixed(2);
}

/**
 * Formats price with currency symbol
 */
export function formatPriceWithCurrency(priceInCents: number): string {
  return `$${formatPrice(priceInCents)}`;
}

const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * The US$ PayPal will charge. Same rounding as the API: each unit price goes to whole cents before
 * multiplying, and delivery and dedication are converted on their own.
 */
export function paypalTotalUsd({ items, shipping = 0, dedication = 0, rate }) {
  const lines = items.reduce((sum, i) => sum + round2(round2(i.precio / rate) * i.cantidad), 0);
  return round2(lines + round2(shipping / rate) + round2(dedication / rate));
}

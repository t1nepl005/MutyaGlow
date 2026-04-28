/**
 * Formats an integer centavo value as a Philippine Peso string.
 * All prices in MutyaGlow are stored as integer centavos (per D-05).
 *
 * @param cents - Price in centavos (e.g., 19900 for ₱199.00)
 * @returns Formatted peso string (e.g., "₱199.00")
 */
export function formatPrice(cents: number): string {
  return `₱${(cents / 100).toFixed(2)}`;
}
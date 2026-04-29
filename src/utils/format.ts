/**
 * Convert integer centavos to Philippine peso display string.
 * Uses Intl.NumberFormat for correct thousands separators.
 * e.g. formatPrice(129500) → '₱1,295.00'
 */
export function formatPrice(centavos: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(centavos / 100);
}

/**
 * Convert peso display string back to integer centavos.
 * e.g. parsePrice('₱1,295.00') → 129500
 */
export function parsePrice(display: string): number {
  const numeric = parseFloat(display.replace(/[₱,\s]/g, ''));
  return Math.round(numeric * 100);
}

/** Truncate UUID to first 8 characters for list display. */
export function truncateId(id: string): string {
  return id.slice(0, 8) + '…';
}

/** Format ISO timestamp to Philippine locale date string. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

/** Format ISO timestamp to Philippine locale date + time string. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// Self-test (remove before prod if needed):
// formatPrice(129500) === '₱1,295.00'  ✓
// parsePrice('₱1,295.00') === 129500   ✓
// truncateId('abc123def456') === 'abc123de…'  ✓

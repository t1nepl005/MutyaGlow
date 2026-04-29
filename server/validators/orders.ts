import { z } from 'zod';

// IMPORTANT: Do NOT import from src/types/admin.ts at runtime.
// server/ and src/ are compiled separately. Duplicate the transition map here.
const VALID_STATUSES = [
  'awaiting_payment', 'pending', 'confirmed',
  'payment_failed', 'shipped', 'delivered', 'cancelled',
] as const;

// State machine — must match VALID_STATUS_TRANSITIONS in src/types/admin.ts exactly
const VALID_TRANSITIONS: Record<string, string[]> = {
  awaiting_payment: ['pending', 'cancelled'],
  pending:          ['confirmed', 'cancelled'],
  confirmed:        ['shipped', 'cancelled'],
  payment_failed:   ['pending', 'cancelled'],
  shipped:          ['delivered', 'cancelled'],
  delivered:        [],   // terminal
  cancelled:        [],   // terminal
};

export const updateOrderStatusSchema = z.object({
  status: z.enum(VALID_STATUSES),
});

/**
 * Validate an order status transition.
 * Throws a descriptive Error if the transition is not allowed.
 */
export function validateStatusTransition(
  currentStatus: string,
  newStatus: string,
): void {
  const allowed = VALID_TRANSITIONS[currentStatus];

  // Unknown current status (defensive guard)
  if (!allowed) {
    throw new Error(
      `Unknown current status '${currentStatus}'. Cannot transition.`,
    );
  }
  // Terminal state guard
  if (allowed.length === 0) {
    throw new Error(
      `Order is in terminal state '${currentStatus}'. No further transitions allowed.`,
    );
  }
  // Invalid target state
  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Cannot transition from '${currentStatus}' to '${newStatus}'. ` +
      `Allowed next statuses: ${allowed.join(', ')}.`,
    );
  }
}

// Validates and coerces query params for order listing
export const orderListQuerySchema = z.object({
  status: z.enum(VALID_STATUSES).optional(),
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
});

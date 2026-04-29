import { Router, Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import {
  updateOrderStatusSchema,
  validateStatusTransition,
  orderListQuerySchema,
} from '../validators/orders.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

// GET / — Paginated order list with optional status filter
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, page, limit } = orderListQuerySchema.parse(req.query);
    const from = (page - 1) * limit;
    const to = page * limit - 1;

    // Disambiguate payments FK: circular FKs between orders and payments
    // require explicit hint (payments.order_id → orders.id)
    let query = supabase
      .from('orders')
      .select('*, payments!payments_order_id_fkey(*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error, count } = await query;
    if (error) return next(error);

    // Resolve profiles separately (orders.user_id → auth.users, not profiles FK)
    const userIds = [...new Set((data || []).map((o: any) => o.user_id))];
    const profileMap: Record<string, { display_name: string; phone: string }> = {};
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, display_name, phone')
        .in('id', userIds);
      profiles?.forEach(p => { profileMap[p.id] = { display_name: p.display_name, phone: p.phone }; });
    }

    const dataWithProfiles = (data || []).map((o: any) => ({
      ...o,
      profiles: profileMap[o.user_id] || { display_name: 'Unknown Customer', phone: 'N/A' },
    }));

    res.json({
      data: dataWithProfiles,
      total: count ?? 0,
      page,
      limit,
      has_more: (count ?? 0) > page * limit,
    });
  } catch (err) { next(err); }
});

// GET /:id — Single order with full JOINs
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Disambiguate payments FK: use explicit hint for circular FK
    const { data: order, error } = await supabase
      .from('orders')
      .select('*, payments!payments_order_id_fkey(*)')
      .eq('id', req.params.id)
      .single();

    if (error || !order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Fetch delivery address (optional — order may be COD with no saved address)
    let address = null;
    if (order.delivery_address_id) {
      const { data: addr } = await supabase
        .from('addresses')
        .select('recipient_name, phone, street, barangay, city_municipality, province, postal_code')
        .eq('id', order.delivery_address_id)
        .single();
      address = addr;
    }

    // Fetch customer profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name, phone')
      .eq('id', order.user_id)
      .single();

    res.json({ data: { ...order, address, profile } });
  } catch (err) { next(err); }
});

// PATCH /:id/status — Update order status with transition enforcement
router.patch('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Validate input
    const { status: newStatus } = updateOrderStatusSchema.parse(req.body);

    // 2. Fetch current order status
    const { data: order, error: fetchErr } = await supabase
      .from('orders')
      .select('id, status, payment_method')
      .eq('id', req.params.id)
      .single();

    if (fetchErr || !order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // 3. Enforce state machine
    try {
      validateStatusTransition(order.status, newStatus);
    } catch (transitionErr: any) {
      return res.status(400).json({ error: transitionErr.message });
    }

    // 4. Update order status
    const { data: updated, error: updateErr } = await supabase
      .from('orders')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateErr || !updated) return next(updateErr);

    // 5. Business rule: COD order confirmed → also confirm the payment record
    if (newStatus === 'confirmed' && order.payment_method === 'cod') {
      await supabase
        .from('payments')
        .update({ status: 'confirmed', updated_at: new Date().toISOString() })
        .eq('order_id', req.params.id);
    }

    // 6. Business rule: Order cancelled → update payment to 'cancelled' if not paid
    if (newStatus === 'cancelled') {
      await supabase
        .from('payments')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('order_id', req.params.id)
        .neq('status', 'paid'); // Don't cancel already-completed e-wallet payments
    }

    res.json({ data: updated });
  } catch (err) { next(err); }
});

export default router;

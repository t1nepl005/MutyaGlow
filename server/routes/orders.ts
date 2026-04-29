import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, status, payment_method, total_amount, delivery_fee, subtotal,
        created_at, delivery_address_id
      `)
      .eq('user_id', req.user!.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (orderError || !order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    if (order.user_id !== req.user!.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const { data: items } = await supabase
      .from('order_items')
      .select('product_id, product_name, price, quantity, image')
      .eq('order_id', order.id);

    const { data: address } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', order.delivery_address_id)
      .single();

    const { data: payment } = await supabase
      .from('payments')
      .select('id, method, status, paid_at, created_at')
      .eq('order_id', order.id)
      .single();

    res.json({
      data: {
        order,
        items: items || [],
        address: address || null,
        payment: payment || null,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

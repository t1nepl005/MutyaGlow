import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.post('/xendit', async (req: Request, res: Response) => {
  try {
    if (req.headers['content-type'] !== 'application/json') {
      res.status(415).json({ error: 'Unsupported Media Type' });
      return;
    }

    // 1. Verify callback token
    const callbackToken = req.headers['x-callback-token'] as string;
    if (!callbackToken || !config.xenditWebhookToken || callbackToken !== config.xenditWebhookToken) {
      res.status(401).json({ error: 'Invalid callback token' });
      return;
    }

    // 2. Extract payment data
    const { event, data } = req.body;
    
    // Only process payment capture events
    const HANDLED_EVENTS = ['payment.captured', 'ewallet.capture'];
    if (!HANDLED_EVENTS.includes(event)) {
      // Acknowledge but don't process
      res.status(200).json({ received: true, skipped: true });
      return;
    }

    if (!data?.reference_id) {
      res.status(400).json({ error: 'Missing reference_id' });
      return;
    }

    const orderId = data.reference_id;
    const paymentStatus = data.status; // 'SUCCEEDED' or 'FAILED'
    const paymentRequestId = data.payment_request_id;

    // 3. Idempotency check — fetch current order status
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('id, status')
      .eq('id', orderId)
      .single();

    if (fetchError || !order) {
      // Stale webhook for unknown order — acknowledge and skip
      res.status(200).json({ received: true });
      return;
    }

    // Already processed — skip (idempotency)
    if (['confirmed', 'shipped', 'delivered'].includes(order.status)) {
      res.status(200).json({ received: true });
      return;
    }

    // 4. Update based on payment status
    if (paymentStatus === 'SUCCEEDED') {
      await supabase.from('orders').update({ status: 'confirmed' }).eq('id', orderId);
      await supabase.from('payments').update({
        status: 'paid',
        paid_at: new Date().toISOString(),
        xendit_invoice_id: paymentRequestId,
      }).eq('order_id', orderId);
    } else if (paymentStatus === 'FAILED') {
      await supabase.from('orders').update({ status: 'payment_failed' }).eq('id', orderId);
      await supabase.from('payments').update({ status: 'failed' }).eq('order_id', orderId);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(200).json({ received: true });
  }
});

export default router;

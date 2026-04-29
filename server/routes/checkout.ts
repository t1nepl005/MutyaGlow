import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';
import { createEwalletPaymentRequest, EWalletChannelCode } from '../services/xenditService.js';
const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

// Public route
router.get('/delivery-services', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('delivery_services')
      .select('*')
      .eq('available', true)
      .order('pricing', { ascending: true });

    if (error) throw error;
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Protected routes below
router.use(authMiddleware);

router.get('/addresses', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', req.user!.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/addresses', async (req: Request, res: Response) => {
  try {
    const { label, recipient_name, phone, street, barangay, city_municipality, province, postal_code } = req.body;
    
    // Check if this is their first address
    const { count, error: countError } = await supabase
      .from('addresses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.user!.id);
      
    if (countError) throw countError;
    
    const is_default = count === 0;

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: req.user!.id,
        label: label || 'Home',
        recipient_name,
        phone,
        street,
        barangay,
        city_municipality,
        province,
        postal_code,
        is_default
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/orders/cod', async (req: Request, res: Response) => {
  try {
    const { addressId, deliveryFee, items } = req.body;

    // Verify address belongs to user
    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('id')
      .eq('id', addressId)
      .eq('user_id', req.user!.id)
      .single();

    if (addressError || !address) {
      res.status(400).json({ error: 'Invalid address' });
      return;
    }

    // Call place_order_cod
    const { data: orderId, error: rpcError } = await supabase.rpc('place_order_cod', {
      p_user_id: req.user!.id,
      p_address_id: addressId,
      p_delivery_fee: deliveryFee,
      p_items: items // expects [{ product_id, quantity }]
    });

    if (rpcError) throw rpcError;
    
    res.status(201).json({ data: { orderId } });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

const VALID_CHANNEL_CODES: EWalletChannelCode[] = ['GCASH', 'MAYA', 'GRABPAY', 'SHOPEEPAY'];

router.post('/orders/ewallet', async (req: Request, res: Response) => {
  let orderId: string | null = null;
  try {
    const { addressId, deliveryFee, items, channelCode } = req.body;

    if (!VALID_CHANNEL_CODES.includes(channelCode)) {
      res.status(400).json({ error: 'Invalid channel code' });
      return;
    }

    // Verify address belongs to user
    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('id')
      .eq('id', addressId)
      .eq('user_id', req.user!.id)
      .single();

    if (addressError || !address) {
      res.status(400).json({ error: 'Invalid address' });
      return;
    }

    // Call place_order_ewallet
    const { data: newOrderId, error: rpcError } = await supabase.rpc('place_order_ewallet', {
      p_user_id: req.user!.id,
      p_address_id: addressId,
      p_delivery_fee: deliveryFee,
      p_items: items, // expects [{ product_id, quantity }]
      p_channel_code: channelCode
    });

    if (rpcError) throw rpcError;
    orderId = newOrderId;

    // Fetch the created order's total_amount
    const { data: order, error: orderFetchError } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('id', orderId)
      .single();

    if (orderFetchError || !order) {
      throw orderFetchError || new Error('Failed to fetch created order');
    }

    const baseUrl = config.nodeEnv === 'development' 
      ? 'http://localhost:8100' 
      : req.get('origin') || `https://${req.get('host')}`;

    const { paymentRequestId, checkoutUrl } = await createEwalletPaymentRequest(
      orderId, 
      order.total_amount, 
      channelCode, 
      baseUrl
    );

    // Update payments.xendit_external_id with paymentRequestId
    const { error: paymentUpdateError } = await supabase
      .from('payments')
      .update({ xendit_external_id: paymentRequestId })
      .eq('order_id', orderId);

    if (paymentUpdateError) {
      console.error('Failed to update payment with xendit_external_id', paymentUpdateError);
    }

    res.status(201).json({ data: { orderId, checkoutUrl } });
  } catch (error: any) {
    if (orderId) {
      await supabase.from('orders').update({ status: 'payment_failed' }).eq('id', orderId);
      await supabase.from('payments').update({ status: 'failed' }).eq('order_id', orderId);
      // Stock will be restored by the cron job
    }
    res.status(400).json({ error: error.message });
  }
});

router.get('/orders/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Fetch order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .eq('user_id', req.user!.id)
      .single();

    if (orderError || !order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const { data: payment } = await supabase
      .from('payments')
      .select('*')
      .eq('order_id', order.id)
      .single();

    res.json({ data: { order, items: order.items, payment: payment || null } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

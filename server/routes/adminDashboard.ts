import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';
import { adminAuthMiddleware } from '../middleware/adminAuth.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.use(authMiddleware);
router.use(adminAuthMiddleware);

router.get('/stats', async (req: Request, res: Response) => {
  try {
    // Total Products
    const { count: productCount, error: pErr } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    if (pErr) throw pErr;

    // Out of stock
    const { count: outOfStockCount, error: oErr } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('stock', 0);

    if (oErr) throw oErr;

    // Total Orders
    const { count: orderCount, error: orErr } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });

    if (orErr) throw orErr;

    // Pending Orders
    const { count: pendingCount, error: peErr } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    if (peErr) throw peErr;

    // Total Revenue (delivered orders)
    const { data: revData, error: revErr } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('status', 'delivered');

    if (revErr) throw revErr;

    const totalRevenue = revData.reduce((sum, order) => sum + order.total_amount, 0);

    // Recent Orders (last 5) — fetch orders then resolve profiles separately
    // (orders.user_id → auth.users, no direct FK to profiles)
    const { data: recentOrders, error: recErr } = await supabase
      .from('orders')
      .select('id, created_at, status, total_amount, user_id')
      .order('created_at', { ascending: false })
      .limit(5);

    if (recErr) throw recErr;

    const userIds = [...new Set(recentOrders?.map(o => o.user_id) || [])];
    const profileMap: Record<string, string> = {};
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('id', userIds);
      profiles?.forEach(p => { profileMap[p.id] = p.display_name; });
    }

    const ordersWithProfiles = (recentOrders || []).map(o => ({
      id: o.id,
      created_at: o.created_at,
      status: o.status,
      total_amount: o.total_amount,
      profiles: { display_name: profileMap[o.user_id] || 'Unknown User' },
    }));

    res.json({
      data: {
        totalProducts: productCount || 0,
        outOfStock: outOfStockCount || 0,
        totalOrders: orderCount || 0,
        pendingOrders: pendingCount || 0,
        totalRevenue,
        recentOrders: ordersWithProfiles,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

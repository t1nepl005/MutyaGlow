import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.use(authMiddleware);

router.get('/', async (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const { data, error } = await supabase
      .from('favorites')
      .select('product_id')
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ data: data.map((d: any) => d.product_id) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const { productId } = req.body;
    if (!productId) {
      res.status(400).json({ error: 'productId is required' });
      return;
    }
    const { data, error } = await supabase
      .from('favorites')
      .insert({ user_id: req.user.id, product_id: productId })
      .select();
    if (error) throw error;
    res.json({ data: { productId } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:productId', async (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const { productId } = req.params;
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', req.user.id)
      .eq('product_id', productId);
    if (error) throw error;
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/products', async (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  try {
    const { data, error } = await supabase
      .from('favorites')
      .select('product_id, products!inner(*)')
      .eq('user_id', req.user.id)
      .eq('products.available', true);
    if (error) throw error;
    res.json({ data: data.map((d: any) => d.products) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

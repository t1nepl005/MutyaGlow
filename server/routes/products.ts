import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.get('/', async (req, res) => {
  try {
    const { category, search, tag } = req.query;
    let query = supabase.from('products').select('*').eq('available', true);

    if (category) {
      query = query.eq('category_slug', category as string);
    }
    if (search) {
      query = query.ilike('name', `%${search}%`);
    }
    if (tag) {
      query = query.contains('tags', [tag as string]);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('products')
      .select('stock')
      .eq('id', id)
      .single();

    if (error || !data) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

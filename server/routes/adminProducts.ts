import { Router, Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { createProductSchema, updateProductSchema } from '../validators/products.js';
import { uploadBase64Image } from '../services/cloudinaryService.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

// GET / — List all products (including unavailable), with optional filters
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, category, available } = req.query;

    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (search && typeof search === 'string') {
      query = query.ilike('name', `%${search}%`);
    }
    if (category && typeof category === 'string') {
      query = query.eq('category_slug', category);
    }
    if (available === 'true') {
      query = query.eq('available', true);
    } else if (available === 'false') {
      query = query.eq('available', false);
    }
    // If available is undefined → no filter → admin sees ALL products

    const { data, error } = await query;
    if (error) return next(error);
    res.json({ data });
  } catch (err) { next(err); }
});

// GET /:id — Single product
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Product not found' });
    res.json({ data });
  } catch (err) { next(err); }
});

// POST / — Create product
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createProductSchema.parse(req.body);

    // Verify category_slug exists in categories table
    const { data: cat, error: catErr } = await supabase
      .from('categories')
      .select('slug')
      .eq('slug', body.category_slug)
      .single();

    if (catErr || !cat) {
      return res.status(400).json({
        error: `category_slug '${body.category_slug}' does not exist in categories table`,
      });
    }

    const { data, error } = await supabase
      .from('products')
      .insert(body)
      .select()
      .single();

    if (error) return next(error);
    res.status(201).json({ data });
  } catch (err) { next(err); } // ZodError → global handler → 400
});

// PUT /:id — Full update
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = updateProductSchema.parse(req.body);

    // If category_slug is changing, verify it exists
    if (body.category_slug) {
      const { data: cat, error: catErr } = await supabase
        .from('categories')
        .select('slug')
        .eq('slug', body.category_slug)
        .single();

      if (catErr || !cat) {
        return res.status(400).json({
          error: `category_slug '${body.category_slug}' does not exist in categories table`,
        });
      }
    }

    const { data, error } = await supabase
      .from('products')
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !data) return res.status(404).json({ error: 'Product not found' });
    res.json({ data });
  } catch (err) { next(err); }
});

// DELETE /:id — Soft delete (sets available = false)
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .update({ available: false, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !data) return res.status(404).json({ error: 'Product not found' });
    res.json({ data });
  } catch (err) { next(err); }
});

// POST /upload — Upload image to Cloudinary
router.post('/upload', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { base64 } = req.body;
    if (!base64 || typeof base64 !== 'string' || base64.trim() === '') {
      return res.status(400).json({ error: 'base64 image data is required' });
    }
    const result = await uploadBase64Image(base64, 'mutyaglow/products');
    res.json({ url: result.url, publicId: result.publicId });
  } catch (err: any) {
    // Cloudinary errors (misconfigured, too large, etc.) → 400 not 500
    if (err.message?.includes('Cloudinary') || err.message?.includes('too large')) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// POST /seed — Seed products with idempotency guard
router.post('/seed', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Idempotency check
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .limit(1);

    if (existing && existing.length > 0) {
      return res.status(409).json({
        error: 'Products already seeded. Delete existing products first.',
      });
    }

    // Import seed data from a TypeScript array
    const { seedProducts } = await import('../data/seedProducts.js');

    const { data, error } = await supabase
      .from('products')
      .insert(seedProducts)
      .select('id');

    if (error) return next(error);
    res.status(201).json({ message: 'Products seeded successfully', count: data.length });
  } catch (err) { next(err); }
});

export default router;

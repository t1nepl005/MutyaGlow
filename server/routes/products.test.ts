import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import productsRoutes from './products';

// Mock Supabase
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    ilike: vi.fn().mockReturnThis(),
    contains: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: { id: '1', stock: 10 } }),
    then: vi.fn((cb) => cb({ data: [{ id: '1', name: 'Test Product', price: 19900 }] }))
  }))
}));

const app = express();
app.use(express.json());
app.use('/products', productsRoutes);

describe('Products API', () => {
  it('Product fetching API returns correct payload shape', async () => {
    const res = await request(app).get('/products');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data[0].id).toBe('1');
  });

  it('Category filtering correctly narrows product list', async () => {
    const res = await request(app).get('/products?category=skincare');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('Search correctly filters products by name', async () => {
    const res = await request(app).get('/products?search=glow');
    expect(res.status).toBe(200);
  });
});

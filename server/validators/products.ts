import { z } from 'zod';

export const VALID_CATEGORY_SLUGS = [
  'skincare', 'makeup', 'haircare', 'bodycare',
  'fragrances', 'nailcare', 'tools-accessories',
] as const;

export const VALID_PRODUCT_TAGS = ['New', 'Best Seller', 'Sale'] as const;

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200, 'Name too long'),
  price: z
    .number()
    .int('Price must be an integer (centavos)')
    .positive('Price must be positive'),
  description: z.string().max(2000, 'Description too long').default(''),
  image: z.string().url('Must be a valid URL').or(z.literal('')).default(''),
  category: z.string().min(1, 'Category name is required'),
  category_slug: z.enum(VALID_CATEGORY_SLUGS),
  available: z.boolean().default(true),
  rating: z.number().min(0).max(5).default(0),
  stock: z
    .number()
    .int('Stock must be an integer')
    .min(0, 'Stock cannot be negative')
    .default(0),
  tags: z.array(z.enum(VALID_PRODUCT_TAGS)).default([]),
});

// All fields optional for PATCH/PUT — but if price is provided, still validates it's a positive integer
export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

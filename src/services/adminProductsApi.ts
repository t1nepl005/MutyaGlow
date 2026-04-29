import adminApi from './adminApi';
import type { AdminProduct } from '../types/admin';

const BASE = '/products';

export interface ProductListParams {
  search?: string;
  category?: string;
  available?: 'true' | 'false';
}

export async function getAdminProducts(params?: ProductListParams): Promise<AdminProduct[]> {
  const res = await adminApi.get<{ data: AdminProduct[] }>(BASE, { params });
  return res.data.data;
}

export async function getAdminProduct(id: string): Promise<AdminProduct> {
  const res = await adminApi.get<{ data: AdminProduct }>(`${BASE}/${id}`);
  return res.data.data;
}

export interface CreateProductData {
  name: string;
  price: number;        // integer centavos
  description?: string;
  image?: string;
  category: string;
  category_slug: string;
  available?: boolean;
  stock?: number;
  rating?: number;
  tags?: string[];
}

export async function createProduct(product: CreateProductData): Promise<AdminProduct> {
  const res = await adminApi.post<{ data: AdminProduct }>(BASE, product);
  return res.data.data;
}

export async function updateProduct(
  id: string,
  product: Partial<CreateProductData>,
): Promise<AdminProduct> {
  const res = await adminApi.put<{ data: AdminProduct }>(`${BASE}/${id}`, product);
  return res.data.data;
}

export async function softDeleteProduct(id: string): Promise<AdminProduct> {
  const res = await adminApi.delete<{ data: AdminProduct }>(`${BASE}/${id}`);
  return res.data.data;
}

export async function uploadProductImage(
  base64: string,
): Promise<{ url: string; publicId: string }> {
  const res = await adminApi.post<{ url: string; publicId: string }>(`${BASE}/upload`, { base64 });
  return res.data;
}

export async function seedProducts(): Promise<{ message: string; count: number }> {
  const res = await adminApi.post<{ message: string; count: number }>(`${BASE}/seed`);
  return res.data;
}

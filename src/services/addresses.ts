import { api } from './api';
import type { Address } from '../models';

export async function fetchAddresses(): Promise<Address[]> {
  const { data } = await api.get('/addresses');
  return data.data;
}

export async function createAddress(addressData: Omit<Address, 'id' | 'user_id' | 'created_at'>): Promise<Address> {
  const { data } = await api.post('/addresses', addressData);
  return data.data;
}

export async function updateAddress(id: string, updates: Partial<Address>): Promise<Address> {
  const { data } = await api.put(`/addresses/${id}`, updates);
  return data.data;
}

export async function deleteAddress(id: string): Promise<void> {
  await api.delete(`/addresses/${id}`);
}

export async function setDefaultAddress(id: string): Promise<Address> {
  const { data } = await api.put(`/addresses/${id}`, { is_default: true });
  return data.data;
}

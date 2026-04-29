import { api } from './api';
import type { Address, DeliveryService, Order, Payment } from '../models';

export async function fetchAddresses(): Promise<Address[]> {
  const { data } = await api.get('/checkout/addresses');
  return data.data;
}

export async function createAddress(addressData: Partial<Address>): Promise<Address> {
  const { data } = await api.post('/checkout/addresses', addressData);
  return data.data;
}

export async function fetchDeliveryServices(): Promise<DeliveryService[]> {
  const { data } = await api.get('/checkout/delivery-services');
  return data.data;
}

export interface PlaceOrderPayload {
  addressId: string;
  deliveryFee: number;
  items: { product_id: string; quantity: number }[];
}

export async function placeOrderCod(payload: PlaceOrderPayload): Promise<{ orderId: string }> {
  const { data } = await api.post('/checkout/orders/cod', payload);
  return data.data;
}

export type EWalletChannelCode = 'GCASH' | 'MAYA' | 'GRABPAY' | 'SHOPEEPAY';

export interface PlaceEwalletOrderPayload {
  addressId: string;
  deliveryFee: number;
  items: { product_id: string; quantity: number }[];
  channelCode: EWalletChannelCode;
}

export interface EwalletOrderResult {
  orderId: string;
  checkoutUrl: string;
}

export async function placeOrderEwallet(payload: PlaceEwalletOrderPayload): Promise<EwalletOrderResult> {
  const { data } = await api.post('/checkout/orders/ewallet', payload);
  return data.data;
}

export async function fetchOrder(orderId: string): Promise<{ order: Order; items: any[]; payment: Payment | null }> {
  const { data } = await api.get(`/checkout/orders/${orderId}`);
  return data.data;
}

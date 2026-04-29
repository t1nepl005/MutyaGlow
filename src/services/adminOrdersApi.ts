import adminApi from './adminApi';
import type { AdminOrder, AdminOrderDetail, OrderStatus } from '../types/admin';

const BASE = '/orders';

export interface OrderListParams {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface OrderListResponse {
  data: AdminOrder[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export async function getAdminOrders(
  params?: OrderListParams,
): Promise<OrderListResponse> {
  const res = await adminApi.get<OrderListResponse>(BASE, { params });
  return res.data;
}

export async function getAdminOrder(id: string): Promise<AdminOrderDetail> {
  const res = await adminApi.get<{ data: AdminOrderDetail }>(`${BASE}/${id}`);
  return res.data.data;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<AdminOrder> {
  const res = await adminApi.patch<{ data: AdminOrder }>(
    `${BASE}/${id}/status`,
    { status },
  );
  return res.data.data;
}

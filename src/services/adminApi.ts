/**
 * Admin API wrapper.
 * Reuses the same axios instance from api.ts (which already attaches the
 * Authorization: Bearer <token> header via interceptor).
 * All admin routes on the server are under /api/admin/*, so we prefix here.
 */
import { api } from './api';
import type { AxiosRequestConfig } from 'axios';

const ADMIN_PREFIX = '/admin';

const adminApi = {
  get: <T>(path: string, config?: AxiosRequestConfig) =>
    api.get<T>(`${ADMIN_PREFIX}${path}`, config),

  post: <T>(path: string, data?: unknown, config?: AxiosRequestConfig) =>
    api.post<T>(`${ADMIN_PREFIX}${path}`, data, config),

  put: <T>(path: string, data?: unknown) =>
    api.put<T>(`${ADMIN_PREFIX}${path}`, data),

  patch: <T>(path: string, data?: unknown) =>
    api.patch<T>(`${ADMIN_PREFIX}${path}`, data),

  delete: <T>(path: string) =>
    api.delete<T>(`${ADMIN_PREFIX}${path}`),
};

export default adminApi;

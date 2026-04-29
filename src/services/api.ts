import axios from 'axios';
import { supabase } from './supabase';

export const api = axios.create({
  // Use Vite proxy path — avoids CORS and works even if server port changes.
  // In development: /api/* → proxied to http://localhost:3000/*
  // In production: set VITE_API_URL to your backend URL
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});
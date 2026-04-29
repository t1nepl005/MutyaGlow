import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY ?? '',
  nodeEnv: process.env.NODE_ENV ?? 'development',
  xenditSecretKey: process.env.XENDIT_SECRET_KEY ?? '',
  xenditWebhookToken: process.env.XENDIT_WEBHOOK_TOKEN ?? '',
};
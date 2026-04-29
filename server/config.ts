import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY ?? '',
  nodeEnv: process.env.NODE_ENV ?? 'development',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:8100',
  serverUrl: process.env.SERVER_URL ?? 'http://localhost:3000',
  xenditSecretKey: process.env.XENDIT_SECRET_KEY ?? '',
  xenditWebhookToken: process.env.XENDIT_WEBHOOK_TOKEN ?? '',
  cloudinaryUrl: process.env.CLOUDINARY_URL || '',
  cloudinaryUploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || '',
};
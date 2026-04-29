import express from 'express';
import cors from 'cors';
import { ZodError } from 'zod';
import { config } from './config.js';
import profileRoutes from './routes/profile.js';
import productsRoutes from './routes/products.js';
import favoritesRoutes from './routes/favorites.js';
import checkoutRoutes from './routes/checkout.js';
import webhookRoutes from './routes/webhook.js';
import wishlistRoutes from './routes/wishlists.js';
import addressRoutes from './routes/addresses.js';
import orderRoutes from './routes/orders.js';
import adminDashboardRoutes from './routes/adminDashboard.js';
import adminProductsRouter from './routes/adminProducts.js';
import adminOrdersRouter from './routes/adminOrders.js';
import { adminAuthMiddleware } from './middleware/adminAuth.js';
import { authMiddleware } from './middleware/auth.js';

const app = express();

if (!config.xenditSecretKey || config.xenditSecretKey.includes('YOUR_KEY')) {
  console.warn('⚠️  XENDIT_SECRET_KEY is not configured — e-wallet payments will fail');
}
if (!config.xenditWebhookToken || config.xenditWebhookToken.includes('YOUR_WEBHOOK')) {
  console.error('❌  XENDIT_WEBHOOK_TOKEN is empty — webhook will accept ALL requests!');
}

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-callback-token']
}));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/webhooks', express.json({ limit: '50kb' }), webhookRoutes);
app.use('/profile', profileRoutes);
app.use('/products', productsRoutes);
app.use('/favorites', favoritesRoutes);
app.use('/checkout', checkoutRoutes);
app.use('/wishlists', wishlistRoutes);
app.use('/addresses', addressRoutes);
app.use('/orders', orderRoutes);
app.use('/admin/dashboard', adminDashboardRoutes);
app.use('/admin/products', authMiddleware, adminAuthMiddleware, adminProductsRouter);
app.use('/admin/orders', authMiddleware, adminAuthMiddleware, adminOrdersRouter);

// Global error handler — MUST be registered after all routes
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof ZodError) {
    const messages = err.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`);
    res.status(400).json({ error: 'Validation failed', details: messages });
    return;
  }
  console.error('[Server Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`[MutyaGlow] Server running on port ${config.port} (${config.nodeEnv})`);
});
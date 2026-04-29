import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import profileRoutes from './routes/profile.js';
import productsRoutes from './routes/products.js';
import favoritesRoutes from './routes/favorites.js';
import checkoutRoutes from './routes/checkout.js';
import webhookRoutes from './routes/webhook.js';
import wishlistRoutes from './routes/wishlists.js';
import addressRoutes from './routes/addresses.js';
import orderRoutes from './routes/orders.js';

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

app.listen(config.port, () => {
  console.log(`[MutyaGlow] Server running on port ${config.port} (${config.nodeEnv})`);
});
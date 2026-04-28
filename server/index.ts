import express from 'express';
import cors from 'cors';
import { config } from './config.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Placeholder for route imports
// import profileRoutes from './routes/profile.js';
// app.use('/profile', profileRoutes);

app.listen(config.port, () => {
  console.log(`[MutyaGlow] Server running on port ${config.port} (${config.nodeEnv})`);
});
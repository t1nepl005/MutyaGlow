import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.use(authMiddleware);

// GET /profile — fetch current user's profile
router.get('/', async (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, phone, avatar_url, is_admin')
    .eq('id', req.user.id)
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  // Merge email from auth user since profiles table doesn't store it
  res.json({
    data: {
      ...data,
      email: req.user.email ?? '',
    },
  });
});

// PATCH /profile — update display_name and/or phone
router.patch('/', async (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  const { display_name, phone } = req.body as {
    display_name?: string;
    phone?: string;
  };

  const updates: Record<string, string> = {};
  if (display_name !== undefined) updates.display_name = display_name;
  if (phone !== undefined) updates.phone = phone;
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', req.user.id)
    .select('id, display_name, phone, avatar_url, is_admin')
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({
    data: {
      ...data,
      email: req.user.email ?? '',
    },
  });
});

export default router;
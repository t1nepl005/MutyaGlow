import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';
import multer from 'multer';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);
const supabaseAdmin = createClient(config.supabaseUrl, config.supabaseServiceKey);

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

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

router.put('/avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No file provided' });
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      res.status(400).json({ error: 'Invalid file type. Allowed: JPEG, PNG, WebP' });
      return;
    }

    const ext = file.mimetype.split('/')[1];
    const filePath = `${req.user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from('avatars')
      .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: true });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabaseAdmin.storage.from('avatars').getPublicUrl(filePath);
    const publicUrl = publicUrlData.publicUrl;

    const { data: profile, error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', req.user.id)
      .select()
      .single();

    if (updateError) throw updateError;
    res.json({ data: { avatar_url: profile.avatar_url } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
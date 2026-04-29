import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';

// Use service role key — bypasses RLS to read profiles table
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

export async function adminAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  // Guard: authMiddleware must run first
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', req.user.id)
      .single();

    if (error) {
      res.status(500).json({ error: 'Failed to verify admin status' });
      return;
    }

    if (!data?.is_admin) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    next();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

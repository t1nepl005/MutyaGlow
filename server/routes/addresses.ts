import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', req.user!.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { label, recipient_name, phone, street, barangay, city_municipality, province, postal_code, is_default } = req.body;
    
    // Validate inputs
    if (!label || !recipient_name || !phone || !street || !barangay || !city_municipality || !province || !postal_code) {
      res.status(400).json({ error: 'All fields are required.' });
      return;
    }
    if (!/^\d{4}$/.test(postal_code)) {
      res.status(400).json({ error: 'Invalid postal code. Must be 4 digits.' });
      return;
    }
    if (!/^0[0-9]{10}$/.test(phone) && !/^(\+63|0)[0-9]{10}$/.test(phone)) {
      res.status(400).json({ error: 'Invalid Philippine phone number.' });
      return;
    }

    const { count, error: countError } = await supabase
      .from('addresses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.user!.id);
      
    if (countError) throw countError;
    
    let makeDefault = count === 0 || is_default;

    if (makeDefault && count !== 0) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', req.user!.id);
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: req.user!.id,
        label: label || 'Home',
        recipient_name,
        phone,
        street,
        barangay,
        city_municipality,
        province,
        postal_code,
        is_default: makeDefault
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { label, recipient_name, phone, street, barangay, city_municipality, province, postal_code, is_default } = req.body;

    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('id, user_id')
      .eq('id', id)
      .single();

    if (addressError || !address) {
      res.status(404).json({ error: 'Address not found.' });
      return;
    }
    if (address.user_id !== req.user!.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    if (is_default) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', req.user!.id);
    }

    const updates: any = {};
    if (label !== undefined) updates.label = label;
    if (recipient_name !== undefined) updates.recipient_name = recipient_name;
    if (phone !== undefined) updates.phone = phone;
    if (street !== undefined) updates.street = street;
    if (barangay !== undefined) updates.barangay = barangay;
    if (city_municipality !== undefined) updates.city_municipality = city_municipality;
    if (province !== undefined) updates.province = province;
    if (postal_code !== undefined) updates.postal_code = postal_code;
    if (is_default !== undefined) updates.is_default = is_default;

    const { data, error } = await supabase
      .from('addresses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('id, user_id, is_default')
      .eq('id', id)
      .single();

    if (addressError || !address) {
      res.status(404).json({ error: 'Address not found.' });
      return;
    }
    if (address.user_id !== req.user!.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const { error: deleteError } = await supabase
      .from('addresses')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    if (address.is_default) {
      const { data: remainingAddresses } = await supabase
        .from('addresses')
        .select('id')
        .eq('user_id', req.user!.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (remainingAddresses && remainingAddresses.length > 0) {
        await supabase
          .from('addresses')
          .update({ is_default: true })
          .eq('id', remainingAddresses[0].id);
      }
    }

    res.json({ data: { deleted: true } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

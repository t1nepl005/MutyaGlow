import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from server directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedAdmin() {
  const email = 'tinepl005@gmail.com';
  const password = 'Password123';
  
  console.log(`Checking if user ${email} exists...`);
  
  // Try to create the user
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  let userId;

  if (authError) {
    if (authError.message.includes('already exists')) {
      console.log('User already exists in auth.users. Fetching ID...');
      // Fetch user ID
      const { data: users, error: listError } = await supabase.auth.admin.listUsers();
      if (listError) {
        console.error('Failed to list users:', listError);
        process.exit(1);
      }
      const existingUser = users.users.find(u => u.email === email);
      if (!existingUser) {
        console.error('User exists but could not be found in list.');
        process.exit(1);
      }
      userId = existingUser.id;
      
      // Update password just in case
      await supabase.auth.admin.updateUserById(userId, { password });
      console.log('Password updated for existing user.');
    } else {
      console.error('Error creating user:', authError.message);
      process.exit(1);
    }
  } else {
    userId = authData.user.id;
    console.log('User created successfully in auth.users.');
  }

  // Ensure the profile exists and is marked as admin
  console.log('Setting is_admin=true in profiles table...');
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ is_admin: true, display_name: 'Admin Tine' })
    .eq('id', userId);

  if (profileError) {
    console.error('Error updating profile:', profileError.message);
    process.exit(1);
  }

  console.log('✅ Admin user seeded successfully!');
  console.log('Email:', email);
  console.log('Password:', password);
}

seedAdmin();

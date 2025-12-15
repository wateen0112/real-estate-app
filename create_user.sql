-- Enable pgcrypto extension for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- INSERT NEW USER
-- Replace 'admin@example.com' and 'password123' with your desired credentials
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@example.com',
  crypt('password123', gen_salt('bf')),
  now(), -- Auto-confirm the email
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(),
  now(),
  '',
  ''
);

-- NOTE: If you are using Supabase Auth with an identity provider structure,
-- you might also need an entry in auth.identities, but for simple email/password
-- this usually suffices in many Supabase versions.
-- If login fails, try creating the user via the Dashboard UI instead.

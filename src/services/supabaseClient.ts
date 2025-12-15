import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // We won't throw error to avoid crashing app immediately, but requests will fail.
  console.error("Supabase keys are missing. Please update .env file.")
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')

import { createClient } from '@supabase/supabase-js'
import { CONFIG } from '../config'

// Browser client uses the public anon key only. Row Level Security means it can read
// nothing unless the signed-in user is listed in admin_users (see supabase/schema.sql).
export const supabase =
  CONFIG.supabaseUrl && CONFIG.supabaseAnonKey ? createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey) : null

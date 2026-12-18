import { createClient } from '@supabase/supabase-js'

// Capture recovery parameters before Supabase consumes them during initialization.
const callbackHash = new URLSearchParams(window.location.hash.slice(1))
const callbackQuery = new URLSearchParams(window.location.search)
export const recoveryCallback = {
  recovery: callbackHash.get('type') === 'recovery',
  present: callbackHash.get('type') === 'recovery' || callbackQuery.has('code'),
  error: callbackHash.has('error') || callbackQuery.has('error')
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '%c[Tracker] %cSupabase credentials not found! ' +
    'Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    'color: #FFD254; font-weight: bold;',
    'color: #9CA3AF;'
  )
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
)

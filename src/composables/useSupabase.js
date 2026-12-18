import { createClient } from '@supabase/supabase-js'

// Capture recovery parameters before Supabase consumes them during initialization.
const callbackHash = new URLSearchParams(window.location.hash.slice(1))
const callbackQuery = new URLSearchParams(window.location.search)
export const recoveryCallback = {
  recovery: callbackHash.get('type') === 'recovery' || callbackQuery.get('type') === 'recovery',
  present: callbackHash.has('access_token') || callbackQuery.has('code'),
  error: callbackHash.has('error') || callbackQuery.has('error')
}
const recoveryStorageKey = 'tracker:password-recovery-user'

export function isPasswordRecovery(session) {
  return recoveryCallback.recovery || (
    !!session && sessionStorage.getItem(recoveryStorageKey) === session.user.id
  )
}

export function finishPasswordRecovery() {
  recoveryCallback.recovery = false
  recoveryCallback.present = false
  recoveryCallback.error = false
  sessionStorage.removeItem(recoveryStorageKey)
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

// Subscribe immediately, before the router starts. Supabase can emit this event
// after the initial navigation or after consuming and removing the URL fragment.
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY' && session) {
    recoveryCallback.recovery = true
    recoveryCallback.error = false
    sessionStorage.setItem(recoveryStorageKey, session.user.id)
    window.dispatchEvent(new Event('tracker:password-recovery'))
  } else if (event === 'SIGNED_OUT') {
    finishPasswordRecovery()
  }
})

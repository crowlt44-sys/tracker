import { ref, onMounted } from 'vue'
import { supabase } from './useSupabase'

const user = ref(null)
const loading = ref(true)

export function useAuth() {
  const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    user.value = session?.user ?? null
    loading.value = false
    return session
  }

  const signUp = async (email, password, namaLengkap) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nama_lengkap: namaLengkap }
      }
    })
    if (error) throw error
    return data
  }

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    if (error) throw error
    user.value = data.user
    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    user.value = null
  }

  const changePassword = async (currentPassword, newPassword) => {
    const account = user.value
    if (!account?.email) throw new Error('Sesi akun berakhir. Silakan masuk kembali.')

    // Verify the current password and obtain a fresh session for this account.
    const { data, error: verifyError } = await supabase.auth.signInWithPassword({
      email: account.email,
      password: currentPassword
    })
    if (verifyError) {
      if (verifyError.code === 'invalid_credentials') {
        throw new Error('Password saat ini tidak sesuai.')
      }
      throw verifyError
    }
    if (data.user?.id !== account.id) throw new Error('Sesi akun berubah. Silakan masuk kembali.')

    const { error } = await supabase.auth.updateUser({
      current_password: currentPassword,
      password: newPassword
    })
    if (error) throw error
  }

  onMounted(() => {
    getSession()
    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null
      loading.value = false
    })
  })

  return { user, loading, getSession, signUp, signIn, signOut, changePassword }
}

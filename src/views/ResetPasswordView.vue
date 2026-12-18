<template>
  <div class="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-animated-gradient">
    <div class="absolute top-[-10%] left-[-10%] w-[30rem] h-[30rem] bg-kuning-pastel/30 rounded-full blur-[100px] animate-pulse-glow pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-orange-300/20 rounded-full blur-[100px] animate-pulse-glow pointer-events-none"></div>
    <div class="w-full max-w-md relative z-10 animate-fade-up bg-white/80 backdrop-blur-3xl border border-white/80 shadow-[0_30px_60px_rgba(0,0,0,0.12)] rounded-[2.5rem] p-8 sm:p-10">
      <div class="text-center mb-8">
        <span class="text-4xl font-extrabold text-dark-base tracking-tight font-elms">.tracker</span>
        <div class="mx-auto mt-8 mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-kuning-pastel/30 text-dark-base">
          <HugeiconsIcon :icon="mode === 'sent' || mode === 'done' ? CheckmarkCircle01Icon : LockKeyIcon" class="w-8 h-8" />
        </div>
        <h1 class="text-2xl font-extrabold text-dark-base">{{ heading }}</h1>
        <p class="mt-2 text-sm text-gray-500 leading-relaxed">{{ description }}</p>
      </div>

      <form v-if="mode === 'request'" @submit.prevent="sendLink" class="space-y-5">
        <label class="block">
          <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Email</span>
          <input v-model.trim="email" type="email" autocomplete="email" required placeholder="nama@email.com" :class="inputClass" />
        </label>
        <button :disabled="busy" :class="buttonClass">{{ busy ? 'Mengirim...' : 'Kirim Link Reset' }}</button>
      </form>

      <form v-else-if="mode === 'update'" @submit.prevent="updatePassword" class="space-y-5">
        <label class="block">
          <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Password baru</span>
          <input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" minlength="6" required placeholder="Minimal 6 karakter" :class="inputClass" />
        </label>
        <label class="block">
          <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Konfirmasi password</span>
          <input v-model="confirmation" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" minlength="6" required placeholder="Ulangi password baru" :class="inputClass" />
        </label>
        <label class="flex items-center gap-2 text-sm text-gray-600">
          <input v-model="showPassword" type="checkbox" class="accent-yellow-500" /> Tampilkan password
        </label>
        <button :disabled="busy" :class="buttonClass">{{ busy ? 'Menyimpan...' : 'Simpan Password Baru' }}</button>
      </form>

      <div v-if="error" role="alert" class="mt-5 p-4 rounded-2xl text-sm border border-red-200 bg-red-50 text-red-700">{{ error }}</div>
      <div v-if="mode === 'sent'" class="text-center">
        <button type="button" @click="mode = 'request'; error = ''" :class="buttonClass">Kirim Ulang Link</button>
      </div>
      <button v-if="mode === 'update' || (mode === 'done' && needsSignOut)" type="button" :disabled="busy" @click="returnToLogin" class="mt-6 block w-full text-center text-sm font-bold text-dark-base hover:underline">
        {{ mode === 'done' ? 'Masuk dengan password baru' : 'Batalkan dan kembali ke halaman masuk' }}
      </button>
      <RouterLink v-else-if="mode !== 'loading'" to="/auth" class="mt-6 block text-center text-sm font-bold text-dark-base hover:underline">
        {{ mode === 'done' ? 'Masuk dengan password baru' : 'Kembali ke halaman masuk' }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { supabase, recoveryCallback, finishPasswordRecovery } from '@/composables/useSupabase'
import { useRouter } from 'vue-router'
import { HugeiconsIcon } from '@hugeicons/vue'
import { LockKeyIcon, CheckmarkCircle01Icon } from '@hugeicons/core-free-icons'

const mode = ref('loading')
const email = ref('')
const password = ref('')
const confirmation = ref('')
const showPassword = ref(false)
const busy = ref(false)
const needsSignOut = ref(false)
const error = ref('')
const router = useRouter()
const inputClass = 'mt-2 block w-full px-4 py-3.5 bg-white/60 border border-cream-200/60 shadow-sm rounded-2xl text-sm font-semibold text-dark-base focus:ring-2 focus:ring-[#FFD254] outline-none transition-all'
const buttonClass = 'w-full py-4 bg-gradient-to-br from-dark-base to-black shadow-[0_8px_20px_rgba(0,0,0,0.15)] text-white font-extrabold rounded-2xl hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed'

const copy = {
  loading: ['Memeriksa sesi...', 'Mohon tunggu sebentar.'],
  request: ['Lupa password?', 'Masukkan email akunmu. Kami akan mengirimkan link untuk mengatur ulang password.'],
  sent: ['Cek email kamu', 'Jika email terdaftar, kamu akan menerima link reset password. Periksa juga folder spam.'],
  update: ['Buat password baru', 'Gunakan minimal 6 karakter, lalu konfirmasi password baru kamu.'],
  done: ['Password berhasil diubah', 'Kamu bisa masuk kembali menggunakan password baru.']
}
const heading = computed(() => copy[mode.value][0])
const description = computed(() => copy[mode.value][1])

onMounted(async () => {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession()
  if (recoveryCallback.error || sessionError || (recoveryCallback.present && !session)) {
    finishPasswordRecovery()
    error.value = 'Link reset tidak valid atau sudah kedaluwarsa. Silakan minta link baru.'
    mode.value = 'request'
    return
  }
  mode.value = session ? 'update' : 'request'
})

async function sendLink() {
  busy.value = true
  error.value = ''
  try {
    const { error: requestError } = await supabase.auth.resetPasswordForEmail(email.value, {
      redirectTo: new URL('/reset-password', window.location.origin).href
    })
    if (requestError) throw requestError
    mode.value = 'sent'
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}

async function updatePassword() {
  error.value = ''
  if (password.value.length < 6 || password.value !== confirmation.value) {
    error.value = 'Pastikan password minimal 6 karakter dan kedua password sama.'
    return
  }
  busy.value = true
  try {
    const { error: updateError } = await supabase.auth.updateUser({ password: password.value })
    if (updateError) throw updateError
    password.value = ''
    confirmation.value = ''
    mode.value = 'done'
    needsSignOut.value = true
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
    if (signOutError) throw signOutError
    finishPasswordRecovery()
    needsSignOut.value = false
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}

async function returnToLogin() {
  busy.value = true
  error.value = ''
  try {
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
    if (signOutError) throw signOutError
    finishPasswordRecovery()
    await router.replace('/auth')
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

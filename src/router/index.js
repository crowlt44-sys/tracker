import { createRouter, createWebHistory } from 'vue-router'
import { supabase, isPasswordRecovery } from '@/composables/useSupabase'

const routes = [
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/views/ResetPasswordView.vue')
  },
  {
    path: '/auth',
    name: 'Auth',
    component: () => import('@/views/AuthView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/transaksi',
    name: 'Transactions',
    component: () => import('@/views/TransactionsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/tagihan',
    name: 'Bills',
    component: () => import('@/views/BillsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/laporan',
    name: 'Reports',
    component: () => import('@/views/ReportsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pengaturan',
    name: 'Settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, _from, next) => {
  const { data: { session } } = await supabase.auth.getSession()
  const isAuthenticated = !!session

  // A recovery session can be authenticated, but it must complete the reset flow
  // before accessing authenticated pages or the normal login redirect.
  if (isPasswordRecovery(session) && to.name !== 'ResetPassword') {
    next({ name: 'ResetPassword', replace: true })
    return
  }

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/auth')
  } else if (to.meta.requiresGuest && isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

window.addEventListener('tracker:password-recovery', () => {
  // Do not call auth APIs from inside Supabase's synchronous auth callback.
  setTimeout(() => {
    if (router.currentRoute.value.name !== 'ResetPassword') {
      router.replace({ name: 'ResetPassword' })
    }
  }, 0)
})

export default router

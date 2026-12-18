<template>
  <header class="sticky top-0 z-40 bg-white border-b border-cream-200/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 lg:h-20 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">

        <!-- Logo -->
        <div class="flex items-center group cursor-pointer" @click="router.push('/')">
          <span
            class="text-2xl font-bold text-dark-base tracking-tight select-none"
            style="font-family: 'Elms Sans', sans-serif;"
          >
            .tracker
          </span>
        </div>

        <!-- Desktop navigation -->
        <div class="hidden lg:block">
          <AnimatedPillNav
            :items="navItems"
            :model-value="currentRoute"
            @select="navigateTo"
          />
        </div>

        <!-- Right side -->
        <div class="flex min-w-0 items-center justify-end gap-3">
          <!-- Monthly spend badge -->
          <div class="min-w-0 text-right hidden sm:block group cursor-default">
            <p class="truncate text-[10px] text-gray-400 font-medium uppercase tracking-wider">Pengeluaran Bulan Ini</p>
            <p class="truncate text-sm font-bold tabular-nums text-dark-base transition-colors duration-300 group-hover:text-red-500">
              {{ formatRupiah(totalPengeluaran) }}
            </p>
          </div>

          <!-- Mobile menu button -->
          <button
            @click="$emit('toggle-sidebar')"
            class="lg:hidden p-2.5 rounded-xl hover:bg-cream-200 transition-all duration-200 active:scale-90 btn-ripple"
            aria-label="Toggle menu"
          >
            <HugeiconsIcon :icon="Menu01Icon" class="w-5 h-5 text-dark-base" :stroke-width="2" />
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom progress shimmer line -->
    <div class="h-[2px] w-full bg-gradient-to-r from-transparent via-kuning-pastel/40 to-transparent" />
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Menu01Icon } from '@hugeicons/core-free-icons'
import { formatRupiah } from '@/utils/format'
import AnimatedPillNav from '@/components/ui/AnimatedPillNav.vue'

const props = defineProps({
  totalPengeluaran: { type: Number, default: 0 }
})

defineEmits(['toggle-sidebar'])

const router = useRouter()
const route = useRoute()

const navItems = [
  { key: 'Dashboard', label: 'Dashboard' },
  { key: 'Transactions', label: 'Transaksi' },
  { key: 'Bills', label: 'Tagihan' },
  { key: 'Reports', label: 'Laporan' },
  { key: 'Settings', label: 'Pengaturan' }
]

const currentRoute = computed(() => route.name || 'Dashboard')

function navigateTo(key) {
  const paths = {
    Dashboard: '/',
    Transactions: '/transaksi',
    Bills: '/tagihan',
    Reports: '/laporan',
    Settings: '/pengaturan'
  }
  router.push(paths[key])
}
</script>

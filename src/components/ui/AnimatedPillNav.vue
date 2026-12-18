<template>
  <nav aria-label="Navigasi utama" class="flex items-center bg-cream-200/60 rounded-full p-1.5">
    <button
      v-for="item in items"
      :key="item.key"
      @click="handleSelect(item.key)"
      type="button"
      :aria-current="modelValue === item.key ? 'page' : undefined"
      class="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap"
      :class="modelValue === item.key ? 'bg-dark-base text-white shadow-md' : 'text-gray-500 hover:text-gray-700'"
    >
      {{ item.label }}
    </button>
  </nav>
</template>

<script setup>
defineProps({
  items: { type: Array, required: true },
  modelValue: { type: String, required: true }
})

const emit = defineEmits(['select'])

function handleSelect(key) {
  emit('select', key)
}

</script>

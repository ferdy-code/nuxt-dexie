<template>
  <div v-if="pagination" class="border-t pt-6 space-y-4">
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="text-sm text-gray-600">
          Menampilkan {{ startItem }} - {{ endItem }} dari {{ pagination.total }} {{ itemLabel }}
        </div>
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">Tampilkan:</span>
          <USelect
            :model-value="pagination.limit"
            @update:model-value="$emit('update:limit', $event)"
            :items="limitOptions"
            size="sm"
            class="w-40"
          />
        </div>
      </div>

      <div v-if="pagination.totalPages > 1" class="flex items-center gap-2">
        <UButton
          @click="$emit('update:currentPage', currentPage - 1)"
          :disabled="!pagination.hasPrevPage"
          color="neutral"
          size="sm"
          icon="i-heroicons-chevron-left"
        >
          Previous
        </UButton>

        <div class="flex items-center gap-1">
          <UButton
            v-for="pageNum in visiblePages"
            :key="pageNum"
            @click="$emit('update:currentPage', pageNum)"
            :color="pageNum === currentPage ? 'primary' : 'neutral'"
            :variant="pageNum === currentPage ? 'solid' : 'ghost'"
            size="sm"
          >
            {{ pageNum }}
          </UButton>
        </div>

        <UButton
          @click="$emit('update:currentPage', currentPage + 1)"
          :disabled="!pagination.hasNextPage"
          color="neutral"
          size="sm"
          icon="i-heroicons-chevron-right"
          trailing
        >
          Next
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

interface Props {
  currentPage: number
  pagination: PaginationInfo | null | undefined
  limitOptions: SelectItem[]
  itemLabel?: string
  delta?: number // Number of pages to show before and after current page
}

const props = withDefaults(defineProps<Props>(), {
  itemLabel: 'item',
  delta: 2,
})

defineEmits<{
  'update:currentPage': [page: number]
  'update:limit': [limit: number]
}>()

// Calculate start and end item numbers
const startItem = computed(() => {
  if (!props.pagination) return 0
  return ((props.pagination.page - 1) * props.pagination.limit) + 1
})

const endItem = computed(() => {
  if (!props.pagination) return 0
  return Math.min(props.pagination.page * props.pagination.limit, props.pagination.total)
})

// Calculate visible page numbers
const visiblePages = computed(() => {
  if (!props.pagination) return []
  const total = props.pagination.totalPages
  const current = props.currentPage
  const delta = props.delta

  const pages: number[] = []
  for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) {
    pages.push(i)
  }
  return pages
})
</script>

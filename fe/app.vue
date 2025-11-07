<template>
  <div>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
// Initialize sync on app startup
const { syncOnReconnect, startAutoSync } = useSync()

onMounted(() => {
  // Auto-sync every 2 minutes
  startAutoSync(120000)

  // Sync when network reconnects
  syncOnReconnect()
})
</script>

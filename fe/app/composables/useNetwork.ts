export function useNetwork() {
  const isOnline = ref(true)

  if (process.client) {
    isOnline.value = navigator.onLine

    const updateOnlineStatus = () => {
      isOnline.value = navigator.onLine
    }

    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    onUnmounted(() => {
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
    })
  }

  return {
    isOnline,
  }
}

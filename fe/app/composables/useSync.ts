import { usePatientSync } from "~/features/patients"
// Import other feature sync functions as they are added:
// import { syncDrugs } from '~/features/drugs/sync'
// import { syncReports } from '~/features/reports/sync'
// import { syncSettings } from '~/features/settings/sync'

const { syncPatients } = usePatientSync()

/**
 * Global sync orchestrator
 * Following INSTRUCTIONS.md pattern (lines 137-159)
 * This composable manages synchronization for all features
 */
export function useSync() {
  const isSyncing = ref(false)
  const lastSyncTime = ref<Date | null>(null)
  const syncError = ref<string | null>(null)

  /**
   * Sync all features sequentially
   */
  const syncAll = async () => {
    if (isSyncing.value) {
      console.log('⏳ Sync already in progress')
      return
    }

    if (!navigator.onLine) {
      console.log('📴 Cannot sync - offline')
      return
    }

    isSyncing.value = true
    syncError.value = null

    try {
      console.log('🔄 Starting sync for all features...')

      // Sync all features
      await syncPatients()
      // await syncDrugs()
      // await syncReports()
      // await syncSettings()

      lastSyncTime.value = new Date()
      console.log('✅ Sync completed successfully')
    } catch (error: any) {
      syncError.value = error.message || 'Sync failed'
      console.error('❌ Sync failed:', error)
      throw error
    } finally {
      isSyncing.value = false
    }
  }

  /**
   * Setup auto-sync on network reconnect
   * Following INSTRUCTIONS.md pattern (lines 154-156)
   */
  if (process.client) {
    window.addEventListener('online', () => {
      console.log('📡 Network reconnected - triggering sync')
      syncAll().catch(err => {
        console.error('Reconnect sync failed:', err)
      })
    })

    window.addEventListener('offline', () => {
      console.log('📴 Network disconnected')
    })
  }

  return {
    syncAll,
    isSyncing: readonly(isSyncing),
    lastSyncTime: readonly(lastSyncTime),
    syncError: readonly(syncError),
    isOnline: computed(() => process.client ? navigator.onLine : false)
  }
}

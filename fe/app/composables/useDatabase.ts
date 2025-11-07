import { db } from '~/lib/db'

/**
 * Database utilities for debugging and maintenance
 */
export function useDatabase() {
  /**
   * Clear all data from IndexedDB
   * Useful for debugging and testing
   */
  async function clearAllData() {
    try {
      await db.patients.clear()
      localStorage.removeItem('lastPatientsSync')
      console.log('🧹 All data cleared from IndexedDB and localStorage')
      return true
    } catch (error) {
      console.error('❌ Failed to clear data:', error)
      return false
    }
  }

  /**
   * Get database statistics
   */
  async function getStats() {
    const patientsCount = await db.patients.count()
    const unsyncedCount = await db.patients.where('synced').equals(0).count()
    const lastSync = localStorage.getItem('lastPatientsSync')

    return {
      patientsCount,
      unsyncedCount,
      lastSync,
    }
  }

  /**
   * Reset sync timestamp to force full sync on next attempt
   */
  function resetSyncTimestamp() {
    localStorage.removeItem('lastPatientsSync')
    console.log('🔄 Sync timestamp reset - next sync will pull all data')
  }

  return {
    clearAllData,
    getStats,
    resetSyncTimestamp,
  }
}

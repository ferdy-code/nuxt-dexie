import type { Patient } from '../../types'
import { usePatientApi } from '../api/usePatientApi'
import { usePatientDexie } from '../dexie/usePatientDexie'

/**
 * Patient Sync composable
 * Handles synchronization between local IndexedDB and server
 * Manages offline/online data consistency
 */
export function usePatientSync() {
  const { upsertPatient, deletePatient: deletePatientApi, fetchPatients, fetchUpdatedPatients } = usePatientApi()
  const dexie = usePatientDexie()

  // Sync lock to prevent concurrent syncs
  let isSyncing = false

  /**
   * Push unsynced local changes to the server
   * Handles create, update, and delete operations
   */
  async function pushUnsynced() {
    const unsynced = await dexie.getUnsynced()

    console.log(`📤 Pushing ${unsynced.length} unsynced patient records`)
    console.log(`Unsynced records:`, unsynced);
    
    for (const item of unsynced) {
      const { id: recordId, synced, deleted, updatedAt, ...payload } = item

      try {
        // If deleted flag is set, send DELETE request
        if (deleted === 1) {
          console.log('Deleted to Server');
          
          await deletePatientApi(recordId)
          // Actually delete from local DB after successful server delete
          await dexie.hardDelete(recordId)
          console.log(`✅ Deleted patient ${recordId}`)
        } else {
          console.log('add payload', payload);
          
          // Otherwise, POST for create/update (upsert)
          const serverData = await upsertPatient({
            id: recordId.startsWith('temp-') ? '' : recordId,
            ...payload,
          })

          // Update local record with server response and mark as synced
          await dexie.replaceWithServerData(recordId, serverData)
          console.log(`✅ Pushed patient ${recordId}`)
        }
      } catch (error) {
        console.error(`❌ Failed to push patient ${recordId}:`, error)
        // Keep synced = 0 so it will retry later
      }
    }
  }

  /**
   * Pull all records from the server (initial sync)
   */
  async function pullAll() {
    try {
      const response = await fetchPatients({ synced: true })
      const data = response.data

      console.log(`📥 Pulling all ${data.length} patient records from server`)

      for (const record of data) {
        const local = await dexie.getById(record.id)

        // Update if doesn't exist locally or server record is newer
        if (!local || new Date(record.updatedAt) > new Date(local.updatedAt)) {
          await dexie.updateFromServer(record)
        }
      }

      console.log(`✅ Pulled all ${data.length} patient records`)
    } catch (error) {
      console.error('❌ Failed to pull all patients:', error)
      throw error
    }
  }

  /**
   * Pull updated records from the server (incremental sync)
   * Fetches records updated after the last sync time
   */
  // async function pullUpdated(lastSync: string) {
  //   try {
  //     const data = await fetchUpdatedPatients(lastSync)

  //     console.log(`📥 Pulling ${data.length} updated patient records since ${lastSync}`)

  //     for (const record of data) {
  //       const local = await dexie.getById(record.id)

  //       // Update if doesn't exist locally or server record is newer
  //       if (!local || new Date(record.updatedAt) > new Date(local.updatedAt)) {
  //         await dexie.updateFromServer(record)
  //       }
  //     }

  //     console.log(`✅ Pulled ${data.length} updated patient records`)
  //   } catch (error) {
  //     console.error('❌ Failed to pull updated patients:', error)
  //     throw error
  //   }
  // }

  /**
   * Perform full sync: push local changes, then pull server updates
   */
  async function sync() {
    // Prevent concurrent syncs
    if (isSyncing) {
      console.log('⏳ Sync already in progress, skipping...')
      return
    }

    isSyncing = true

    try {
      // Push unsynced local changes to server first
      await pushUnsynced()

      // Check if this is the first sync
      // const lastSync = localStorage.getItem('lastPatientsSync')

      console.log('🔄 First sync detected, fetching all records from server')
      await pullAll()
      // if (!lastSync) {
      //   // First sync: fetch all records from server
      // } else {
      //   // Incremental sync: fetch only updated records
      //   console.log('🔄 Incremental sync, fetching records updated since', lastSync)
      //   await pullUpdated(lastSync)
      // }

      // Update last sync time
      // localStorage.setItem('lastPatientsSync', new Date().toISOString())

      console.log('✅ Patients synced successfully')
    } catch (error) {
      console.error('❌ Failed to sync patients:', error)
      throw error
    } finally {
      isSyncing = false
    }
  }

  /**
   * Get count of unsynced records
   */
  async function getUnsyncedCount(): Promise<number> {
    return await dexie.countUnsynced()
  }

  return {
    syncPatients: sync,
    getUnsyncedCount,
    pushUnsynced,
  }
}

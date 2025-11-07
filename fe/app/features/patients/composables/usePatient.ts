import { generateId } from '~/lib/utils'
import type { Patient, CreatePatientInput, UpdatePatientInput } from '../types'
import { usePatientSync } from './sync/usePatientSync'
import { usePatientDexie } from './dexie/usePatientDexie'

/**
 * Main Patient composable (Orchestrator/Facade)
 * Combines database operations and sync functionality
 * Provides a unified interface for patient data management
 * Uses offline-first approach with automatic sync
 */
export function usePatient() {
  // Composables
  const dexie = usePatientDexie()
  const sync = usePatientSync()

  // State
  const loading = ref(false)

  // Reactive patient list (liveQuery from Dexie)
  const patients = ref<Patient[]>([])

  if (process.client) {
    const observable = dexie.observeActive()

    observable.subscribe({
      next: (data) => {
        patients.value = data
      },
      error: (err) => {
        console.error('Error loading patients:', err)
      },
    })
  }

  // ============================================
  // CRUD Operations (Offline-First)
  // ============================================

  /**
   * Create patient (offline-first)
   * Saves to local DB immediately, syncs when online
   */
  async function create(data: CreatePatientInput): Promise<Patient> {
    // Prepare patient data
    const newPatient: Patient = {
      id: generateId(),
      ...data,
      synced: 0, // Mark as unsynced
      updatedAt: new Date().toISOString(),
    }

    // Save to local DB first (offline-first approach)
    await dexie.create(newPatient)

    // Try to sync immediately if online
    if (navigator.onLine) {
      // Sync unsynced patients
      sync.pushUnsynced()
    }

    return newPatient
  }

  /**
   * Update patient (offline-first)
   * Updates local DB immediately, syncs when online
   */
  async function update(id: string, data: UpdatePatientInput): Promise<Patient> {
    // Update in database (marks as unsynced automatically)
    const updated = await dexie.update(id, {
      ...data,
      synced: 0,
      updatedAt: new Date().toISOString(),
    })

    // Try to sync immediately if online
    if (navigator.onLine) {
      // Async sync - don't wait, don't throw
      sync.syncPatients().catch((err) => {
        console.error('Failed to sync immediately:', err)
        // Don't throw - data is already saved locally
      })
    }

    return updated
  }

  /**
   * Delete patient (offline-first)
   * Marks as deleted in local DB, syncs when online
   */
  async function remove(id: string): Promise<void> {
    // Soft delete (mark as deleted)
    await dexie.softDelete(id)

    // Try to sync immediately if online to propagate delete to server
    if (navigator.onLine) {
      try {
        console.log('Sync Proccess');
        
        await sync.syncPatients()
        // After successful sync, hard delete from local DB
        await dexie.hardDelete(id)
      } catch (err) {
        console.error('Failed to sync delete immediately:', err)
        // Keep the deleted flag so it will sync later
      }
    }
  }

  // ============================================
  // Query Operations
  // ============================================

  /**
   * Get single patient by ID
   */
  async function getById(id: string): Promise<Patient | undefined> {
    return await dexie.getById(id)
  }

  /**
   * Get unsynced count (for UI indicators)
   */
  async function getUnsyncedCount(): Promise<number> {
    return await sync.getUnsyncedCount()
  }

  // ============================================
  // Return Public Interface
  // ============================================

  return {
    // State
    patients,
    loading,

    // Sync
    getUnsyncedCount,

    // CRUD
    create,
    update,
    remove,
    getById,
  }
}

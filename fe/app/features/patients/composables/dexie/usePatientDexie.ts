import { db } from '~/lib/db'
import { liveQuery } from 'dexie'
import type { Patient, CreatePatientInput, UpdatePatientInput, PaginateOptions, PaginateResult } from '../../types'

/**
 * Patient Dexie composable
 * Handles all IndexedDB operations for patients
 * Pure database layer - no business logic, no API calls, no sync logic
 */
export function usePatientDexie() {
  // ============================================
  // CRUD Operations
  // ============================================

  /**
   * Create a new patient in IndexedDB
   */
  async function create(patient: Patient): Promise<Patient> {
    await db.patients.add(patient)
    return patient
  }

  /**
   * Update an existing patient in IndexedDB
   */
  async function update(id: string, data: Partial<Patient>): Promise<Patient> {
    const existing = await db.patients.get(id)
    if (!existing) {
      throw new Error(`Patient with ID ${id} not found`)
    }

    const updated: Patient = {
      ...existing,
      ...data,
      id, // Ensure id doesn't change
    }

    await db.patients.put(updated)
    return updated
  }

  /**
   * Soft delete a patient (mark as deleted)
   */
  async function softDelete(id: string): Promise<Patient> {
    const existing = await db.patients.get(id)
    if (!existing) {
      throw new Error(`Patient with ID ${id} not found`)
    }

    const deleted: Patient = {
      ...existing,
      synced: 0,
      deleted: 1,
      updatedAt: new Date().toISOString(),
    }

    await db.patients.put(deleted)
    return deleted
  }

  /**
   * Hard delete a patient (actually remove from database)
   */
  async function hardDelete(id: string): Promise<void> {
    await db.patients.delete(id)
  }

  /**
   * Get a single patient by ID
   */
  async function getById(id: string): Promise<Patient | undefined> {
    return await db.patients.get(id)
  }

  // ============================================
  // Query Operations
  // ============================================

  /**
   * Get all patients (including deleted)
   */
  async function getAll(): Promise<Patient[]> {
    return await db.patients.toArray()
  }

  /**
   * Get only active patients (not deleted)
   */
  async function getActive(): Promise<Patient[]> {
    return await db.patients
      .filter(p => !p.deleted || p.deleted === 0)
      .toArray()
  }

  /**
   * Get unsynced patients
   */
  async function getUnsynced(): Promise<Patient[]> {
    return await db.patients.where('synced').equals(0).toArray()
  }

  /**
   * Get deleted patients (soft deleted)
   */
  async function getDeleted(): Promise<Patient[]> {
    return await db.patients.where('deleted').equals(1).toArray()
  }

  // ============================================
  // Pagination Operations (Local)
  // ============================================

  /**
   * Get paginated patients with advanced options
   * Supports sorting, searching, and filtering
   *
   * @param options - Pagination and filter options
   * @returns Paginated result with data and pagination info
   *
   * @example
   * // Basic pagination
   * const result = await paginate({ page: 1, limit: 10 })
   *
   * // With sorting
   * const result = await paginate({ page: 1, limit: 10, sortBy: 'nama', sortOrder: 'asc' })
   *
   * // With search
   * const result = await paginate({ page: 1, limit: 10, search: 'John' })
   *
   * // With gender filter
   * const result = await paginate({ page: 1, limit: 10, filterGender: 'Laki-laki' })
   *
   * // With date filter
   * const result = await paginate({ page: 1, limit: 10, filterCreatedAt: '2025-01-01' })
   */
  async function paginate(options: PaginateOptions = {}): Promise<PaginateResult> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
      search,
      filterGender,
      filterCreatedAt,
    } = options

    // Get base data (active patients only)
    let patients = await getActive()

    // Apply search filter
    if (search) {
      const lowerQuery = search.toLowerCase()
      patients = patients.filter(p =>
        p.nama.toLowerCase().includes(lowerQuery) ||
        p.noTelepon.includes(search) ||
        p.alamat.toLowerCase().includes(lowerQuery) ||
        (p.email && p.email.toLowerCase().includes(lowerQuery))
      )
    }

    // Apply gender filter
    if (filterGender) {
      patients = patients.filter(p => p.jenisKelamin === filterGender)
    }

    // Apply created date filter (filters by updatedAt field, matching the date part)
    if (filterCreatedAt) {
      patients = patients.filter(p => {
        if (!p.updatedAt) return false
        // Extract date part (YYYY-MM-DD) from ISO timestamp
        const patientDate = p.updatedAt.split('T')[0]
        return patientDate === filterCreatedAt
      })
    }

    // Apply sorting
    patients.sort((a, b) => {
      const aValue = a[sortBy]
      const bValue = b[sortBy]

      if (aValue === undefined || bValue === undefined) return 0

      let comparison = 0
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue)
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue
      } else {
        comparison = String(aValue).localeCompare(String(bValue))
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    // Calculate pagination
    const total = patients.length
    const totalPages = Math.ceil(total / limit)
    const offset = (page - 1) * limit

    // Get page data
    const data = patients.slice(offset, offset + limit)

    // Build pagination info
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    }
  }

  /**
   * Clear all patients from database
   */
  async function clearAll(): Promise<void> {
    await db.patients.clear()
  }

  // ============================================
  // Count Operations
  // ============================================

  /**
   * Count total patients
   */
  async function count(): Promise<number> {
    return await db.patients.count()
  }

  /**
   * Count active patients
   */
  async function countActive(): Promise<number> {
    return await db.patients
      .filter(p => !p.deleted || p.deleted === 0)
      .count()
  }

  /**
   * Count unsynced patients
   */
  async function countUnsynced(): Promise<number> {
    return await db.patients.where('synced').equals(0).count()
  }

  /**
   * Count deleted patients
   */
  async function countDeleted(): Promise<number> {
    return await db.patients.where('deleted').equals(1).count()
  }

  // ============================================
  // Sync Helper Operations
  // ============================================

  /**
   * Mark patient as synced
   */
  async function markAsSynced(id: string): Promise<void> {
    await db.patients.update(id, { synced: 1 })
  }

  /**
   * Mark patient as unsynced
   */
  async function markAsUnsynced(id: string): Promise<void> {
    await db.patients.update(id, { synced: 0 })
  }

  /**
   * Update patient with server data and mark as synced
   */
  async function updateFromServer(serverData: Patient): Promise<void> {
    await db.patients.put({ ...serverData, synced: 1 })
  }

  /**
   * Replace local patient with server data (used during sync)
   */
  async function replaceWithServerData(localId: string, serverData: Patient): Promise<void> {
    // Use put instead of delete+add to avoid race conditions
    // If localId !== serverData.id, we need to delete the old one first
    if (localId !== serverData.id) {
      await db.patients.delete(localId)
    }
    await db.patients.put({ ...serverData, synced: 1 })
  }

  // ============================================
  // Observable/Reactive Operations
  // ============================================

  /**
   * Get reactive observable for all patients
   */
  function observeAll() {
    return liveQuery(() => db.patients.toArray())
  }

  /**
   * Get reactive observable for active patients only
   */
  function observeActive() {
    return liveQuery(() =>
      db.patients.filter(p => !p.deleted || p.deleted === 0).toArray()
    )
  }

  /**
   * Get reactive observable for unsynced patients
   */
  function observeUnsynced() {
    return liveQuery(() =>
      db.patients.where('synced').equals(0).toArray()
    )
  }

  /**
   * Get reactive observable for single patient
   */
  function observeById(id: string) {
    return liveQuery(() => db.patients.get(id))
  }

  // ============================================
  // Utility Operations
  // ============================================

  /**
   * Check if patient exists
   */
  async function exists(id: string): Promise<boolean> {
    const patient = await db.patients.get(id)
    return !!patient
  }

  /**
   * Check if has unsynced changes
   */
  async function hasUnsyncedChanges(): Promise<boolean> {
    const count = await countUnsynced()
    return count > 0
  }

  /**
   * Get patients that need to be synced (created/updated/deleted)
   */
  async function getSyncQueue(): Promise<Patient[]> {
    return await getUnsynced()
  }

  /**
   * Get oldest unsynced patient (by updatedAt)
   */
  async function getOldestUnsynced(): Promise<Patient | undefined> {
    const unsynced = await getUnsynced()
    if (unsynced.length === 0) return undefined

    return unsynced.reduce((oldest, current) =>
      new Date(current.updatedAt) < new Date(oldest.updatedAt) ? current : oldest
    )
  }

  /**
   * Get newest patient (by updatedAt)
   */
  async function getNewest(): Promise<Patient | undefined> {
    const all = await getAll()
    if (all.length === 0) return undefined

    return all.reduce((newest, current) =>
      new Date(current.updatedAt) > new Date(newest.updatedAt) ? current : newest
    )
  }

  // ============================================
  // Export all functions
  // ============================================

  return {
    // CRUD
    create,
    update,
    softDelete,
    hardDelete,
    getById,

    // Query
    getActive,
    getUnsynced,

    // Pagination
    paginate,

    // Count
    countUnsynced,

    // Sync Helpers
    updateFromServer,
    replaceWithServerData,

    // Observable/Reactive
    observeActive,
  }
}

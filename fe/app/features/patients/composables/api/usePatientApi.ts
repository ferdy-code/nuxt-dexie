import { api } from '~/lib/ofetch'
import type { ApiResponse, Patient, CreatePatientInput, UpdatePatientInput, GetPatientsParams, PaginatedResponse } from '../../types'

/**
 * Patient API composable
 * Handles all HTTP requests to the patient API endpoints
 * Pure API layer - no offline/sync logic here
 */
export function usePatientApi() {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase
  const endpoint = `${apiBase}/api/patients`

  /**
   * Fetch patients from the server
   * Supports optional pagination and filters
   * Always returns PaginatedResponse for consistency
   *
   * @param params - Optional filters: search_name, search_created_at, page, limit
   * @returns PaginatedResponse with data and pagination info
   *
   * @example
   * // Get all patients (for sync)
   * const response = await fetchPatients()
   * const allPatients = response.data
   *
   * // Get paginated patients (for UI)
   * const response = await fetchPatients({ page: 1, limit: 10, search_name: 'John' })
   * const patients = response.data
   * const pagination = response.pagination
   */
  async function fetchPatients(params?: GetPatientsParams): Promise<PaginatedResponse<Patient[]>> {
    const queryParams = new URLSearchParams()

    if (params?.search_name) {
      queryParams.append('search_name', params.search_name)
    }
    if (params?.search_created_at) {
      queryParams.append('search_created_at', params.search_created_at)
    }
    if (params?.page) {
      queryParams.append('page', params.page.toString())
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString())
    }

    if (params?.synced) {
      queryParams.append('synced', params.synced.toString())
    }

    const url = `${endpoint}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`

    const response = await api<PaginatedResponse<Patient[]>>(url, {
      method: 'GET',
    })

    return response
  }

  /**
   * Fetch patients updated after a specific date
   * Used for incremental sync
   */
  async function fetchUpdatedPatients(updatedAfter: string): Promise<Patient[]> {
    try {
      const response = await api<ApiResponse<Patient[]>>(endpoint, {
        method: 'GET',
        query: { updatedAfter },
      })

      const data = response.data || response
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error fetching updated patients:', error)
      throw error
    }
  }

  /**
   * Delete a patient from the server
   */
  async function deletePatient(id: string): Promise<void> {
    await api<ApiResponse<Patient>>(`${endpoint}/${id}`, {
      method: 'DELETE',
    })
  }

  /**
   * Upsert (create or update) a patient on the server
   * Used during sync operations
   */
  async function upsertPatient(patient: Partial<Patient> & { id: string }): Promise<Patient> {
    const { id, synced, deleted, updatedAt, ...payload } = patient

    const response = await api<ApiResponse<Patient>>(endpoint, {
      method: 'POST',
      body: {
        id,
        ...payload,
      },
    })

    const serverData = response.data || response
    return serverData as Patient
  }

  return {
    fetchPatients,
    fetchUpdatedPatients,
    deletePatient,
    upsertPatient,
  }
}

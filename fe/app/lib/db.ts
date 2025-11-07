import Dexie, { type Table } from 'dexie'
import type { Patient } from '~/features/patients/types'

export class HospitalDatabase extends Dexie {
  patients!: Table<Patient, string>

  constructor() {
    super('hospitalDB')

    // Version 1: Initial schema following INSTRUCTIONS.md pattern
    this.version(1).stores({
      patients: 'id, nama, synced, updatedAt',
    })

    // Version 2: Add deleted field for tracking deletions
    this.version(2).stores({
      patients: 'id, nama, synced, deleted, updatedAt',
    })
  }
}

// Singleton instance
export const db = new HospitalDatabase()

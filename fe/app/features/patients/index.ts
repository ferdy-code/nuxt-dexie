export * from './types'

// Main composable - combines API, Dexie, and sync functionality
export { usePatient } from './composables/usePatient'

// Specialized composables - use these for specific needs
export { usePatientApi } from './composables/api/usePatientApi'
export { usePatientDexie } from './composables/dexie/usePatientDexie'
export { usePatientSync } from './composables/sync/usePatientSync'
export type * from './types'

// Legacy - kept for backward compatibility, prefer usePatient instead
// export { usePatients } from './composables/usePatients'

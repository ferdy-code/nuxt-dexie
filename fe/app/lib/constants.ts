export const API_ENDPOINTS = {
  PATIENTS: '/api/patients',
} as const

export const SYNC_STATUS = {
  IDLE: 'idle',
  SYNCING: 'syncing',
  SUCCESS: 'success',
  ERROR: 'error',
} as const

export const SYNC_ACTIONS = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
} as const

export type SyncStatus = typeof SYNC_STATUS[keyof typeof SYNC_STATUS]
export type SyncAction = typeof SYNC_ACTIONS[keyof typeof SYNC_ACTIONS]

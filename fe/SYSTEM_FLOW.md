# System Flow Documentation - Frontend

> Dokumentasi alur sistem aplikasi frontend untuk Nuxt 4 dengan offline-first architecture

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Data Flow](#data-flow)
4. [Feature: Patients Management](#feature-patients-management)
5. [Offline/Online Sync](#offlineonline-sync)
6. [API Layer](#api-layer)
7. [State Management](#state-management)

---

## Overview

Aplikasi ini adalah aplikasi hospital management system yang dibangun dengan:
- **Framework**: Nuxt 4
- **UI Library**: Nuxt UI
- **Database Local**: Dexie (IndexedDB wrapper)
- **HTTP Client**: ofetch
- **Architecture**: Feature-based, Offline-first

### Key Features
- ✅ Offline-first: Data disimpan di IndexedDB terlebih dahulu
- ✅ Auto-sync: Sinkronisasi otomatis saat online
- ✅ Pagination: Server-side pagination dengan filter
- ✅ Real-time updates: Live query menggunakan Dexie

---

## Architecture

### Folder Structure

```
app/
├── pages/                    # Auto-routing pages
│   ├── index.vue            # Dashboard
│   └── patients/
│       └── index.vue        # Patient list page
│
├── features/                # Feature-based modules
│   └── patients/
│       ├── composables/
│       │   ├── api/
│       │   │   └── usePatientApi.ts      # Pure API calls
│       │   ├── sync/
│       │   │   └── usePatientSync.ts     # Sync logic
│       │   └── usePatient.ts             # Combined logic
│       ├── sync.ts                        # Sync registration
│       ├── types.ts                       # TypeScript types
│       └── index.ts                       # Feature exports
│
├── lib/                     # Shared utilities
│   ├── db.ts               # Dexie database schema
│   ├── ofetch.ts           # API client configuration
│   ├── sync-core.ts        # Generic sync functions
│   └── utils.ts            # Helper functions
│
├── composables/             # Global composables
│   ├── useSync.ts          # Global sync orchestrator
│   └── useNetwork.ts       # Network status detector
│
└── components/              # Vue components
    └── PatientFormModal.vue # Patient form modal
```

### Architecture Principles

1. **Feature-based**: Kode dikelompokkan berdasarkan fitur, bukan tipe file
2. **Composable-first**: Logic reusable menggunakan composables
3. **Separation of Concerns**: API, Sync, dan UI logic terpisah
4. **Offline-first**: Data lokal sebagai single source of truth

---

## Data Flow

### 1. Create Patient Flow

```
User Action (Form Submit)
    ↓
usePatient.create()
    ↓
Generate Local ID (temp ID)
    ↓
Save to IndexedDB (synced: 0)
    ↓
Check if Online?
    ├─ Yes → Try Sync Immediately
    │         ├─ Success → Update IndexedDB (synced: 1, server ID)
    │         └─ Failed → Keep synced: 0 (will retry later)
    └─ No → Keep synced: 0 (will sync when online)
    ↓
UI Updates Automatically (Dexie liveQuery)
```

### 2. Update Patient Flow

```
User Action (Edit Submit)
    ↓
usePatient.update(id, data)
    ↓
Update IndexedDB (synced: 0, updatedAt: now)
    ↓
Check if Online?
    ├─ Yes → Try Sync Immediately
    │         ├─ Success → Update IndexedDB (synced: 1)
    │         └─ Failed → Keep synced: 0
    └─ No → Keep synced: 0
    ↓
UI Updates Automatically (Dexie liveQuery)
```

### 3. Delete Patient Flow

```
User Action (Delete Confirm)
    ↓
usePatient.remove(id)
    ↓
Mark as Deleted (deleted: 1, synced: 0)
    ↓
Check if Online?
    ├─ Yes → Try Sync Immediately
    │         ├─ Success → Delete from Server
    │         │            └─ Actually Delete from IndexedDB
    │         └─ Failed → Keep deleted: 1, synced: 0
    └─ No → Keep deleted: 1, synced: 0
    ↓
UI Updates Automatically (Dexie liveQuery filters deleted records)
```

### 4. Sync Flow (Manual or Auto)

```
User Clicks "Sync" or Auto-trigger
    ↓
useSync.syncAll()
    ↓
syncPatients()
    ↓
┌─────────────────────────────────────┐
│ PUSH Phase (Local → Server)        │
├─────────────────────────────────────┤
│ 1. Get unsynced records (synced=0) │
│ 2. For each record:                 │
│    ├─ If deleted=1 → DELETE to API  │
│    │   └─ Success → Delete from DB  │
│    └─ Else → POST to API (upsert)   │
│        └─ Success → Update DB       │
│            (synced=1, server data)  │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ PULL Phase (Server → Local)        │
├─────────────────────────────────────┤
│ 1. Check lastSync from localStorage│
│    ├─ No lastSync? → Fetch ALL      │
│    └─ Has lastSync? → Fetch Updated │
│        (updatedAfter=lastSync)      │
│ 2. For each server record:          │
│    └─ If newer than local → Update  │
│        IndexedDB (synced=1)         │
│ 3. Save new lastSync timestamp      │
└─────────────────────────────────────┘
    ↓
UI Updates Automatically (Dexie liveQuery)
```

### 5. Pagination Flow (Online Mode)

```
User Opens Patient Page
    ↓
Check if Online?
    ├─ Yes → Fetch from Server with Pagination
    │         └─ usePatientApi.fetchPatientsWithPagination()
    │              ├─ Params: page, limit, search_name, search_created_at
    │              └─ Response: {data: [], pagination: {...}}
    │         └─ Display Server Data with Pagination Controls
    │
    └─ No → Load from IndexedDB
           └─ Display Local Data (no pagination)
```

User Changes Filter/Page/Limit
    ↓
Update Query Params (URL)
    ↓
Fetch from Server with New Params
    ↓
Update Display

---

## Feature: Patients Management

### Components & Composables

#### 1. `usePatientApi` (Pure API Layer)

**Location**: `app/features/patients/composables/api/usePatientApi.ts`

**Responsibilities**:
- Pure HTTP requests
- No offline/sync logic
- No state management

**Functions**:
```typescript
fetchPatients()                        // Get all patients (no pagination)
fetchPatientsWithPagination(params)    // Get patients with pagination
fetchPatientById(id)                   // Get single patient
fetchUpdatedPatients(updatedAfter)     // Get patients updated after date
createPatient(data)                    // POST new patient
updatePatient(id, data)                // PUT update patient
deletePatient(id)                      // DELETE patient
upsertPatient(patient)                 // POST upsert (for sync)
```

#### 2. `usePatientSync` (Sync Logic)

**Location**: `app/features/patients/composables/sync/usePatientSync.ts`

**Responsibilities**:
- Handle offline/online synchronization
- Push unsynced changes to server
- Pull updated records from server
- Manage sync timestamps

**Functions**:
```typescript
pushUnsynced()          // Push local changes to server
pullAll()               // Pull all records (initial sync)
pullUpdated(lastSync)   // Pull records updated since lastSync
sync()                  // Full sync (push + pull)
forceFullSync()         // Clear lastSync and fetch all
getUnsyncedCount()      // Count unsynced records
hasUnsyncedChanges()    // Check if has unsynced changes
```

**Sync Logic**:
1. **Push first**: Send local changes to server
2. **Then pull**: Get server updates
3. **Smart pull**:
   - First sync (no lastSync) → fetch ALL
   - Subsequent syncs → fetch only UPDATED

#### 3. `usePatient` (Combined Logic)

**Location**: `app/features/patients/composables/usePatient.ts`

**Responsibilities**:
- Main interface for patient operations
- Combines API and sync functionality
- Manages loading/error states
- Provides reactive patient list (liveQuery)

**Functions**:
```typescript
loadPatients()       // Load from IndexedDB
sync()               // Sync with server
fullSync()           // Force full sync
create(data)         // Create patient (offline-first)
update(id, data)     // Update patient (offline-first)
remove(id)           // Delete patient (offline-first)
getById(id)          // Get single patient
search(query)        // Search patients locally
```

**State**:
```typescript
patients    // Reactive array (liveQuery)
loading     // Loading state
error       // Error message
```

### Page Component

#### `pages/patients/index.vue`

**Responsibilities**:
- Display patient list
- Handle user interactions
- Manage filters and pagination
- Switch between online/offline modes

**Key Features**:
1. **Dual Mode**:
   - Online: Fetch from server with pagination
   - Offline: Load from IndexedDB (no pagination)

2. **Filters**:
   - Search by name
   - Filter by created date
   - Page limit selector (5, 10, 20, 50, 100)

3. **Pagination** (Online only):
   - Page navigation
   - Dynamic limit selection
   - URL query params sync

4. **Real-time Updates**:
   - Dexie liveQuery for local data
   - Automatic UI refresh on data changes

**Component Structure**:
```vue
<template>
  - Header (title, back button, add button)
  - Network status (online/offline indicator)
  - Sync button
  - Filters (search, date, limit)
  - Patient list (cards)
  - Pagination controls (online only)
  - Patient form modal
</template>

<script setup>
  - Composables: usePatient, usePatientApi, useSync, useNetwork
  - State: search, pagination, modal
  - Computed: filteredPatients, displayedPatients
  - Functions: fetch, sync, create, update, delete
  - Watchers: filters, page, limit, online status
</script>
```

---

## Offline/Online Sync

### IndexedDB Schema

**Database**: `hospitalDB`

**Table**: `patients`

```typescript
{
  id: string,              // Primary key
  nama: string,
  tanggalLahir: string,
  jenisKelamin: 'Laki-laki' | 'Perempuan',
  alamat: string,
  noTelepon: string,
  email?: string,
  golonganDarah?: string,
  riwayatPenyakit?: string,
  synced: number,          // 0 = unsynced, 1 = synced
  deleted?: number,        // 0 = active, 1 = deleted (soft delete)
  updatedAt: string        // ISO timestamp
}
```

**Indexes**:
- `id` (primary)
- `nama`
- `synced`
- `deleted`
- `updatedAt`

### Sync Strategy

#### 1. Offline-First Approach

**Principle**: IndexedDB adalah single source of truth untuk UI

```
User Action → IndexedDB (immediate) → UI Update (automatic)
                    ↓
            Try sync if online
                    ↓
            Update IndexedDB with server response
                    ↓
            UI Update (automatic)
```

#### 2. Conflict Resolution

**Strategy**: Last-Write-Wins (LWW)

- Server record lebih baru (`updatedAt`) → Update local
- Local record lebih baru → Keep local (akan di-push saat sync)

#### 3. Sync Triggers

1. **Manual**: User clicks "Sync" button
2. **Auto on Create/Update/Delete**: Immediate sync if online
3. **Auto on Network Online**: When network status changes to online
4. **On Page Load**: If online and no local data

#### 4. Sync State Management

**localStorage**: `lastPatientsSync`
- Stores last successful sync timestamp
- Used for incremental sync (fetch only updated records)
- Cleared on force full sync

---

## API Layer

### ofetch Configuration

**Location**: `app/lib/ofetch.ts`

```typescript
export const api = ofetch.create({
  baseURL: config.public.apiBase,  // From nuxt.config.ts

  onRequest({ options }) {
    // Add auth headers here if needed
  },

  onResponseError({ response }) {
    console.error('API Error:', response.status, response._data)
  }
})
```

### API Response Format

**Standard Response**:
```typescript
{
  success: boolean,
  message?: string,
  data?: T
}
```

**Paginated Response**:
```typescript
{
  success: boolean,
  data: T[],
  pagination: {
    page: number,
    limit: number,
    total: number,
    totalPages: number,
    hasNextPage: boolean,
    hasPrevPage: boolean
  }
}
```

### API Endpoints

| Method | Endpoint | Description | Params |
|--------|----------|-------------|--------|
| GET | `/api/patients` | Get all patients | - |
| GET | `/api/patients?page=1&limit=10` | Get paginated patients | page, limit, search_name, search_created_at |
| GET | `/api/patients?updatedAfter=2024-01-01` | Get updated patients | updatedAfter |
| GET | `/api/patients/:id` | Get single patient | - |
| POST | `/api/patients` | Create/upsert patient | body: Patient data |
| PUT | `/api/patients/:id` | Update patient | body: Partial patient data |
| DELETE | `/api/patients/:id` | Delete patient | - |

---

## State Management

### Reactive State with Dexie liveQuery

**Pattern**: Observable → Reactive ref

```typescript
// In usePatient composable
const patients = ref<Patient[]>([])

if (process.client) {
  const observable = liveQuery(() =>
    db.patients.filter(p => !p.deleted || p.deleted === 0).toArray()
  )

  observable.subscribe({
    next: (data) => {
      patients.value = data  // Automatic UI update
    },
    error: (err) => {
      console.error('Error loading patients:', err)
    }
  })
}
```

**Benefits**:
- Automatic updates when IndexedDB changes
- No manual state management
- Filters applied at database level (performance)

### Component State

**Local State**:
- Form states (modal, inputs)
- UI states (loading, error)
- Filter states (search, pagination)

**Computed State**:
- Filtered lists
- Derived data
- Conditional displays

**Watchers**:
- Filter changes → Fetch new data
- Page changes → Update URL
- Online status → Trigger sync

---

## Best Practices

### 1. Error Handling

```typescript
async function create(data: CreatePatientInput) {
  try {
    // Save to IndexedDB first (always succeeds)
    await db.patients.add(newPatient)

    // Try to sync if online
    if (navigator.onLine) {
      try {
        await syncPatients()
      } catch (err) {
        // Don't throw - data is already saved locally
        console.error('Failed to sync immediately:', err)
      }
    }
  } catch (err) {
    // Only throw if IndexedDB fails
    throw err
  }
}
```

### 2. Loading States

```typescript
// Show loading only when appropriate
async function sync() {
  loading.value = true
  try {
    await syncPatients()
  } finally {
    loading.value = false  // Always reset
  }
}
```

### 3. Network Detection

```typescript
// Use useNetwork composable
const { isOnline } = useNetwork()

// Conditional behavior
if (isOnline.value) {
  await fetchFromServer()
} else {
  loadFromLocal()
}
```

### 4. Type Safety

```typescript
// Define interfaces for all data structures
export interface Patient {
  id: string
  nama: string
  // ... other fields
}

export interface CreatePatientInput {
  nama: string
  // ... required fields only
}
```

---

## Future Enhancements

### Planned Features

1. **Conflict Resolution UI**: Show conflicts to user when server data differs
2. **Batch Sync**: Sync multiple records in single request
3. **Background Sync**: Use Service Worker for background sync
4. **Optimistic Updates**: Update UI before server confirmation
5. **Undo/Redo**: Track changes for undo functionality
6. **Real-time Sync**: WebSocket for real-time updates
7. **Multi-device Sync**: Handle sync across multiple devices

### Performance Optimizations

1. **Virtual Scrolling**: For large patient lists
2. **Lazy Loading**: Load images and heavy data on demand
3. **Debounced Search**: Reduce API calls on search
4. **Cached Queries**: Cache frequently accessed data
5. **Indexed Search**: Use IndexedDB indexes for faster search

---

## Troubleshooting

### Common Issues

#### 1. Data Not Syncing

**Check**:
- Network status (online?)
- Console errors
- `synced` field in IndexedDB (should be 0 for unsynced)
- localStorage `lastPatientsSync` timestamp

**Fix**:
```javascript
// Force full sync
const { fullSync } = usePatient()
await fullSync()
```

#### 2. Duplicate Records

**Cause**: Sync conflict or multiple creates

**Fix**:
- Check `id` generation (should be unique)
- Verify server upsert logic
- Clear IndexedDB and re-sync

#### 3. Pagination Not Working

**Check**:
- Online status (pagination only works online)
- API response format
- Query parameters in URL

**Debug**:
```javascript
console.log('Online:', isOnline.value)
console.log('Pagination Info:', paginationInfo.value)
console.log('Current Page:', currentPage.value)
```

---

## Conclusion

This system provides a robust offline-first architecture with:
- ✅ Seamless offline/online experience
- ✅ Automatic synchronization
- ✅ Type-safe API layer
- ✅ Reactive UI updates
- ✅ Clean separation of concerns
- ✅ Scalable feature-based structure

For questions or contributions, refer to the codebase comments and type definitions.

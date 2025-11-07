1. Prinsip Desain Folder

| Prinsip                 | Penjelasan                                                                 |
| ----------------------- | -------------------------------------------------------------------------- |
| 🧩 **Feature-based**    | Semua file dikelompokkan berdasarkan fitur, bukan tipe file                |
| 🧠 **Composable-first** | Logic reusable disimpan di `composables/` tiap feature                     |
| 🔁 **Sync modular**     | Setiap feature punya `sync.ts` sendiri, register di global sync            |
| 💾 **Shared layer**     | Folder `lib/` hanya berisi hal generik seperti `db`, `ofetch`, dan `utils` |
| 🧱 **Decoupled pages**  | Routing tetap otomatis (`pages/`) tapi isinya import feature module        |

2. Struktur Folder Utama (Recommended for Nuxt 4)
app/
├── pages/
│   ├── index.vue
│   ├── patients/
│   │   └── index.vue
│   ├── drugs/
│   │   └── index.vue
│   ├── reports/
│   │   └── index.vue
│   └── settings/
│       └── index.vue
│
├── features/
│   ├── auth/
│   │   ├── composables/
│   │   │   └── useAuth.ts
│   │   ├── api/
│   │   │   └── login.ts
│   │   └── types.ts
│   │
│   ├── patients/
│   │   ├── composables/
│   │   │   ├── usePatients.ts     ← ambil & sync data pasien
│   │   │   └── usePatientForm.ts  ← form & validation pasien
│   │   ├── api/
│   │   │   ├── getPatients.ts
│   │   │   └── postPatient.ts
│   │   ├── sync.ts                ← register sync config per fitur
│   │   └── types.ts
|   |   └── index.ts                ← export semua fitur
│   │
│   ├── drugs/
│   │   ├── composables/
│   │   │   └── useDrugs.ts
│   │   ├── api/
│   │   │   └── getDrugs.ts
│   │   ├── sync.ts
│   │   └── types.ts
│   │
│   ├── reports/
│   │   ├── composables/
│   │   │   └── useReports.ts
│   │   ├── api/
│   │   │   └── getReports.ts
│   │   ├── sync.ts
│   │   └── types.ts
│   │
│   └── settings/
│       ├── composables/
│       │   └── useSettings.ts
│       ├── api/
│       │   └── getSettings.ts
│       ├── sync.ts
│       └── types.ts
│
├── lib/
│   ├── db.ts             ← Dexie init & schema
│   ├── ofetch.ts         ← wrapper untuk API call (baseURL, interceptors)
│   ├── sync-core.ts      ← base sync engine (push/pull shared logic)
│   ├── utils.ts          ← helper global
│   └── constants.ts
│
├── composables/
│   ├── useSync.ts        ← orchestrator yang manggil semua sync.ts per feature
│   └── useNetwork.ts     ← detect online/offline
│
├── types/
│   └── global.d.ts
│
└── assets/
    ├── css/
    ├── icons/
    └── images/

3. Penjelasan Tiap Bagian
🧠 lib/db.ts

Tempat semua definisi tabel Dexie untuk semua fitur:
import Dexie from 'dexie'

export const db = new Dexie('hospitalDB')

db.version(1).stores({
  patients: 'id, name, synced, updatedAt',
  drugs: 'id, name, synced, updatedAt',
  reports: 'id, title, synced, updatedAt',
  settings: 'id, key, value, synced, updatedAt',
})

🔁 lib/sync-core.ts

Berisi logika umum push/pull, digunakan oleh semua fitur:

export async function pushUnsynced(store, endpoint) {
  const unsynced = await store.where('synced').equals(false).toArray()
  for (const item of unsynced) {
    const { id: tempId, ...payload } = item
    const res = await $fetch(endpoint, { method: 'POST', body: payload })
    await store.delete(tempId)
    await store.add({ ...res, synced: true })
  }
}

export async function pullUpdated(store, endpoint, lastSync) {
  const data = await $fetch(endpoint, { query: { updatedAfter: lastSync } })
  for (const record of data) {
    const local = await store.get(record.id)
    if (!local || new Date(record.updatedAt) > new Date(local.updatedAt)) {
      await store.put({ ...record, synced: true })
    }
  }
}

🧩 features/patients/sync.ts

Setiap feature hanya perlu daftar endpoint & handler-nya:

import { db } from '~/lib/db'
import { pushUnsynced, pullUpdated } from '~/lib/sync-core'

export async function syncPatients() {
  await pushUnsynced(db.patients, '/api/patients')
  await pullUpdated(db.patients, '/api/patients', '2025-01-01T00:00:00Z')
}

🧩 composables/useSync.ts

Tempat sinkronisasi semua fitur sekaligus:

import { syncPatients } from '~/features/patients/sync'
import { syncDrugs } from '~/features/drugs/sync'
import { syncReports } from '~/features/reports/sync'
import { syncSettings } from '~/features/settings/sync'

export function useSync() {
  const syncAll = async () => {
    await syncPatients()
    await syncDrugs()
    await syncReports()
    await syncSettings()
  }

  if (process.client) {
    window.addEventListener('online', syncAll)
  }

  return { syncAll }
}

4. Manfaat Struktur Ini

| Keuntungan                 | Penjelasan                                        |
| -------------------------- | ------------------------------------------------- |
| ✅ **Modular per feature**  | Tiap fitur bisa dikembangkan tanpa ganggu lainnya |
| 🧠 **Sync mudah dikelola** | Semua fitur punya file `sync.ts` sendiri          |
| 💾 **Offline-ready**       | IndexedDB schema tetap centralized                |
| 🔁 **Scalable**            | Tambah fitur baru cukup tambah 1 folder           |
| 🧩 **Reusable logic**      | Semua sync logic shared via `lib/sync-core.ts`    |
| 🔒 **Clear separation**    | UI, logic, dan data dipisah dengan jelas          |

5. Tambah Fitur Baru? Gampang

Misal mau nambah fitur appointments:

Buat folder:
features/appointments/{api, composables, sync.ts, types.ts}

Tambah tabel di db.ts

Tambah syncAppointments() di features/appointments/sync.ts

Register ke useSync.ts

💡 Tidak perlu ubah kode fitur lain sama sekali.
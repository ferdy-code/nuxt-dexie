# Patient Management System

Full-stack patient management system dengan dukungan offline-first.

## 🏗️ Architecture

```
app2/
├── be/          # Backend API (Bun + Hono)
└── fe/          # Frontend (Nuxt 3 + IndexedDB)
```

## ⚡ Quick Start

### 1. Start Backend API

```bash
cd be
bun install        # if not already installed
bun run dev
```

Backend akan berjalan di `http://localhost:4000`

### 2. Start Frontend

Buka terminal baru:

```bash
cd fe
bun install        # if not already installed
bun run dev
```

Frontend akan berjalan di `http://localhost:3000`

### 3. Open Application

Buka browser dan akses: `http://localhost:3000`

## 📁 Project Structure

### Backend (`be/`)

- **Framework**: Bun + Hono
- **Storage**: In-memory (untuk development)
- **Port**: 4000

Features:
- ✅ RESTful API CRUD untuk pasien
- ✅ CORS enabled
- ✅ TypeScript
- ✅ Validation

[Lihat dokumentasi lengkap →](./be/README.md)

### Frontend (`fe/`)

- **Framework**: Nuxt 3
- **UI**: Nuxt UI + Tailwind CSS
- **Storage**: IndexedDB (Dexie)
- **Architecture**: Feature-based (sesuai INSTRUCTIONS.md)
- **Port**: 3000

Features:
- ✅ CRUD operations dengan offline support
- ✅ Auto-sync saat online
- ✅ Network status detection
- ✅ Real-time updates dengan live queries
- ✅ Search & filter
- ✅ Responsive design

[Lihat dokumentasi lengkap →](./fe/README.md)

## 🎯 Features

### 1. Patient CRUD Operations
- Create: Tambah pasien baru
- Read: Lihat daftar & detail pasien
- Update: Edit data pasien
- Delete: Hapus data pasien

### 2. Offline-First Architecture
- Semua operasi disimpan ke IndexedDB terlebih dahulu
- Perubahan di-queue untuk sinkronisasi
- Auto-sync saat koneksi kembali
- Bekerja penuh tanpa internet

### 3. Data Sync
- Real-time sync status
- Pending changes counter
- Auto-sync setiap 2 menit
- Manual sync button
- Sync on network reconnect

### 4. Network Detection
- Online/offline indicator
- Disable server actions saat offline
- Auto-retry saat online kembali

## 📊 Data Model

```typescript
Patient {
  id: string
  nama: string
  tanggalLahir: string
  jenisKelamin: 'Laki-laki' | 'Perempuan'
  alamat: string
  noTelepon: string
  email?: string
  golonganDarah?: string
  riwayatPenyakit?: string
  createdAt: string
  updatedAt: string
}
```

## 🔄 Sync Flow

```
User Action
    ↓
Save to IndexedDB (Immediate)
    ↓
Add to Sync Queue
    ↓
[If Online] Sync to Server
    ↓
Update IndexedDB with Server Response
    ↓
Mark as Synced in Queue
```

## 🧪 Testing

### Backend Tests

```bash
cd be

# Run automated tests
bun run test

# Or use curl/HTTP client
# See be/api-test.http or be/test-api.sh
```

### Frontend Testing

1. Open `http://localhost:3000`
2. Test CRUD operations:
   - Klik "Tambah Pasien" untuk create
   - Klik card pasien untuk view
   - Klik "Edit" untuk update
   - Klik "Hapus" untuk delete
3. Test offline mode:
   - Open DevTools → Network tab
   - Set to "Offline"
   - Try CRUD operations (should work)
   - Set back to "Online"
   - Data should sync automatically

## 🗂️ Frontend Architecture

Mengikuti prinsip dari `fe/INSTRUCTIONS.md`:

### Prinsip Desain

| Prinsip | Implementasi |
|---------|-------------|
| 🧩 Feature-based | Semua file di `features/patients/` |
| 🧠 Composable-first | `usePatients()` untuk logic reusable |
| 🔁 Sync modular | `patients/sync.ts` terintegrasi dengan sync engine |
| 💾 Shared layer | `lib/` untuk db, ofetch, sync-core, utils |
| 🧱 Decoupled pages | Pages hanya import & gunakan feature modules |

### Folder Structure

```
fe/app/
├── features/patients/     # Patient feature module
│   ├── api/              # API calls
│   ├── composables/      # usePatients
│   ├── sync.ts           # Sync config
│   ├── types.ts          # Types
│   └── index.ts          # Exports
├── lib/                  # Shared utilities
│   ├── db.ts             # IndexedDB setup
│   ├── ofetch.ts         # API wrapper
│   ├── sync-core.ts      # Sync engine
│   └── utils.ts          # Helpers
├── composables/          # Global composables
│   ├── useSync.ts        # Sync orchestrator
│   └── useNetwork.ts     # Network detection
├── components/           # UI components
├── pages/               # Nuxt pages
└── app.vue              # Root component
```

## 🔧 Development

### Add New Feature

Contoh: Tambah fitur "Appointments"

1. Create feature structure:
```bash
mkdir -p fe/app/features/appointments/{api,composables}
```

2. Create files:
```
appointments/
├── api/
│   ├── getAppointments.ts
│   └── postAppointment.ts
├── composables/
│   └── useAppointments.ts
├── sync.ts
├── types.ts
└── index.ts
```

3. Add table to `lib/db.ts`:
```typescript
appointments!: Table<Appointment, string>
```

4. Register sync in `composables/useSync.ts`

5. Create page in `pages/appointments/`

## 🐛 Troubleshooting

### Port sudah digunakan

Jika port 4000 atau 3000 sudah digunakan:

**Backend (4000):**
- Edit `be/src/index.ts` → ubah `port`
- Update `fe/.env` → `NUXT_PUBLIC_API_BASE`

**Frontend (3000):**
- Set env: `PORT=3001 bun run dev`

### Data tidak muncul

1. Cek backend running: `curl http://localhost:4000/api/patients`
2. Cek browser console untuk errors
3. Cek IndexedDB di DevTools → Application → Storage
4. Force sync dengan tombol "Sinkronkan Data"

### Offline mode tidak bekerja

1. Clear IndexedDB: DevTools → Application → IndexedDB → Delete
2. Reload page
3. Sync data dari server

## 📝 API Documentation

### Endpoints

```
GET    /api/patients      - Get all patients
GET    /api/patients/:id  - Get patient by ID
POST   /api/patients      - Create patient
PUT    /api/patients/:id  - Update patient
DELETE /api/patients/:id  - Delete patient
```

### Example Request

```bash
# Get all patients
curl http://localhost:4000/api/patients

# Create patient
curl -X POST http://localhost:4000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "John Doe",
    "tanggalLahir": "1990-01-01",
    "jenisKelamin": "Laki-laki",
    "alamat": "Jakarta",
    "noTelepon": "081234567890"
  }'
```

## 🚀 Production

### Build Backend

```bash
cd be
bun run start
```

### Build Frontend

```bash
cd fe
bun run build
bun run preview
```

## 📚 Tech Stack

### Backend
- Bun - JavaScript runtime
- Hono - Web framework
- TypeScript - Type safety

### Frontend
- Nuxt 3 - Vue framework
- Dexie.js - IndexedDB wrapper
- Nuxt UI - UI components
- Tailwind CSS - Styling
- TypeScript - Type safety

## 🎨 Screenshots

### Dashboard
![Dashboard](docs/screenshot-dashboard.png)

### Patient List
![Patient List](docs/screenshot-patients.png)

### Add/Edit Patient
![Add Patient](docs/screenshot-form.png)

## 📄 License

ISC

## 🤝 Contributing

1. Fork the project
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

# Patient Management Frontend

Sistem manajemen data pasien dengan dukungan offline-first menggunakan Nuxt 3 dan IndexedDB.

## Features

- ✅ CRUD operasi untuk data pasien
- 💾 Offline-first dengan IndexedDB (Dexie)
- 🔄 Auto-sync saat online
- 📱 Responsive design dengan Nuxt UI
- 🎨 Modern UI dengan Tailwind CSS
- 🌐 Network status detection
- 📊 Real-time sync status

## Tech Stack

- **Nuxt 3** - Vue framework
- **Dexie.js** - IndexedDB wrapper
- **Nuxt UI** - UI components
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling

## Project Structure

```
app/
├── features/           # Feature-based architecture
│   └── patients/
│       ├── api/        # API calls
│       ├── composables/# Composables (usePatients)
│       ├── sync.ts     # Sync logic
│       ├── types.ts    # TypeScript types
│       └── index.ts    # Feature exports
│
├── lib/                # Shared utilities
│   ├── db.ts           # Dexie database setup
│   ├── ofetch.ts       # API wrapper
│   ├── sync-core.ts    # Sync engine
│   ├── utils.ts        # Helper functions
│   └── constants.ts    # Constants
│
├── composables/        # Global composables
│   ├── useSync.ts      # Sync orchestrator
│   └── useNetwork.ts   # Network detection
│
├── components/         # Vue components
│   └── PatientFormModal.vue
│
└── pages/              # Nuxt pages
    ├── index.vue       # Dashboard
    └── patients/
        └── index.vue   # Patient list & CRUD
```

## Setup

### 1. Install Dependencies

```bash
bun install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and set the API base URL:

```env
NUXT_PUBLIC_API_BASE=http://localhost:4000
```

### 3. Start Backend API

Make sure the backend is running on port 4000:

```bash
cd ../be
bun run dev
```

### 4. Start Development Server

```bash
bun run dev
```

The app will be available at `http://localhost:3000`

## Available Scripts

- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run generate` - Generate static site
- `bun run preview` - Preview production build

## How It Works

### Offline-First Architecture

1. **Local-First Operations**: All CRUD operations save to IndexedDB first
2. **Sync Queue**: Changes are queued for server synchronization
3. **Auto Sync**: When online, changes automatically sync to server
4. **Conflict Resolution**: Server data takes precedence during sync

### Sync Flow

```
User Action → Save to IndexedDB → Add to Sync Queue → Sync to Server (if online)
```

### Network Detection

- Detects online/offline status
- Shows network status indicator
- Automatically triggers sync when coming back online
- Disables server-dependent actions when offline

## Key Features Explained

### 1. Patient Management

- Create, read, update, delete patients
- Search and filter functionality
- Detailed patient information including:
  - Personal data (name, DOB, gender)
  - Contact info (phone, email, address)
  - Medical data (blood type, medical history)

### 2. Offline Support

- Works completely offline
- All data stored in IndexedDB
- Changes synced when connection restored
- Pending sync count display

### 3. Real-time Updates

- Live queries from IndexedDB
- Reactive UI updates
- Sync status indicators
- Last sync timestamp

## API Integration

The frontend integrates with the backend API:

### Endpoints Used

- `GET /api/patients` - Fetch all patients
- `GET /api/patients/:id` - Fetch single patient
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### API Wrapper

Uses `ofetch` for API calls with:
- Automatic base URL configuration
- Error handling
- Request/response interceptors

## IndexedDB Schema

```typescript
PatientManagementDB
├── patients        // Patient records
│   └── indexes: id, nama, tanggalLahir, jenisKelamin, createdAt, updatedAt
└── syncQueue       // Pending sync operations
    └── indexes: id, table, action, recordId, timestamp, synced
```

## Development Tips

### Adding New Features

Follow the feature-based structure:

1. Create `features/new-feature/` directory
2. Add `api/`, `composables/`, `sync.ts`, `types.ts`
3. Register sync in `composables/useSync.ts`
4. Add table to `lib/db.ts`
5. Create page in `pages/`

### Debugging

```javascript
// Check IndexedDB in browser DevTools
// Application → Storage → IndexedDB → PatientManagementDB

// Monitor sync queue
import { db } from '~/lib/db'
const queue = await db.syncQueue.toArray()
console.log(queue)

// Check sync status
const { pendingCount, status } = useSync()
console.log({ pendingCount, status })
```

## Production Build

```bash
# Build for production
bun run build

# Preview production build
bun run preview

# Generate static site
bun run generate
```

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Full support

Requires IndexedDB support (available in all modern browsers).

## Troubleshooting

### Sync Issues

1. Check backend is running
2. Verify API base URL in `.env`
3. Check browser console for errors
4. Inspect sync queue in IndexedDB

### Data Not Showing

1. Force sync with sync button
2. Check IndexedDB in DevTools
3. Clear IndexedDB and re-sync
4. Check network tab for API errors

### Offline Mode Not Working

1. Test with DevTools offline mode
2. Check service worker registration
3. Verify IndexedDB is enabled
4. Check browser compatibility

## Contributing

This project follows the feature-based architecture pattern from INSTRUCTIONS.md.

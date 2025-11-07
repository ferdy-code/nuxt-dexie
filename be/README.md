# Patient API - RESTful CRUD

RESTful API for managing patient data using Bun and Hono framework.

## Features

- Create, Read, Update, Delete (CRUD) operations for patient data
- In-memory data storage
- CORS enabled
- TypeScript support
- Fast runtime with Bun

## Installation

```bash
bun install
```

## Running the Server

Development mode (with auto-reload):
```bash
bun run dev
```

Production mode:
```bash
bun run start
```

The server will run on `http://localhost:4000`

## API Endpoints

### Get All Patients
```
GET /api/patients
```

Response:
```json
{
  "success": true,
  "data": [...],
  "total": 2
}
```

### Get Patient by ID
```
GET /api/patients/:id
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "1",
    "nama": "Ahmad Wijaya",
    "tanggalLahir": "1990-05-15",
    "jenisKelamin": "Laki-laki",
    "alamat": "Jl. Merdeka No. 123, Jakarta",
    "noTelepon": "081234567890",
    "email": "ahmad.wijaya@email.com",
    "golonganDarah": "A",
    "riwayatPenyakit": "Diabetes",
    "createdAt": "2025-11-03T...",
    "updatedAt": "2025-11-03T..."
  }
}
```

### Create New Patient
```
POST /api/patients
Content-Type: application/json
```

Request body:
```json
{
  "nama": "John Doe",
  "tanggalLahir": "1995-03-10",
  "jenisKelamin": "Laki-laki",
  "alamat": "Jl. Example No. 789",
  "noTelepon": "081234567890",
  "email": "john.doe@email.com",
  "golonganDarah": "O",
  "riwayatPenyakit": "None"
}
```

Required fields:
- `nama` (string)
- `tanggalLahir` (string, format: YYYY-MM-DD)
- `jenisKelamin` (string, 'Laki-laki' | 'Perempuan')
- `alamat` (string)
- `noTelepon` (string)

Optional fields:
- `email` (string)
- `golonganDarah` (string)
- `riwayatPenyakit` (string)

### Update Patient
```
PUT /api/patients/:id
Content-Type: application/json
```

Request body (all fields optional):
```json
{
  "nama": "Updated Name",
  "alamat": "New Address"
}
```

### Delete Patient
```
DELETE /api/patients/:id
```

Response:
```json
{
  "success": true,
  "message": "Patient deleted successfully",
  "data": {...}
}
```

## Testing the API

### Option 1: Using the Automated Test Script (Recommended)
Run the comprehensive test suite:
```bash
bun run test
```

This will execute `test-api.ts` which tests all CRUD operations automatically.

### Option 2: Using HTTP Client File (VS Code REST Client)
Open `api-test.http` in VS Code with the REST Client extension installed. Click "Send Request" above any test case to execute it.

### Option 3: Using Bash Script
Run the bash test script:
```bash
bash test-api.sh
```

### Option 4: Manual Testing with cURL

#### Get all patients
```bash
curl http://localhost:4000/api/patients
```

#### Get patient by ID
```bash
curl http://localhost:4000/api/patients/1
```

#### Create new patient
```bash
curl -X POST http://localhost:4000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "Test Patient",
    "tanggalLahir": "2000-01-01",
    "jenisKelamin": "Laki-laki",
    "alamat": "Test Address",
    "noTelepon": "081234567890"
  }'
```

#### Update patient
```bash
curl -X PUT http://localhost:4000/api/patients/1 \
  -H "Content-Type: application/json" \
  -d '{
    "alamat": "Updated Address"
  }'
```

#### Delete patient
```bash
curl -X DELETE http://localhost:4000/api/patients/1
```

## Project Structure

```
be/
├── src/
│   ├── index.ts      # Main server file with routes
│   └── types.ts      # TypeScript interfaces
├── api-test.http     # HTTP client test file (REST Client)
├── test-api.ts       # Automated test script (Bun)
├── test-api.sh       # Bash test script (curl)
├── package.json      # Project dependencies
├── tsconfig.json     # TypeScript configuration
├── .gitignore        # Git ignore rules
└── README.md         # Documentation
```

## Data Model

### Patient
```typescript
{
  id: string;
  nama: string;
  tanggalLahir: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  alamat: string;
  noTelepon: string;
  email?: string;
  golonganDarah?: string;
  riwayatPenyakit?: string;
  createdAt: string;
  updatedAt: string;
}
```

## Technologies Used

- **Bun**: Fast JavaScript runtime
- **Hono**: Lightweight web framework
- **TypeScript**: Type-safe development

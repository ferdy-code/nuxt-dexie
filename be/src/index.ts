import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Patient, CreatePatientInput, UpdatePatientInput } from "./types";

const app = new Hono();

// Enable CORS
app.use("/*", cors());

// In-memory data storage
let patients: Patient[] = [
  {
    id: "1",
    nama: "Ahmad Wijaya",
    tanggalLahir: "1990-05-15",
    jenisKelamin: "Laki-laki",
    alamat: "Jl. Merdeka No. 123, Jakarta",
    noTelepon: "081234567890",
    email: "ahmad.wijaya@email.com",
    golonganDarah: "A",
    riwayatPenyakit: "Diabetes",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    nama: "Siti Nurhaliza",
    tanggalLahir: "1985-08-22",
    jenisKelamin: "Perempuan",
    alamat: "Jl. Sudirman No. 456, Bandung",
    noTelepon: "081298765432",
    email: "siti.nurhaliza@email.com",
    golonganDarah: "B",
    riwayatPenyakit: "Hipertensi",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    nama: "Budi Santoso",
    tanggalLahir: "1992-03-10",
    jenisKelamin: "Laki-laki",
    alamat: "Jl. Gatot Subroto No. 789, Surabaya",
    noTelepon: "081345678901",
    email: "budi.santoso@email.com",
    golonganDarah: "O",
    riwayatPenyakit: "Asma",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    nama: "Dewi Kartika",
    tanggalLahir: "1988-11-25",
    jenisKelamin: "Perempuan",
    alamat: "Jl. Diponegoro No. 234, Yogyakarta",
    noTelepon: "081456789012",
    email: "dewi.kartika@email.com",
    golonganDarah: "AB",
    riwayatPenyakit: "Kolesterol Tinggi",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "5",
    nama: "Rudi Hartono",
    tanggalLahir: "1995-07-18",
    jenisKelamin: "Laki-laki",
    alamat: "Jl. Ahmad Yani No. 567, Semarang",
    noTelepon: "081567890123",
    email: "rudi.hartono@email.com",
    golonganDarah: "A",
    riwayatPenyakit: "Tidak Ada",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "6",
    nama: "Maya Anggraini",
    tanggalLahir: "1993-09-05",
    jenisKelamin: "Perempuan",
    alamat: "Jl. Pemuda No. 890, Malang",
    noTelepon: "081678901234",
    email: "maya.anggraini@email.com",
    golonganDarah: "B",
    riwayatPenyakit: "Maag Kronis",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "7",
    nama: "Andi Firmansyah",
    tanggalLahir: "1987-12-30",
    jenisKelamin: "Laki-laki",
    alamat: "Jl. Pahlawan No. 345, Medan",
    noTelepon: "081789012345",
    email: "andi.firmansyah@email.com",
    golonganDarah: "O",
    riwayatPenyakit: "Ginjal",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "8",
    nama: "Rina Marlina",
    tanggalLahir: "1991-04-14",
    jenisKelamin: "Perempuan",
    alamat: "Jl. Veteran No. 678, Palembang",
    noTelepon: "081890123456",
    email: "rina.marlina@email.com",
    golonganDarah: "A",
    riwayatPenyakit: "Anemia",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "9",
    nama: "Hendra Kusuma",
    tanggalLahir: "1989-06-20",
    jenisKelamin: "Laki-laki",
    alamat: "Jl. Proklamasi No. 901, Makassar",
    noTelepon: "081901234567",
    email: "hendra.kusuma@email.com",
    golonganDarah: "AB",
    riwayatPenyakit: "Jantung",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "10",
    nama: "Lestari Wijayanti",
    tanggalLahir: "1994-02-28",
    jenisKelamin: "Perempuan",
    alamat: "Jl. Kartini No. 123, Denpasar",
    noTelepon: "081012345678",
    email: "lestari.wijayanti@email.com",
    golonganDarah: "B",
    riwayatPenyakit: "Migrain",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Helper function to generate unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Root endpoint
app.get("/", (c) => {
  return c.json({
    message: "Patient API - RESTful CRUD Operations",
    endpoints: {
      "GET /api/patients": "Get all patients",
      "GET /api/patients/:id": "Get patient by ID",
      "POST /api/patients": "Create new patient",
      "PUT /api/patients/:id": "Update patient by ID",
      "DELETE /api/patients/:id": "Delete patient by ID",
    },
  });
});

// GET all patients with filtering and pagination
app.get("/api/patients", (c) => {
  // Get query parameters
  const searchName = c.req.query("search_name");
  const searchCreatedAt = c.req.query("search_created_at");
  const page = parseInt(c.req.query("page") || "1");
  const limit = parseInt(c.req.query("limit") || "10");

  // Filter patients
  let filteredPatients = [...patients];

  // Filter by name (case-insensitive partial match)
  if (searchName) {
    filteredPatients = filteredPatients.filter((p) =>
      p.nama.toLowerCase().includes(searchName.toLowerCase())
    );
  }

  // Filter by created date (exact date match - YYYY-MM-DD)
  if (searchCreatedAt) {
    filteredPatients = filteredPatients.filter((p) => {
      const patientDate = new Date(p.createdAt).toISOString().split("T")[0];
      return patientDate === searchCreatedAt;
    });
  }

  // Calculate pagination
  const total = filteredPatients.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  // Get paginated results
  const paginatedPatients = filteredPatients.slice(startIndex, endIndex);

  return c.json({
    success: true,
    data: paginatedPatients,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

// GET patient by ID
app.get("/api/patients/:id", (c) => {
  const id = c.req.param("id");
  const patient = patients.find((p) => p.id === id);

  if (!patient) {
    return c.json(
      {
        success: false,
        message: `Patient with ID ${id} not found`,
      },
      404
    );
  }

  return c.json({
    success: true,
    data: patient,
  });
});

// POST create new patient
app.post("/api/patients", async (c) => {
  const body: CreatePatientInput = await c.req.json();
  if (body.id) {
    try {
      // Validation
      if (
        !body.nama ||
        !body.tanggalLahir ||
        !body.jenisKelamin ||
        !body.alamat ||
        !body.noTelepon
      ) {
        return c.json(
          {
            success: false,
            message:
              "Missing required fields: nama, tanggalLahir, jenisKelamin, alamat, noTelepon",
          },
          400
        );
      }

      const patientIndex = patients.findIndex((p) => p.id === body.id);

      const updatedPatient: Patient = {
        ...patients[patientIndex],
        ...body,
        id: body.id, // Ensure ID doesn't change
        updatedAt: new Date().toISOString(),
      };

      patients[patientIndex] = updatedPatient;

      return c.json({
        success: true,
        message: "Patient updated successfully",
        data: updatedPatient,
      });
    } catch (error) {
      return c.json(
        {
          success: false,
          message: "Invalid JSON body",
          error: error,
        },
        400
      );
    }
  } else {
    try {
      // Validation
      if (
        !body.nama ||
        !body.tanggalLahir ||
        !body.jenisKelamin ||
        !body.alamat ||
        !body.noTelepon
      ) {
        return c.json(
          {
            success: false,
            message:
              "Missing required fields: nama, tanggalLahir, jenisKelamin, alamat, noTelepon",
          },
          400
        );
      }

      const newPatient: Patient = {
        ...body,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      patients.push(newPatient);

      return c.json({
        success: true,
        message: "Patient created successfully",
        data: newPatient,
      });
    } catch (error) {
      return c.json(
        {
          success: false,
          message: "Invalid JSON body",
          error: error,
        },
        400
      );
    }
  }
});

// PUT update patient by ID
app.put("/api/patients/:id", async (c) => {
  const id = c.req.param("id");
  const patientIndex = patients.findIndex((p) => p.id === id);

  if (patientIndex === -1) {
    return c.json(
      {
        success: false,
        message: `Patient with ID ${id} not found`,
      },
      404
    );
  }

  try {
    const body: UpdatePatientInput = await c.req.json();

    const updatedPatient: Patient = {
      ...patients[patientIndex],
      ...body,
      id: id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    patients[patientIndex] = updatedPatient;

    return c.json({
      success: true,
      message: "Patient updated successfully",
      data: updatedPatient,
    });
  } catch (error) {
    return c.json(
      {
        success: false,
        message: "Invalid JSON body",
      },
      400
    );
  }
});

// DELETE patient by ID
app.delete("/api/patients/:id", (c) => {
  const id = c.req.param("id");
  const patientIndex = patients.findIndex((p) => p.id === id);

  if (patientIndex === -1) {
    return c.json(
      {
        success: false,
        message: `Patient with ID ${id} not found`,
      },
      404
    );
  }

  const deletedPatient = patients[patientIndex];
  patients.splice(patientIndex, 1);

  return c.json({
    success: true,
    message: "Patient deleted successfully",
    data: deletedPatient,
  });
});

// Start server
const port = process.env.PORT || 4000;
console.log(`Server is running on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};

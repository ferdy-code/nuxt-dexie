export interface Patient {
  id: string;
  nama: string;
  tanggalLahir: string;
  jenisKelamin: "Laki-laki" | "Perempuan";
  alamat: string;
  noTelepon: string;
  email?: string;
  golonganDarah?: string;
  riwayatPenyakit?: string;
  synced: number; // 0 = not synced, 1 = synced
  deleted?: number; // 0 = not deleted, 1 = deleted (for sync tracking)
  updatedAt: string;
}

export interface CreatePatientInput {
  nama: string;
  tanggalLahir: string;
  jenisKelamin: "Laki-laki" | "Perempuan";
  alamat: string;
  noTelepon: string;
  email?: string;
  golonganDarah?: string;
  riwayatPenyakit?: string;
}

export interface UpdatePatientInput {
  nama?: string;
  tanggalLahir?: string;
  jenisKelamin?: "Laki-laki" | "Perempuan";
  alamat?: string;
  noTelepon?: string;
  email?: string;
  golonganDarah?: string;
  riwayatPenyakit?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  total?: number;
}

/**
 * Pagination options for local queries
 */
export interface PaginateOptions {
  page?: number;
  limit?: number;
  sortBy?: keyof Patient;
  sortOrder?: "asc" | "desc";
  search?: string;
  filterGender?: "Laki-laki" | "Perempuan";
  filterCreatedAt?: string; // Filter by created/updated date (YYYY-MM-DD format)
}

/**
 * Pagination result matching server response format
 */
export interface PaginateResult {
  data: Patient[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface GetPatientsParams {
  search_name?: string
  search_created_at?: string
  page?: number
  limit?: number
  synced?: boolean
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}
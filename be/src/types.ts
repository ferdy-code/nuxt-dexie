export interface Patient {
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

export interface CreatePatientInput extends Patient {
  nama: string;
  tanggalLahir: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  alamat: string;
  noTelepon: string;
  email?: string;
  golonganDarah?: string;
  riwayatPenyakit?: string;
}

export interface UpdatePatientInput {
  nama?: string;
  tanggalLahir?: string;
  jenisKelamin?: 'Laki-laki' | 'Perempuan';
  alamat?: string;
  noTelepon?: string;
  email?: string;
  golonganDarah?: string;
  riwayatPenyakit?: string;
}

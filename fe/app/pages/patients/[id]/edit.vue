<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="loadingPatient" class="text-center py-12">
        <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin mx-auto mb-4" />
        <p class="text-gray-600">Memuat data pasien...</p>
      </div>

      <!-- Not Found State -->
      <div v-else-if="!patient" class="text-center py-12">
        <UIcon name="i-heroicons-exclamation-triangle" class="w-16 h-16 text-error-500 mx-auto mb-4" />
        <p class="text-gray-600 text-lg mb-4">Pasien tidak ditemukan</p>
        <UButton to="/patients" color="primary">
          Kembali ke Daftar Pasien
        </UButton>
      </div>

      <!-- Form -->
      <template v-else>
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-4">
            <UButton
              to="/patients"
              color="neutral"
              icon="i-heroicons-arrow-left"
              size="sm"
            >
              Kembali
            </UButton>
          </div>
          <h1 class="text-3xl font-bold text-gray-900">Edit Pasien</h1>
          <p class="text-gray-600 mt-1">Perbarui informasi pasien {{ patient.nama }}</p>
        </div>

        <!-- Form Card -->
        <UCard>
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <!-- Nama -->
            <UFormField label="Nama Lengkap" required>
              <UInput
                v-model="form.nama"
                placeholder="Masukkan nama lengkap"
                :disabled="loading"
                size="lg"
              />
            </UFormField>

            <!-- Tanggal Lahir & Jenis Kelamin -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UFormField label="Tanggal Lahir" required>
                <UInput
                  v-model="form.tanggalLahir"
                  type="date"
                  :disabled="loading"
                  size="lg"
                />
              </UFormField>

              <UFormField label="Jenis Kelamin" required>
                <USelect
                  v-model="form.jenisKelamin"
                  value-key="value"
                  :items="genderOptions"
                  :disabled="loading"
                  size="lg"
                />
              </UFormField>
            </div>

            <!-- Telepon & Email -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UFormField label="No. Telepon" required>
                <UInput
                  v-model="form.noTelepon"
                  placeholder="08123456789"
                  :disabled="loading"
                  size="lg"
                />
              </UFormField>

              <UFormField label="Email">
                <UInput
                  v-model="form.email"
                  type="email"
                  placeholder="email@example.com"
                  :disabled="loading"
                  size="lg"
                />
              </UFormField>
            </div>

            <!-- Alamat -->
            <UFormField label="Alamat" required>
              <UTextarea
                v-model="form.alamat"
                placeholder="Masukkan alamat lengkap"
                :rows="3"
                :disabled="loading"
                size="lg"
              />
            </UFormField>

            <!-- Golongan Darah & Riwayat Penyakit -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UFormField label="Golongan Darah">
                <USelect
                  v-model="form.golonganDarah"
                  value-key="value"
                  :items="bloodTypeOptions"
                  :disabled="loading"
                  size="lg"
                />
              </UFormField>

              <UFormField label="Riwayat Penyakit">
                <UInput
                  v-model="form.riwayatPenyakit"
                  placeholder="Contoh: Diabetes"
                  :disabled="loading"
                  size="lg"
                />
              </UFormField>
            </div>

            <!-- Error Message -->
            <UAlert
              v-if="error"
              color="error"
              icon="i-heroicons-exclamation-triangle"
              :title="error"
              :close-button="{ icon: 'i-heroicons-x-mark', color: 'red', variant: 'link' }"
              @close="error = null"
            />

            <!-- Actions -->
            <div class="flex justify-end gap-3 pt-4 border-t">
              <UButton
                type="button"
                color="neutral"
                @click="handleCancel"
                :disabled="loading"
                size="lg"
              >
                Batal
              </UButton>
              <UButton
                type="submit"
                color="primary"
                :loading="loading"
                :disabled="!isFormValid || loading"
                size="lg"
              >
                Simpan Perubahan
              </UButton>
            </div>
          </form>
        </UCard>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import type { Patient, CreatePatientInput } from '~/features/patients/types'

const router = useRouter()
const route = useRoute()
const { update, getById } = usePatient()

const patientId = route.params.id as string

const genderOptions = ref<SelectItem[]>([
  { label: 'Laki-laki', value: 'Laki-laki' },
  { label: 'Perempuan', value: 'Perempuan' },
])

const bloodTypeOptions = ref<SelectItem[]>([
  { label: 'A', value: 'A' },
  { label: 'B', value: 'B' },
  { label: 'AB', value: 'AB' },
  { label: 'O', value: 'O' },
])

const form = reactive<CreatePatientInput>({
  nama: '',
  tanggalLahir: '',
  jenisKelamin: 'Laki-laki',
  alamat: '',
  noTelepon: '',
  email: '',
  golonganDarah: 'A',
  riwayatPenyakit: '',
})

const loading = ref(false)
const loadingPatient = ref(true)
const error = ref<string | null>(null)
const patient = ref<Patient | null>(null)

const isFormValid = computed(() => {
  return (
    form.nama.trim() !== '' &&
    form.tanggalLahir !== '' &&
    form.alamat.trim() !== '' &&
    form.noTelepon.trim() !== ''
  )
})

function loadPatientData(patientData: Patient) {
  form.nama = patientData.nama
  form.tanggalLahir = patientData.tanggalLahir
  form.jenisKelamin = patientData.jenisKelamin
  form.alamat = patientData.alamat
  form.noTelepon = patientData.noTelepon
  form.email = patientData.email || ''
  form.golonganDarah = patientData.golonganDarah || 'A'
  form.riwayatPenyakit = patientData.riwayatPenyakit || ''
}

async function fetchPatient() {
  loadingPatient.value = true
  try {
    const data = await getById(patientId)
    if (data) {
      patient.value = data
      loadPatientData(data)
    } else {
      patient.value = null
    }
  } catch (err) {
    console.error('Failed to fetch patient:', err)
    patient.value = null
  } finally {
    loadingPatient.value = false
  }
}

async function handleSubmit() {
  if (!isFormValid.value || !patient.value || loading.value) return

  loading.value = true
  error.value = null

  try {
    // Clean up empty optional fields
    const data = {
      ...form,
      email: form.email || undefined,
      golonganDarah: form.golonganDarah || undefined,
      riwayatPenyakit: form.riwayatPenyakit || undefined,
    }

    await update(patient.value.id, data)
    console.log('Patient updated')

    // Navigate back to patients list
    router.push('/patients')
  } catch (err: any) {
    error.value = err.message || 'Terjadi kesalahan'
    console.error('Form submission error:', err)
  } finally {
    loading.value = false
  }
}

function handleCancel() {
  router.push('/patients')
}

// Fetch patient data on mount
onMounted(async () => {
  await fetchPatient()
})
</script>

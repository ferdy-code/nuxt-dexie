<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
        <h1 class="text-3xl font-bold text-gray-900">Tambah Pasien Baru</h1>
        <p class="text-gray-600 mt-1">Lengkapi form di bawah untuk menambahkan pasien baru</p>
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
              Tambah Pasien
            </UButton>
          </div>
        </form>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import type { CreatePatientInput } from '~/features/patients/types'

const router = useRouter()
const { create } = usePatient()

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
const error = ref<string | null>(null)

const isFormValid = computed(() => {
  return (
    form.nama.trim() !== '' &&
    form.tanggalLahir !== '' &&
    form.alamat.trim() !== '' &&
    form.noTelepon.trim() !== ''
  )
})

async function handleSubmit() {
  if (!isFormValid.value || loading.value) return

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

    await create(data)
    console.log('Patient created')
    // wait for 1 second before navigating to the list page
    await new Promise(resolve => setTimeout(resolve, 100))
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
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Data Pasien</h1>
          <p class="text-gray-600 mt-1">Kelola data pasien Anda</p>
        </div>
        <div class="flex gap-3">
          <UButton to="/" color="neutral" icon="i-heroicons-arrow-left">
            Kembali
          </UButton>
          <UButton
            to="/patients/create"
            color="primary"
            icon="i-heroicons-plus"
          >
            Tambah Pasien
          </UButton>
        </div>
      </div>

      <!-- Network & Sync Status -->
      <div class="mb-6 space-y-3">
        <UAlert
          :color="isOnline ? 'success' : 'error'"
          :icon="isOnline ? 'i-heroicons-wifi' : 'i-heroicons-wifi-slash'"
          :title="isOnline ? 'Online' : 'Offline'"
        />

        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="text-sm text-gray-600">
              Total: <span class="font-semibold">{{ currentPaginationInfo?.total || patients.length }}</span> pasien
              <span v-if="currentPaginationInfo">
                (Halaman {{ currentPaginationInfo.page }} dari {{ currentPaginationInfo.totalPages }})
              </span>
            </div>

            <!-- Unsynced indicator (offline mode) -->
            <UBadge
              v-if="!isOnline && unsyncedCount > 0"
              color="warning"
              variant="soft"
              size="sm"
            >
              {{ unsyncedCount }} belum tersinkron
            </UBadge>
          </div>

          <UButton
            @click="handleSync"
            size="sm"
            color="success"
            icon="i-heroicons-arrow-path"
            :loading="loading"
            :disabled="!isOnline"
          >
            Sync
          </UButton>
        </div>
      </div>

      <!-- Filters -->
      <div class="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="md:col-span-2">
          <UInput
            v-model="searchQuery"
            icon="i-heroicons-magnifying-glass"
            placeholder="Cari nama pasien..."
            size="lg"
          />
        </div>
        <div>
          <UInput
            v-model="searchCreatedAt"
            type="date"
            icon="i-heroicons-calendar"
            placeholder="Filter tanggal dibuat"
            size="lg"
          />
        </div>
        <div>
          <USelect
            v-model="pageLimit"
            :items="limitOptions"
            size="lg"
            icon="i-heroicons-list-bullet"
          />
        </div>
      </div>

      <!-- Patient List -->
      <div v-if="(loading || loadingServer) && displayedPatients.length === 0" class="text-center py-12">
        <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin mx-auto mb-4" />
        <p class="text-gray-600">Memuat data...</p>
      </div>

      <div v-else-if="displayedPatients.length === 0" class="text-center py-12">
        <UIcon name="i-heroicons-users" class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p class="text-gray-600 text-lg mb-2">
          {{ searchQuery || searchCreatedAt ? 'Tidak ada hasil' : 'Belum ada data pasien' }}
        </p>
        <p class="text-gray-500 text-sm mb-6">
          {{ searchQuery || searchCreatedAt ? 'Coba kata kunci lain' : 'Klik tombol Tambah Pasien untuk memulai' }}
        </p>
        <UButton
          v-if="!searchQuery && !searchCreatedAt"
          to="/patients/create"
          color="primary"
          icon="i-heroicons-plus"
        >
          Tambah Pasien Pertama
        </UButton>
      </div>

      <div v-else class="space-y-6">
        <!-- Loading overlay for server fetch -->
        <div v-if="loadingServer" class="relative">
          <div class="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-primary" />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <UCard
            v-for="patient in displayedPatients"
            :key="patient.id"
            class="hover:shadow-lg transition-shadow"
          >
            <template #header>
              <div class="flex items-start justify-between">
                <div>
                  <h3 class="font-semibold text-lg">{{ patient.nama }}</h3>
                  <p class="text-sm text-gray-500">ID: {{ patient.id.slice(0, 8) }}</p>
                </div>
                <UBadge
                  :color="patient.jenisKelamin === 'Laki-laki' ? 'info' : 'error'"
                >
                  {{ patient.jenisKelamin }}
                </UBadge>
              </div>
            </template>

            <div class="space-y-3">
              <div>
                <p class="text-xs text-gray-500">Tanggal Lahir</p>
                <p class="font-medium">{{ formatDate(patient.tanggalLahir) }}</p>
              </div>

              <div>
                <p class="text-xs text-gray-500">Telepon</p>
                <p class="font-medium">{{ patient.noTelepon }}</p>
              </div>

              <div v-if="patient.email">
                <p class="text-xs text-gray-500">Email</p>
                <p class="font-medium text-sm">{{ patient.email }}</p>
              </div>

              <div>
                <p class="text-xs text-gray-500">Alamat</p>
                <p class="text-sm">{{ patient.alamat }}</p>
              </div>

              <div v-if="patient.golonganDarah" class="flex items-center gap-2">
                <UBadge color="error" variant="soft">
                  Gol. Darah: {{ patient.golonganDarah }}
                </UBadge>
              </div>

              <div v-if="patient.riwayatPenyakit">
                <p class="text-xs text-gray-500">Riwayat Penyakit</p>
                <p class="text-sm">{{ patient.riwayatPenyakit }}</p>
              </div>
            </div>

            <template #footer>
              <div class="flex gap-2">
                <UButton
                  :to="`/patients/${patient.id}/edit`"
                  color="info"
                  variant="soft"
                  size="sm"
                  icon="i-heroicons-pencil"
                  block
                >
                  Edit
                </UButton>
                <UButton
                  @click="confirmDelete(patient)"
                  color="error"
                  variant="soft"
                  size="sm"
                  icon="i-heroicons-trash"
                  block
                >
                  Hapus
                </UButton>
              </div>
            </template>
          </UCard>
        </div>

        <!-- Pagination Controls -->
        <Pagination
          :current-page="currentPage"
          :pagination="currentPaginationInfo"
          :limit-options="limitOptions"
          item-label="pasien"
          @update:current-page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatDate } from '~/lib/utils'
import type { Patient, PaginatedResponse, PaginateResult } from '~/features/patients/types'
import { usePatientApi, usePatientDexie, usePatientSync } from '~/features/patients'

const { patients, loading, remove, getUnsyncedCount } = usePatient()
const { fetchPatients } = usePatientApi()
const { paginate } = usePatientDexie()
const { syncPatients } = usePatientSync()
const { isOnline } = useNetwork()
const route = useRoute()

const searchQuery = ref(route.query.search_name as string || '')
const searchCreatedAt = ref(route.query.search_created_at as string || '')
const currentPage = ref(parseInt(route.query.page as string || '1'))
const pageLimit = ref(parseInt(route.query.limit as string || '10'))
const paginationInfo = ref<PaginatedResponse<Patient[]>['pagination'] | null>(null)
const serverPatients = ref<Patient[]>([])
const loadingServer = ref(false)
const unsyncedCount = ref(0)

// Offline pagination state
const offlinePaginationResult = ref<PaginateResult | null>(null)

// Limit options for pagination
const limitOptions = ref([
  { label: '5 per halaman', value: 5 },
  { label: '10 per halaman', value: 10 },
  { label: '20 per halaman', value: 20 },
  { label: '50 per halaman', value: 50 },
  { label: '100 per halaman', value: 100 },
])

// Fetch offline paginated data
async function fetchOfflinePaginatedData() {
  try {
    const result = await paginate({
      page: currentPage.value,
      limit: pageLimit.value,
      search: searchQuery.value || undefined,
      filterCreatedAt: searchCreatedAt.value || undefined,
    })
    offlinePaginationResult.value = result
  } catch (error) {
    console.error('Failed to paginate offline data:', error)
  }
}

// Display: use server data if online, otherwise offline paginated data
const displayedPatients = computed(() => {
  return isOnline.value ? serverPatients.value : (offlinePaginationResult.value?.data || [])
})

// Get current pagination info (online or offline)
const currentPaginationInfo = computed(() => {
  return isOnline.value ? paginationInfo.value : offlinePaginationResult.value?.pagination
})

// Fetch patients from server with filters
async function fetchPatientsFromServer() {
  if (!isOnline.value) return

  loadingServer.value = true
  try {
    const response = await fetchPatients({
      search_name: searchQuery.value || undefined,
      search_created_at: searchCreatedAt.value || undefined,
      page: currentPage.value,
      limit: pageLimit.value,
    })

    serverPatients.value = response.data
    paginationInfo.value = response.pagination
  } catch (error) {
    console.error('Failed to fetch patients from server:', error)
  } finally {
    loadingServer.value = false
  }
}

// Watch for filter changes
watch([searchQuery, searchCreatedAt], () => {
  currentPage.value = 1 // Reset to first page on filter change
  if (isOnline.value) {
    fetchPatientsFromServer()
  } else {
    fetchOfflinePaginatedData()
  }
}, { deep: false })

// Watch for page changes
watch(currentPage, () => {
  if (isOnline.value) {
    fetchPatientsFromServer()
  } else {
    fetchOfflinePaginatedData()
  }
})

// Watch for limit changes
watch(pageLimit, () => {
  currentPage.value = 1 // Reset to first page on limit change
  if (isOnline.value) {
    fetchPatientsFromServer()
  } else {
    fetchOfflinePaginatedData()
  }
})

// Watch online status
watch(isOnline, async (newValue) => {
  if (newValue) {
    await waitForSync()
    await syncPatients()
    await fetchPatientsFromServer()
  } else {
    // Going offline - fetch offline paginated data
    await updateUnsyncedCount()
    await fetchOfflinePaginatedData()
  }
})

// Update unsynced count
async function updateUnsyncedCount() {
  try {
    unsyncedCount.value = await getUnsyncedCount()
  } catch (error) {
    console.error('Failed to get unsynced count:', error)
  }
}

// Watch patients for changes to update unsynced count and offline pagination
watch(patients, () => {
  if (!isOnline.value) {
    updateUnsyncedCount()
    fetchOfflinePaginatedData()
  }
}, { deep: true })

// Handle page change from pagination component
function handlePageChange(page: number) {
  const info = currentPaginationInfo.value
  if (page < 1 || (info && page > info.totalPages)) {
    return
  }
  currentPage.value = page
}

// Handle limit change from pagination component
function handleLimitChange(limit: number) {
  pageLimit.value = limit
}

async function handleSync() {
  try {
    await syncPatients()
    if (isOnline.value) {
      await fetchPatientsFromServer()
    }
  } catch (error) {
    console.error('Sync failed:', error)
  }
}

async function confirmDelete(patient: Patient) {
  if (confirm(`Yakin ingin menghapus data ${patient.nama}?`)) {
    try {
      await remove(patient.id)
      console.log('Patient deleted:', patient.id)

      // Refresh server data if online
      if (isOnline.value) {
        // Wait for sync to complete
        await waitForSync()
        await fetchPatientsFromServer()
      }
    } catch (error) {
      console.error('Delete failed:', error)
      alert('Gagal menghapus data')
    }
  }
}

// Wait for sync to complete
async function waitForSync(maxWait = 3000) {
  const startTime = Date.now()

  while (Date.now() - startTime < maxWait) {
    const count = await getUnsyncedCount()
    if (count === 0) {
      console.log('✅ Sync completed')
      return
    }
    // Wait 100ms before checking again
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  console.warn('⚠️ Sync timeout - fetching anyway')
}

// Load data on mount
onMounted(async () => {
  // If online, fetch from server with current filters
  if (isOnline.value) {
    await syncPatients()
    await fetchPatientsFromServer()
  } else {
    // If offline, fetch offline paginated data and update unsynced count
    await fetchOfflinePaginatedData()
    // get count
    await updateUnsyncedCount()
  }
  
  // if (patients.value.length > 0) {
  //   serverPatients.value = patients.value
  // }
  // Sync if we have an internet connection AND no local data yet
  // if (isOnline.value && patients.value.length === 0) {
  //   await fetchPatientsFromServer()
  // } else {
  //   serverPatients.value = patients.value
  // }
})
</script>

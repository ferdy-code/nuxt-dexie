<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p class="text-gray-600">Sistem manajemen data dengan dukungan offline-first</p>
      </div>

      <!-- Network Status -->
      <div class="mb-6">
        <UAlert
          :color="isOnline ? 'success' : 'warning'"
          :icon="isOnline ? 'i-heroicons-wifi' : 'i-heroicons-wifi-slash'"
          :title="isOnline ? 'Online' : 'Offline'"
          :description="isOnline ? 'Terhubung ke server' : 'Mode offline - perubahan akan disinkronkan saat online'"
        />
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Total Synced -->
        <UCard>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Total Synced</p>
              <p class="text-3xl font-bold text-green-600">{{ totalSynced }}</p>
              <p class="text-xs text-gray-500 mt-1">Across all features</p>
            </div>
            <div class="text-green-500">
              <UIcon name="i-heroicons-check-circle" class="w-12 h-12" />
            </div>
          </div>
        </UCard>

        <!-- Total Pending -->
        <UCard>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Total Pending</p>
              <p class="text-3xl font-bold text-yellow-600">{{ totalPending }}</p>
              <p class="text-xs text-gray-500 mt-1">Waiting to sync</p>
            </div>
            <div class="text-yellow-500">
              <UIcon name="i-heroicons-clock" class="w-12 h-12" />
            </div>
          </div>
        </UCard>

        <!-- Total Failed -->
        <UCard>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Total Failed</p>
              <p class="text-3xl font-bold text-red-600">{{ totalFailed }}</p>
              <p class="text-xs text-gray-500 mt-1">Sync errors</p>
            </div>
            <div class="text-red-500">
              <UIcon name="i-heroicons-exclamation-circle" class="w-12 h-12" />
            </div>
          </div>
        </UCard>
      </div>

      <!-- Features Table -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold">Features Sync Status</h2>
            <UButton
              @click="handleSyncAll"
              color="primary"
              icon="i-heroicons-arrow-path"
              :loading="isSyncingAll"
              :disabled="!isOnline || isSyncingAll"
            >
              Sync All Features
            </UButton>
          </div>
        </template>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Feature Name
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Synced
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pending
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Failed
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Sync
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="feature in features" :key="feature.name">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <UIcon :name="feature.icon" class="w-5 h-5 text-gray-400 mr-3" />
                    <div>
                      <div class="text-sm font-medium text-gray-900">{{ feature.label }}</div>
                      <div class="text-xs text-gray-500">{{ feature.description }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {{ feature.synced }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    {{ feature.pending }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {{ feature.failed }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ feature.lastSync ? formatDateTime(feature.lastSync) : 'Never' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <UButton
                    @click="handleSyncFeature(feature.name)"
                    color="primary"
                    variant="soft"
                    size="sm"
                    icon="i-heroicons-arrow-path"
                    :loading="syncingFeatures[feature.name]"
                    :disabled="!isOnline || syncingFeatures[feature.name]"
                  >
                    Sync
                  </UButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <template v-if="features.length === 0" #footer>
          <div class="text-center py-6 text-gray-500">
            No features available
          </div>
        </template>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatDateTime } from '~/lib/utils'
import { usePatientSync } from '~/features/patients'

const { patients } = usePatient()
const { syncPatients } = usePatientSync()
const { isOnline } = useNetwork()
const { syncAll, isSyncing } = useSync()

// Reactive sync states
const isSyncingAll = ref(false)
const syncingFeatures = reactive<Record<string, boolean>>({
  patients: false,
})

// Patient feature stats
const patientStats = computed(() => {
  const total = patients.value.length
  const pending = patients.value.filter(p => p.synced === 0).length
  const synced = total - pending
  const failed = 0 // We don't track failed syncs yet

  return { synced, pending, failed, total }
})

// Features list
const features = computed(() => [
  {
    name: 'patients',
    label: 'Patients',
    description: 'Patient data management',
    icon: 'i-heroicons-user-group',
    synced: patientStats.value.synced,
    pending: patientStats.value.pending,
    failed: patientStats.value.failed,
    lastSync: localStorage.getItem('lastPatientsSync') || null,
  },
  // Future features can be added here:
  // {
  //   name: 'drugs',
  //   label: 'Drugs',
  //   description: 'Drug inventory',
  //   icon: 'i-heroicons-beaker',
  //   synced: drugStats.value.synced,
  //   pending: drugStats.value.pending,
  //   failed: drugStats.value.failed,
  //   lastSync: localStorage.getItem('lastDrugsSync') || null,
  // },
])

// Total stats
const totalSynced = computed(() =>
  features.value.reduce((sum, f) => sum + f.synced, 0)
)

const totalPending = computed(() =>
  features.value.reduce((sum, f) => sum + f.pending, 0)
)

const totalFailed = computed(() =>
  features.value.reduce((sum, f) => sum + f.failed, 0)
)

// Sync all features
async function handleSyncAll() {
  if (!isOnline.value || isSyncingAll.value) return

  isSyncingAll.value = true
  try {
    await syncAll()
    console.log('✅ All features synced')
  } catch (error) {
    console.error('❌ Sync all failed:', error)
  } finally {
    isSyncingAll.value = false
  }
}

// Sync individual feature
async function handleSyncFeature(featureName: string) {
  if (!isOnline.value || syncingFeatures[featureName]) return

  syncingFeatures[featureName] = true
  try {
    switch (featureName) {
      case 'patients':
        await syncPatients()
        break
      // Add more features here:
      // case 'drugs':
      //   await syncDrugs()
      //   break
      default:
        console.warn(`Unknown feature: ${featureName}`)
    }
    console.log(`✅ ${featureName} synced`)
  } catch (error) {
    console.error(`❌ ${featureName} sync failed:`, error)
  } finally {
    syncingFeatures[featureName] = false
  }
}

// Auto-sync on mount if online
onMounted(async () => {
  if (isOnline.value) {
    await handleSyncAll()
  }
})
</script>

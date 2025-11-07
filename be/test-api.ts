// Simple API Test Script using Bun
// Run this with: bun run test-api.ts

const BASE_URL = 'http://localhost:4000';

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
  total?: number;
}

// Helper function to make requests
async function makeRequest(
  method: string,
  endpoint: string,
  body?: any
): Promise<void> {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`${method} ${endpoint}`);
  console.log('='.repeat(60));

  try {
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
      console.log('Request Body:', JSON.stringify(body, null, 2));
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();

    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
}

async function runTests() {
  console.log('\n🧪 Starting Patient API Tests...\n');
  console.log(`Base URL: ${BASE_URL}`);

  // Test 1: Get API Info
  await makeRequest('GET', '/');

  // Test 2: Get All Patients
  await makeRequest('GET', '/api/patients');

  // Test 3: Get Patient by ID
  await makeRequest('GET', '/api/patients/1');

  // Test 4: Create New Patient
  await makeRequest('POST', '/api/patients', {
    nama: 'Rudi Hermawan',
    tanggalLahir: '1993-08-25',
    jenisKelamin: 'Laki-laki',
    alamat: 'Jl. Kebon Jeruk No. 99, Jakarta Barat',
    noTelepon: '081234567892',
    email: 'rudi.h@email.com',
    golonganDarah: 'AB',
    riwayatPenyakit: 'Gastritis',
  });

  // Test 5: Create Patient with Minimal Fields
  await makeRequest('POST', '/api/patients', {
    nama: 'Linda Sari',
    tanggalLahir: '1998-12-10',
    jenisKelamin: 'Perempuan',
    alamat: 'Jl. Cendrawasih No. 55, Denpasar',
    noTelepon: '081345678902',
  });

  // Test 6: Get All Patients After Create
  await makeRequest('GET', '/api/patients');

  // Test 7: Update Patient
  await makeRequest('PUT', '/api/patients/1', {
    alamat: 'Jl. Merdeka No. 123, Jakarta Selatan (Updated)',
    email: 'ahmad.wijaya.updated@email.com',
  });

  // Test 8: Get Updated Patient
  await makeRequest('GET', '/api/patients/1');

  // Test 9: Error Test - Invalid Data
  await makeRequest('POST', '/api/patients', {
    nama: 'Invalid Patient',
    // Missing required fields
  });

  // Test 10: Error Test - Non-existent Patient
  await makeRequest('GET', '/api/patients/999');

  // Test 11: Error Test - Update Non-existent Patient
  await makeRequest('PUT', '/api/patients/999', {
    nama: 'Non Existent',
  });

  // Test 12: Delete Patient
  await makeRequest('DELETE', '/api/patients/2');

  // Test 13: Verify Deletion
  await makeRequest('GET', '/api/patients/2');

  // Test 14: Final - Get All Patients
  await makeRequest('GET', '/api/patients');

  console.log('\n' + '='.repeat(60));
  console.log('✅ All tests completed!');
  console.log('='.repeat(60) + '\n');
}

// Run the tests
runTests().catch(console.error);

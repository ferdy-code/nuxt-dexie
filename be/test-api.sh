#!/bin/bash

# Patient API Test Script
# Make sure the server is running on http://localhost:4000

BASE_URL="http://localhost:4000"

echo "=========================================="
echo "Testing Patient API"
echo "=========================================="
echo ""

# Test 1: Get API Info
echo "1. GET API Info (Root endpoint)"
echo "---"
curl -X GET $BASE_URL
echo -e "\n"

# Test 2: Get All Patients
echo "2. GET All Patients"
echo "---"
curl -X GET $BASE_URL/api/patients
echo -e "\n"

# Test 3: Get Patient by ID
echo "3. GET Patient by ID (ID: 1)"
echo "---"
curl -X GET $BASE_URL/api/patients/1
echo -e "\n"

# Test 4: Create New Patient
echo "4. POST Create New Patient"
echo "---"
curl -X POST $BASE_URL/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "Test Patient",
    "tanggalLahir": "1995-06-15",
    "jenisKelamin": "Laki-laki",
    "alamat": "Jl. Test No. 123",
    "noTelepon": "081234567890",
    "email": "test@email.com",
    "golonganDarah": "O",
    "riwayatPenyakit": "None"
  }'
echo -e "\n"

# Test 5: Get All Patients After Create
echo "5. GET All Patients After Create"
echo "---"
curl -X GET $BASE_URL/api/patients
echo -e "\n"

# Test 6: Update Patient (ID: 1)
echo "6. PUT Update Patient (ID: 1)"
echo "---"
curl -X PUT $BASE_URL/api/patients/1 \
  -H "Content-Type: application/json" \
  -d '{
    "alamat": "Jl. Merdeka No. 123, Jakarta Pusat (Updated)",
    "noTelepon": "081234567899"
  }'
echo -e "\n"

# Test 7: Delete Patient (ID: 2)
echo "7. DELETE Patient (ID: 2)"
echo "---"
curl -X DELETE $BASE_URL/api/patients/2
echo -e "\n"

# Test 8: Get All Patients After Delete
echo "8. GET All Patients After Delete"
echo "---"
curl -X GET $BASE_URL/api/patients
echo -e "\n"

# Test 9: Error Test - Get Non-existent Patient
echo "9. GET Non-existent Patient (ID: 999)"
echo "---"
curl -X GET $BASE_URL/api/patients/999
echo -e "\n"

# Test 10: Error Test - Create Patient with Missing Fields
echo "10. POST Create Patient with Missing Fields (Should Fail)"
echo "---"
curl -X POST $BASE_URL/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "Incomplete Patient"
  }'
echo -e "\n"

echo "=========================================="
echo "Testing Complete!"
echo "=========================================="

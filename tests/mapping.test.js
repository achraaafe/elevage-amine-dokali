// Test for farm settings mapping functions
// Tests: camelCase <-> snake_case conversion

function toDbFarmSettings(formData) {
  return {
    farm_name: formData.farmName,
    owner_name: formData.ownerName,
    location: formData.location,
    phone: formData.phone,
    registration_number: formData.registrationNumber,
    language: formData.language,
    currency: formData.currency,
    whatsapp_number: formData.whatsappNumber,
    whatsapp_enabled: formData.whatsappEnabled,
    whatsapp_daily_summary_time: formData.whatsappDailySummaryTime,
  };
}

function fromDbFarmSettings(dbSettings) {
  return {
    farmName: dbSettings.farm_name,
    ownerName: dbSettings.owner_name,
    location: dbSettings.location,
    phone: dbSettings.phone,
    registrationNumber: dbSettings.registration_number,
    language: dbSettings.language,
    currency: dbSettings.currency || 'MAD',
    whatsappNumber: dbSettings.whatsapp_number,
    whatsappEnabled: dbSettings.whatsapp_enabled,
    whatsappDailySummaryTime: dbSettings.whatsapp_daily_summary_time || '20:00',
  };
}

console.log('Testing farm settings mapping functions...\n');

// Test 1: toDbFarmSettings converts camelCase to snake_case
const formData = {
  farmName: 'Test Farm',
  ownerName: 'Test Owner',
  location: 'Test Location',
  phone: '+212 123456789',
  registrationNumber: 'TEST-123',
  language: 'fr',
  currency: 'MAD',
  whatsappNumber: '+212 987654321',
  whatsappEnabled: true,
  whatsappDailySummaryTime: '20:00',
};

const dbData = toDbFarmSettings(formData);
const test1 = dbData.farm_name === 'Test Farm' && 
              dbData.owner_name === 'Test Owner' &&
              dbData.registration_number === 'TEST-123' &&
              dbData.whatsapp_enabled === true;
console.log('Test 1 - toDbFarmSettings (camelCase -> snake_case):', test1 === true ? '✓ PASS' : '✗ FAIL');

// Test 2: fromDbFarmSettings converts snake_case to camelCase
const dbSettings = {
  farm_name: 'Test Farm',
  owner_name: 'Test Owner',
  location: 'Test Location',
  phone: '+212 123456789',
  registration_number: 'TEST-123',
  language: 'fr',
  currency: 'MAD',
  whatsapp_number: '+212 987654321',
  whatsapp_enabled: true,
  whatsapp_daily_summary_time: '20:00',
};

const mappedFormData = fromDbFarmSettings(dbSettings);
const test2 = mappedFormData.farmName === 'Test Farm' && 
              mappedFormData.ownerName === 'Test Owner' &&
              mappedFormData.registrationNumber === 'TEST-123' &&
              mappedFormData.whatsappEnabled === true;
console.log('Test 2 - fromDbFarmSettings (snake_case -> camelCase):', test2 === true ? '✓ PASS' : '✗ FAIL');

// Test 3: Round-trip conversion
const roundTrip = fromDbFarmSettings(toDbFarmSettings(formData));
const test3 = roundTrip.farmName === formData.farmName && 
              roundTrip.ownerName === formData.ownerName &&
              roundTrip.whatsappEnabled === formData.whatsappEnabled;
console.log('Test 3 - Round-trip conversion:', test3 === true ? '✓ PASS' : '✗ FAIL');

// Test 4: Default values in fromDbFarmSettings
const minimalDb = {
  farm_name: 'Minimal Farm',
  owner_name: 'Minimal Owner',
  location: 'Minimal Location',
  phone: '+212 111111111',
  registration_number: 'MIN-001',
  language: 'ar',
  whatsapp_enabled: false,
  whatsapp_daily_summary_time: undefined,
};

const withDefaults = fromDbFarmSettings(minimalDb);
const test4 = withDefaults.currency === 'MAD' && withDefaults.whatsappDailySummaryTime === '20:00';
console.log('Test 4 - Default values:', test4 === true ? '✓ PASS' : '✗ FAIL');

console.log('\nAll tests completed.');

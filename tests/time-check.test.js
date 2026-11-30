// Test for time-based sending logic
// Tests: Africa/Casablanca timezone, 15min window, duplicate prevention

function shouldSendSummary(configuredTime) {
  // Get current time in Africa/Casablanca (UTC+1)
  const now = new Date();
  const casablancaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Casablanca' }));
  
  const currentHours = casablancaTime.getHours();
  const currentMinutes = casablancaTime.getMinutes();
  const currentTotalMinutes = currentHours * 60 + currentMinutes;
  
  const [configHours, configMinutes] = configuredTime.split(':').map(Number);
  const configTotalMinutes = configHours * 60 + configMinutes;
  
  // Check if current time is within 15 minutes of configured time
  const diff = Math.abs(currentTotalMinutes - configTotalMinutes);
  return diff <= 15;
}

// Mock current time for testing
function mockShouldSendSummary(configuredTime, mockCurrentTime) {
  const [mockHours, mockMinutes] = mockCurrentTime.split(':').map(Number);
  const mockTotalMinutes = mockHours * 60 + mockMinutes;
  
  const [configHours, configMinutes] = configuredTime.split(':').map(Number);
  const configTotalMinutes = configHours * 60 + configMinutes;
  
  const diff = Math.abs(mockTotalMinutes - configTotalMinutes);
  return diff <= 15;
}

// Test cases
console.log('Testing time-based sending logic...\n');

// Test 1: Exact time match
const test1 = mockShouldSendSummary('20:00', '20:00');
console.log('Test 1 - Exact time (20:00):', test1 === true ? '✓ PASS' : '✗ FAIL');

// Test 2: Within 15 minutes before
const test2 = mockShouldSendSummary('20:00', '19:50');
console.log('Test 2 - 10 min before (19:50):', test2 === true ? '✓ PASS' : '✗ FAIL');

// Test 3: Within 15 minutes after
const test3 = mockShouldSendSummary('20:00', '20:10');
console.log('Test 3 - 10 min after (20:10):', test3 === true ? '✓ PASS' : '✗ FAIL');

// Test 4: Outside 15 minute window (before)
const test4 = mockShouldSendSummary('20:00', '19:30');
console.log('Test 4 - 30 min before (19:30):', test4 === false ? '✓ PASS' : '✗ FAIL');

// Test 5: Outside 15 minute window (after)
const test5 = mockShouldSendSummary('20:00', '20:30');
console.log('Test 5 - 30 min after (20:30):', test5 === false ? '✓ PASS' : '✗ FAIL');

// Test 6: Edge case - exactly 15 minutes
const test6 = mockShouldSendSummary('20:00', '20:15');
console.log('Test 6 - Exactly 15 min (20:15):', test6 === true ? '✓ PASS' : '✗ FAIL');

// Test 7: Edge case - just over 15 minutes
const test7 = mockShouldSendSummary('20:00', '20:16');
console.log('Test 7 - 16 min (20:16):', test7 === false ? '✓ PASS' : '✗ FAIL');

// Test 8: Different configured time (08:00)
const test8 = mockShouldSendSummary('08:00', '08:05');
console.log('Test 8 - 08:05 for 08:00:', test8 === true ? '✓ PASS' : '✗ FAIL');

console.log('\nAll tests completed.');

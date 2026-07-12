#!/usr/bin/env node
/**
 * Comprehensive Test Script for Purple Harmony
 * Tests all backend endpoints and features
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';
let testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

// Helper function to make HTTP requests
function makeRequest(path, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    
    req.end();
  });
}

// Test helper
async function test(name, fn) {
  try {
    await fn();
    testResults.passed++;
    testResults.tests.push({ name, status: '✅ PASS' });
    console.log(`✅ ${name}`);
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({ name, status: '❌ FAIL', error: error.message });
    console.log(`❌ ${name}: ${error.message}`);
  }
}

// Assertion helpers
function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message || `Expected ${expected}, got ${actual}`);
  }
}

// Main test suite
async function runTests() {
  console.log('\n🎵 Purple Harmony - Comprehensive Test Suite\n');
  console.log('='.repeat(60));
  console.log('\n📡 Testing Backend API...\n');

  let authToken = '';
  let testUserId = '';
  let testSongId = '';

  // ========================================
  // 1. Basic Health Checks
  // ========================================
  console.log('\n1️⃣  Basic Health Checks\n' + '-'.repeat(40));

  await test('Server is running', async () => {
    const res = await makeRequest('/');
    assertEqual(res.status, 200, 'Server should respond with 200');
    assert(res.data.message, 'Response should have a message');
  });

  // ========================================
  // 2. Authentication Tests
  // ========================================
  console.log('\n2️⃣  Authentication\n' + '-'.repeat(40));

  await test('Login with demo account', async () => {
    const res = await makeRequest('/api/auth/login', 'POST', {
      email: 'demo@example.com',
      password: 'password123'
    });
    assertEqual(res.status, 200, 'Login should succeed');
    assert(res.data.token, 'Should return JWT token');
    authToken = res.data.token;
    testUserId = res.data.user.id;
  });

  await test('Invalid login fails', async () => {
    const res = await makeRequest('/api/auth/login', 'POST', {
      email: 'wrong@example.com',
      password: 'wrongpass'
    });
    assert(res.status >= 400, 'Invalid login should fail');
  });

  // ========================================
  // 3. Songs API Tests
  // ========================================
  console.log('\n3️⃣  Songs API\n' + '-'.repeat(40));

  await test('Get all songs', async () => {
    const res = await makeRequest('/api/songs', 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should return songs');
    assert(Array.isArray(res.data), 'Should return array');
    assert(res.data.length > 0, 'Should have at least one song');
    testSongId = res.data[0].id;
  });

  await test('Get song by ID', async () => {
    const res = await makeRequest(`/api/songs/${testSongId}`, 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should return song');
    assertEqual(res.data.id, testSongId, 'Should return correct song');
  });

  await test('Search songs by title', async () => {
    const res = await makeRequest('/api/songs?search=odyssey', 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Search should work');
    assert(Array.isArray(res.data), 'Should return array');
  });

  await test('Stream audio file', async () => {
    return new Promise((resolve, reject) => {
      const url = `${BASE_URL}/api/songs/stream/${testSongId}`;
      http.get(url, (res) => {
        if (res.statusCode === 200) {
          assert(res.headers['content-type'] === 'audio/mpeg', 'Should be MP3');
          assert(res.headers['accept-ranges'] === 'bytes', 'Should support Range');
          let size = 0;
          res.on('data', (chunk) => size += chunk.length);
          res.on('end', () => {
            assert(size > 0, 'Should stream audio data');
            resolve();
          });
        } else {
          reject(new Error(`Stream failed with status ${res.statusCode}`));
        }
      }).on('error', reject);
    });
  });

  // ========================================
  // 4. Favorites Tests
  // ========================================
  console.log('\n4️⃣  Favorites\n' + '-'.repeat(40));

  await test('Get user favorites', async () => {
    const res = await makeRequest('/api/favorites', 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should return favorites');
    assert(Array.isArray(res.data), 'Should return array');
  });

  await test('Add song to favorites', async () => {
    const res = await makeRequest(`/api/favorites/${testSongId}`, 'POST', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assert(res.status === 200 || res.status === 201, 'Should add to favorites');
  });

  await test('Remove song from favorites', async () => {
    const res = await makeRequest(`/api/favorites/${testSongId}`, 'DELETE', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should remove from favorites');
  });

  // ========================================
  // 5. History Tests
  // ========================================
  console.log('\n5️⃣  History\n' + '-'.repeat(40));

  await test('Get play history', async () => {
    const res = await makeRequest('/api/history', 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should return history');
    assert(Array.isArray(res.data), 'Should return array');
  });

  await test('Add song to history', async () => {
    const res = await makeRequest(`/api/history/${testSongId}`, 'POST', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assert(res.status === 200 || res.status === 201, 'Should add to history');
  });

  // ========================================
  // 6. Playlists Tests
  // ========================================
  console.log('\n6️⃣  Playlists\n' + '-'.repeat(40));

  let testPlaylistId = '';

  await test('Get user playlists', async () => {
    const res = await makeRequest('/api/playlists', 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should return playlists');
    assert(Array.isArray(res.data), 'Should return array');
  });

  await test('Create new playlist', async () => {
    const res = await makeRequest('/api/playlists', 'POST', {
      name: 'Test Playlist',
      description: 'Created by test script'
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    assert(res.status === 200 || res.status === 201, 'Should create playlist');
    testPlaylistId = res.data.id;
  });

  await test('Add song to playlist', async () => {
    const res = await makeRequest(`/api/playlists/${testPlaylistId}/songs`, 'POST', {
      songId: testSongId
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    assert(res.status === 200 || res.status === 201, 'Should add song to playlist');
  });

  await test('Get playlist with songs', async () => {
    const res = await makeRequest(`/api/playlists/${testPlaylistId}`, 'GET', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should return playlist');
    assert(res.data.songs, 'Should include songs');
  });

  await test('Delete playlist', async () => {
    const res = await makeRequest(`/api/playlists/${testPlaylistId}`, 'DELETE', null, {
      'Authorization': `Bearer ${authToken}`
    });
    assertEqual(res.status, 200, 'Should delete playlist');
  });

  // ========================================
  // 7. JioSaavn API Tests
  // ========================================
  console.log('\n7️⃣  JioSaavn Integration\n' + '-'.repeat(40));

  await test('Search JioSaavn songs', async () => {
    const res = await makeRequest('/api/jiosaavn/search?q=biba&limit=5');
    assertEqual(res.status, 200, 'JioSaavn search should work');
    assert(res.data.results, 'Should have results');
    assert(Array.isArray(res.data.results), 'Results should be array');
  });

  await test('Get JioSaavn trending songs', async () => {
    const res = await makeRequest('/api/jiosaavn/trending?limit=5');
    assertEqual(res.status, 200, 'JioSaavn trending should work');
    assert(res.data.results, 'Should have results');
  });

  await test('Get JioSaavn song by ID', async () => {
    const res = await makeRequest('/api/jiosaavn/song/PIzj75J8');
    assertEqual(res.status, 200, 'Should get song details');
    assert(res.data.title, 'Should have title');
    assert(res.data.singers, 'Should have singers');
  });

  // ========================================
  // 8. AudioDB Tests
  // ========================================
  console.log('\n8️⃣  AudioDB Integration\n' + '-'.repeat(40));

  await test('Search AudioDB artist', async () => {
    const res = await makeRequest('/api/audiodb/artist/coldplay');
    assertEqual(res.status, 200, 'AudioDB artist search should work');
    assert(res.data.artists, 'Should have artists');
  });

  // ========================================
  // Test Results Summary
  // ========================================
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Test Results Summary\n');
  console.log(`Total Tests: ${testResults.passed + testResults.failed}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);

  if (testResults.failed > 0) {
    console.log('\n❌ Failed Tests:');
    testResults.tests
      .filter(t => t.status.includes('FAIL'))
      .forEach(t => {
        console.log(`   - ${t.name}`);
        console.log(`     Error: ${t.error}`);
      });
  }

  console.log('\n' + '='.repeat(60));
  
  if (testResults.failed === 0) {
    console.log('\n🎉 All tests passed! Your app is fully functional!\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.\n');
    process.exit(1);
  }
}

// Run the tests
runTests().catch(err => {
  console.error('\n💥 Test suite crashed:', err);
  process.exit(1);
});

const fetch = require('node-fetch');
const http = require('http');
const https = require('https');
const API = 'http://localhost:3000';

const httpAgent = new http.Agent({ keepAlive: true });
const httpsAgent = new https.Agent({ keepAlive: true });

const doFetch = (url, opts = {}) => {
  const parsed = new URL(url);
  const agent = parsed.protocol === 'http:' ? httpAgent : httpsAgent;
  return fetch(url, { ...opts, agent });
};

const email = process.argv[2] || 'admin@gmail.com';
const password = process.argv[3] || '1234';

(async () => {
  try {
    console.log('Logging in...');
    const loginRes = await doFetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const loginJson = await loginRes.json();
    if (!loginRes.ok) {
      console.error('Login failed', loginJson);
      httpAgent.destroy();
      httpsAgent.destroy();
      return process.exit(1);
    }
    const token = loginJson.token;
    console.log('Token retrieved.');

    // Skills list
    const skillsRes = await doFetch(`${API}/api/admin/skills`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const skills = await skillsRes.json();
    console.log('Skills count:', Array.isArray(skills) ? skills.length : 'unexpected');

    // Categories list
    const categoriesRes = await doFetch(`${API}/api/admin/categories`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const categories = await categoriesRes.json();
    console.log('Categories count:', Array.isArray(categories) ? categories.length : 'unexpected');

    // Create a category
    console.log('Creating test category...');
    const createRes = await doFetch(`${API}/api/admin/categories`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Smoke Test Category', description: 'Test desc' }),
    });
    const createJson = await createRes.json();
    console.log('Create response:', createRes.status, createJson);
    if (!createRes.ok) {
      throw new Error('Create category failed');
    }
    const catId = createJson.id;

    // Update category
    console.log('Updating test category...');
    const updateRes = await doFetch(`${API}/api/admin/categories/${catId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Smoke Test Category Updated', description: 'Updated' }),
    });
    console.log('Update status:', updateRes.status);
    if (!updateRes.ok) throw new Error('Update category failed');

    // Delete category
    console.log('Deleting test category...');
    const delRes = await doFetch(`${API}/api/admin/categories/${catId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('Delete status:', delRes.status);
    if (!delRes.ok) throw new Error('Delete category failed');

    // Search logs
    const logsRes = await doFetch(`${API}/api/admin/search-logs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const logs = await logsRes.json();
    console.log('Search logs count:', Array.isArray(logs) ? logs.length : 'unexpected');

    console.log('Data module smoke tests completed successfully.');

    // cleanup agents
    httpAgent.destroy();
    httpsAgent.destroy();
    setTimeout(() => process.exit(0), 200);
  } catch (err) {
    console.error('Error during data module smoke tests', err);
    httpAgent.destroy();
    httpsAgent.destroy();
    setTimeout(() => process.exit(2), 200);
  }
})();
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
      process.exit(1);
    }
    const token = loginJson.token;
    console.log('Token retrieved. Running skills list...');

    const listRes = await doFetch(`${API}/api/admin/skills`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const listJson = await listRes.json();
    console.log('Skills count:', Array.isArray(listJson) ? listJson.length : 'unexpected');

    console.log('Creating test skill...');
    const createRes = await doFetch(`${API}/api/admin/skills`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Smoke Test Skill', slug: 'smoke-test-skill', category: 'Test' }),
    });
    const createJson = await createRes.json();
    console.log('Create response:', createRes.status, createJson);
    if (!createRes.ok) process.exit(2);
    const id = createJson.id;

    console.log('Updating test skill...');
    const updateRes = await doFetch(`${API}/api/admin/skills/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Smoke Test Skill Updated', slug: 'smoke-test-skill-updated', category: 'Test' }),
    });
    console.log('Update status:', updateRes.status);

    console.log('Deleting test skill...');
    const delRes = await doFetch(`${API}/api/admin/skills/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('Delete status:', delRes.status);

    console.log('Smoke tests completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error during smoke tests', err);
    // destroy agents before exit
    httpAgent.destroy();
    httpsAgent.destroy();
    // small delay so handles close cleanly on Windows
    setTimeout(() => process.exit(5), 200);
  }
})();

// ensure agents are destroyed on normal exit too
process.on('beforeExit', () => {
  httpAgent.destroy();
  httpsAgent.destroy();
});
const fetch = require('node-fetch');
const http = require('http');
const https = require('https');

const API = 'http://localhost:3000';
const email = process.argv[2] || 'admin@gmail.com';
const password = process.argv[3] || '1234';

const httpAgent = new http.Agent({ keepAlive: true });
const httpsAgent = new https.Agent({ keepAlive: true });

const doFetch = (url, opts = {}) => {
  const parsed = new URL(url);
  const agent = parsed.protocol === 'http:' ? httpAgent : httpsAgent;
  return fetch(url, { ...opts, agent });
};

const requestJson = async (path, token) => {
  const res = await doFetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`${path} failed with ${res.status}: ${JSON.stringify(data)}`);
  }
  return data;
};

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
      throw new Error(`Login failed ${loginRes.status}: ${JSON.stringify(loginJson)}`);
    }

    const token = loginJson.token;
    const endpoints = [
      ['/api/admin/dashboard', 'dashboard'],
      ['/api/admin/users', 'users'],
      ['/api/admin/candidates/pending', 'pending candidates'],
      ['/api/admin/recruiters/pending', 'pending recruiters'],
      ['/api/admin/jobs', 'all jobs'],
      ['/api/admin/jobs/pending', 'pending jobs'],
      ['/api/admin/companies', 'all companies'],
      ['/api/admin/companies/pending', 'pending companies'],
      ['/api/admin/skills', 'skills'],
      ['/api/admin/categories', 'categories'],
      ['/api/admin/search-logs', 'search logs'],
    ];

    for (const [path, label] of endpoints) {
      const data = await requestJson(path, token);
      const summary = Array.isArray(data)
        ? `array(${data.length})`
        : data && typeof data === 'object'
          ? Object.keys(data).join(',')
          : String(data);
      console.log(`${label}: ok -> ${summary}`);
    }

    console.log('Admin smoke sweep completed successfully.');
    httpAgent.destroy();
    httpsAgent.destroy();
    setTimeout(() => process.exit(0), 200);
  } catch (err) {
    console.error('Admin smoke sweep failed:', err.message || err);
    httpAgent.destroy();
    httpsAgent.destroy();
    setTimeout(() => process.exit(1), 200);
  }
})();

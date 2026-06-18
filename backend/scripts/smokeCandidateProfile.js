const API = process.env.API_URL || 'http://localhost:3000';

const email = process.argv[2] || 'candidate@gmail.com';
const password = process.argv[3] || '1234';

const mustHaveNativeFetch = typeof fetch === 'function' && typeof FormData === 'function' && typeof Blob === 'function';

if (!mustHaveNativeFetch) {
  console.error('Native fetch/FormData/Blob support is required for this smoke test.');
  process.exitCode = 1;
  return;
}

async function readJson(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

(async () => {
  try {
    console.log(`Logging in as ${email}...`);
    const loginRes = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const loginJson = await readJson(loginRes);

    if (!loginRes.ok) {
      console.error('Login failed:', loginJson);
      process.exitCode = 1;
      return;
    }

    const token = loginJson.token;
    const profileHeaders = { Authorization: `Bearer ${token}` };

    const beforeRes = await fetch(`${API}/api/candidate/profile`, { headers: profileHeaders });
    const beforeJson = await readJson(beforeRes);
    if (!beforeRes.ok) {
      console.error('Failed to read profile before save:', beforeJson);
      process.exitCode = 2;
      return;
    }

    const beforeDocumentCount = Array.isArray(beforeJson.documents) ? beforeJson.documents.length : 0;

    const timestamp = Date.now();
    const formData = new FormData();
    formData.append('full_name', `Smoke Candidate ${timestamp}`);
    formData.append('phone', '9876500000');
    formData.append('experience', '3 years in testing profile save flow');
    formData.append('education', 'B.Tech Computer Science');
    formData.append('skill_ids', '1');
    formData.append('skill_ids', '6');

    const resumeBlob = new Blob(['Smoke test resume content'], { type: 'application/pdf' });
    const proofBlob = new Blob(['Smoke test ID proof content'], { type: 'application/pdf' });
    formData.append('documents', resumeBlob, 'smoke-resume.pdf');
    formData.append('document_type', 'resume');
    formData.append('documents', proofBlob, 'smoke-id-proof.pdf');
    formData.append('document_type', 'id_proof');

    console.log('Saving candidate profile...');
    const saveRes = await fetch(`${API}/api/candidate/profile`, {
      method: 'POST',
      headers: profileHeaders,
      body: formData,
    });
    const saveJson = await readJson(saveRes);
    console.log('Save response:', saveRes.status, saveJson);

    if (!saveRes.ok) {
      process.exitCode = 3;
      return;
    }

    const afterRes = await fetch(`${API}/api/candidate/profile`, { headers: profileHeaders });
    const afterJson = await readJson(afterRes);
    if (!afterRes.ok) {
      console.error('Failed to read profile after save:', afterJson);
      process.exitCode = 4;
      return;
    }

    const afterDocumentCount = Array.isArray(afterJson.documents) ? afterJson.documents.length : 0;
    const hasSavedName = afterJson.full_name === `Smoke Candidate ${timestamp}`;
    const hasSavedPhone = afterJson.phone === '9876500000';
    const hasDocuments = afterDocumentCount >= beforeDocumentCount + 2;

    console.log('After save profile:', {
      full_name: afterJson.full_name,
      phone: afterJson.phone,
      beforeDocumentCount,
      afterDocumentCount,
    });

    if (!hasSavedName || !hasSavedPhone || !hasDocuments) {
      console.error('Profile save verification failed.');
      process.exitCode = 5;
      return;
    }

    console.log('Candidate profile smoke test passed.');
    process.exitCode = 0;
  } catch (err) {
    console.error('Candidate profile smoke test failed:', err);
    process.exitCode = 6;
  }
})();
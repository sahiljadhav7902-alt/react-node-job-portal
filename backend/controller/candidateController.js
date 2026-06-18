/**
 * candidateController.js — async/await rewrite
 * New endpoints: dashboard, documents CRUD, applications, apply
 */

const db = require('../config/db');
const { deriveCandidateProfileStatus } = require('../services/profileStatus');

// ─── PROFILE ────────────────────────────────────────────────────────────────
exports.getCandidateProfile = async (req, res) => {
  const candidateId = req.user.id;
  try {
    const [[profile]] = await db.query(`
      SELECT u.id AS user_id, u.email, up.full_name, up.phone,
             up.skills, up.experience, up.education, up.profile_status
      FROM users u
      LEFT JOIN user_profile up ON up.user_id = u.id
      WHERE u.id = ?
    `, [candidateId]);

    if (!profile || !profile.full_name) {
      return res.json({
        ...deriveCandidateProfileStatus(profile, []),
        user_id: candidateId,
        email: profile?.email || null,
        documents: [],
        skill_ids: [],
        skill_names: [],
      });
    }

    const [docs] = await db.query(`
      SELECT cd.id AS document_id, cd.document_type, cd.document_url, cd.uploaded_at,
             COALESCE(dv.status, 'pending') AS verification_status
      FROM candidate_documents cd
      LEFT JOIN document_verification dv ON dv.document_id = cd.id
      WHERE cd.candidate_id = ?
      ORDER BY cd.uploaded_at DESC
    `, [candidateId]);

    const [skills] = await db.query(
      'SELECT cs.skill_id, s.name FROM candidate_skills cs LEFT JOIN skills s ON s.id = cs.skill_id WHERE cs.candidate_id = ?',
      [candidateId]
    );

    return res.json({
      ...deriveCandidateProfileStatus(profile, docs),
      ...profile,
      documents: docs,
      skill_ids: skills.map(r => r.skill_id),
      skill_names: skills.map(r => r.name),
    });
  } catch (err) {
    console.error('candidate.getCandidateProfile', err);
    return res.status(500).json({ message: 'Database error' });
  }
};

exports.createOrUpdateProfile = async (req, res) => {
  const candidateId = req.user.id;
  const { full_name, phone, skills, experience, education } = req.body;
  const rawSkillIds = req.body.skill_ids ?? [];
  const skill_ids = Array.isArray(rawSkillIds) ? rawSkillIds : [rawSkillIds];
  const rawDocTypes = req.body.document_type ?? req.body['document_type[]'] ?? [];
  const documentTypes = Array.isArray(rawDocTypes) ? rawDocTypes : [rawDocTypes];

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(`
      INSERT INTO user_profile (user_id, full_name, phone, skills, experience, education)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name), phone = VALUES(phone),
        skills = VALUES(skills), experience = VALUES(experience), education = VALUES(education)
    `, [candidateId, full_name, phone, skills, experience, education]);

    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const docType = documentTypes[i];
        if (!docType) throw new Error(`Missing document type for file at index ${i}`);

        const [existingRejected] = await conn.query(
          `SELECT cd.id
           FROM candidate_documents cd
           JOIN document_verification dv ON dv.document_id = cd.id
           WHERE cd.candidate_id = ? AND cd.document_type = ? AND dv.status = 'rejected'
           ORDER BY cd.id DESC LIMIT 1`,
          [candidateId, docType]
        );

        if (existingRejected && existingRejected.length > 0) {
          const existingId = existingRejected[0].id;
          await conn.query(
            'UPDATE candidate_documents SET document_url = ? WHERE id = ? AND candidate_id = ?',
            [file.filename, existingId, candidateId]
          );
          await conn.query(
            `UPDATE document_verification
             SET status = 'pending', rejection_reason = NULL, verified_at = NULL, verified_by = NULL
             WHERE document_id = ?`,
            [existingId]
          );
        } else {
          const [docResult] = await conn.query(
            'INSERT INTO candidate_documents (candidate_id, document_type, document_url) VALUES (?, ?, ?)',
            [candidateId, docType, file.filename]
          );
          await conn.query(
            "INSERT INTO document_verification (document_id, status) VALUES (?, 'pending')",
            [docResult.insertId]
          );
        }
      }
    }

    await conn.query('DELETE FROM candidate_skills WHERE candidate_id = ?', [candidateId]);

    const clean = skill_ids.map(s => parseInt(s, 10)).filter(n => !isNaN(n));
    if (clean.length > 0) {
      await conn.query(
        'INSERT INTO candidate_skills (candidate_id, skill_id) VALUES ?',
        [clean.map(sid => [candidateId, sid])]
      );
    }

    await conn.commit();
    return res.json({ message: 'Profile saved successfully' });
  } catch (err) {
    await conn.rollback();
    console.error('candidate.createOrUpdateProfile', err);
    return res.status(500).json({ message: 'Transaction failed' });
  } finally {
    conn.release();
  }
};

// ─── DASHBOARD ──────────────────────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  const candidateId = req.user.id;
  try {
    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM applications WHERE candidate_id = ?)         AS total_applications,
        (SELECT COUNT(*) FROM applications WHERE candidate_id = ? AND status = 'shortlisted') AS shortlisted,
        (SELECT COUNT(*) FROM applications WHERE candidate_id = ? AND status = 'hired')      AS hired,
        (SELECT COUNT(*) FROM applications WHERE candidate_id = ? AND status = 'rejected')   AS rejected,
        (SELECT COUNT(*) FROM candidate_documents WHERE candidate_id = ?)  AS total_documents,
        (SELECT COUNT(*) FROM candidate_skills WHERE candidate_id = ?)     AS total_skills
    `, [candidateId, candidateId, candidateId, candidateId, candidateId, candidateId]);
    return res.json(stats || {});
  } catch (err) {
    console.error('candidate.getDashboard', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ─── DOCUMENTS ──────────────────────────────────────────────────────────────
exports.listDocuments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT cd.id AS document_id, cd.document_type, cd.document_url, cd.uploaded_at,
             COALESCE(dv.status, 'pending') AS verification_status
      FROM candidate_documents cd
      LEFT JOIN document_verification dv ON dv.document_id = cd.id
      WHERE cd.candidate_id = ?
      ORDER BY cd.uploaded_at DESC
    `, [req.user.id]);
    return res.json(rows);
  } catch (err) {
    console.error('candidate.listDocuments', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.uploadDocument = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const docType = req.body.document_type;
  if (!['resume', 'id_proof', 'certificate'].includes(docType)) {
    return res.status(400).json({ message: 'Invalid document type' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [existingRejected] = await conn.query(
      `SELECT cd.id
       FROM candidate_documents cd
       JOIN document_verification dv ON dv.document_id = cd.id
       WHERE cd.candidate_id = ? AND cd.document_type = ? AND dv.status = 'rejected'
       ORDER BY cd.id DESC LIMIT 1`,
      [req.user.id, docType]
    );

    if (existingRejected && existingRejected.length > 0) {
      const existingId = existingRejected[0].id;
      await conn.query(
        'UPDATE candidate_documents SET document_url = ? WHERE id = ? AND candidate_id = ?',
        [req.file.filename, existingId, req.user.id]
      );
      await conn.query(
        `UPDATE document_verification
         SET status = 'pending', rejection_reason = NULL, verified_at = NULL, verified_by = NULL
         WHERE document_id = ?`,
        [existingId]
      );
      await conn.commit();
      return res.json({ message: 'Document resubmitted for verification', document_id: existingId });
    }

    const [docResult] = await conn.query(
      'INSERT INTO candidate_documents (candidate_id, document_type, document_url) VALUES (?, ?, ?)',
      [req.user.id, docType, req.file.filename]
    );
    await conn.query(
      "INSERT INTO document_verification (document_id, status) VALUES (?, 'pending')",
      [docResult.insertId]
    );
    await conn.commit();
    return res.json({ message: 'Document uploaded', document_id: docResult.insertId });
  } catch (err) {
    await conn.rollback();
    console.error('candidate.uploadDocument', err);
    return res.status(500).json({ message: 'Upload failed' });
  } finally {
    conn.release();
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM candidate_documents WHERE id = ? AND candidate_id = ?',
      [req.params.documentId, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Document not found' });
    return res.json({ message: 'Document deleted' });
  } catch (err) {
    console.error('candidate.deleteDocument', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

    exports.resubmitDocument = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const documentId = req.params.id || req.params.documentId;
  const candidateId = req.user.id;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [updateDoc] = await conn.query(
      'UPDATE candidate_documents SET document_url = ? WHERE id = ? AND candidate_id = ?',
      [req.file.filename, documentId, candidateId]
    );

    if (updateDoc.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Document not found' });
    }

    await conn.query(
      `UPDATE document_verification
       SET status = 'pending', rejection_reason = NULL, verified_at = NULL, verified_by = NULL
       WHERE document_id = ?`,
      [documentId]
    );

    await conn.commit();

    return res.json({ message: 'Document resubmitted for verification', status: 'pending', document_id: documentId });
  } catch (err) {
    await conn.rollback();
    console.error('candidate.resubmitDocument', err);
    return res.status(500).json({ message: 'Resubmit failed' });
  } finally {
    conn.release();
  }
};

// ─── APPLICATIONS ───────────────────────────────────────────────────────────
exports.getApplications = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.id AS application_id, a.status, a.applied_at,
        j.id AS job_id, j.title, j.location, j.job_type,
        c.company_name, c.logo
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      LEFT JOIN company c ON j.company_id = c.id
      WHERE a.candidate_id = ?
      ORDER BY a.applied_at DESC
    `, [req.user.id]);
    return res.json(rows);
  } catch (err) {
    console.error('candidate.getApplications', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.applyToJob = async (req, res) => {
  const candidateId = req.user.id;
  const { job_id } = req.body;
  if (!job_id) return res.status(400).json({ message: 'job_id is required' });

  try {
    // ensure candidate profile is complete and documents approved
    const [[profile]] = await db.query(`
      SELECT u.id AS user_id, u.email, up.full_name
      FROM users u
      LEFT JOIN user_profile up ON up.user_id = u.id
      WHERE u.id = ?
    `, [candidateId]);
    const [docs] = await db.query(
      `SELECT cd.id AS document_id, cd.document_type, cd.document_url, COALESCE(dv.status,'pending') AS verification_status
       FROM candidate_documents cd
       LEFT JOIN document_verification dv ON dv.document_id = cd.id
       WHERE cd.candidate_id = ?
       ORDER BY cd.uploaded_at DESC`,
      [candidateId]
    );
    const { deriveCandidateProfileStatus } = require('../services/profileStatus');
    const status = deriveCandidateProfileStatus(profile, docs).profileStatus;
    if (status !== 'complete') {
      return res.status(403).json({ message: 'Complete your profile and have documents approved before applying' });
    }

    const [[job]] = await db.query('SELECT id, status FROM jobs WHERE id = ?', [job_id]);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.status !== 'approved') return res.status(400).json({ message: 'This job is not accepting applications' });

    await db.query(
      "INSERT INTO applications (job_id, candidate_id, status, applied_at) VALUES (?, ?, 'applied', NOW())",
      [job_id, candidateId]
    );
    return res.json({ message: 'Application submitted successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'You have already applied to this job' });
    console.error('candidate.applyToJob', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.withdrawApplication = async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM applications WHERE id = ? AND candidate_id = ? AND status = 'applied'",
      [req.params.applicationId, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Application not found or cannot be withdrawn' });
    }
    return res.json({ message: 'Application withdrawn' });
  } catch (err) {
    console.error('candidate.withdrawApplication', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ─── SAVED JOBS ─────────────────────────────────────────────────────────────
// Note: saved_jobs table needs to be created — see migration note below.
// CREATE TABLE saved_jobs (candidate_id INT, job_id INT, saved_at TIMESTAMP DEFAULT NOW(),
//   PRIMARY KEY (candidate_id, job_id),
//   FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
//   FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE);

exports.getSavedJobs = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        sj.job_id, sj.saved_at,
        j.title, j.location, j.job_type, j.remote_type,
        j.salary_min, j.salary_max, j.status,
        c.company_name, c.logo
      FROM saved_jobs sj
      JOIN jobs j ON sj.job_id = j.id
      LEFT JOIN company c ON j.company_id = c.id
      WHERE sj.candidate_id = ?
      ORDER BY sj.saved_at DESC
    `, [req.user.id]);
    return res.json(rows);
  } catch (err) {
    console.error('candidate.getSavedJobs', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.saveJob = async (req, res) => {
  const { job_id } = req.body;
  if (!job_id) return res.status(400).json({ message: 'job_id required' });
  try {
    await db.query(
      'INSERT IGNORE INTO saved_jobs (candidate_id, job_id) VALUES (?, ?)',
      [req.user.id, job_id]
    );
    return res.json({ message: 'Job saved' });
  } catch (err) {
    console.error('candidate.saveJob', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.unsaveJob = async (req, res) => {
  try {
    await db.query(
      'DELETE FROM saved_jobs WHERE candidate_id = ? AND job_id = ?',
      [req.user.id, req.params.jobId]
    );
    return res.json({ message: 'Job removed from saved' });
  } catch (err) {
    console.error('candidate.unsaveJob', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

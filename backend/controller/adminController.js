
const db = require('../config/db');
const documentService = require('../services/document');

// ─── helpers ───────────────────────────────────────────────────────────────
const slugify = (value = '') =>
  value.toString().trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const normalizeOptionalText = (value) => {
  const text = (value ?? '').toString().trim();
  return text.length > 0 ? text : null;
};

// ─── DASHBOARD ──────────────────────────────────────────────────────────────
exports.dashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const [[userData]] = await db.query(
      'SELECT full_name FROM user_profile up JOIN users u ON up.user_id = u.id WHERE u.id = ?',
      [userId]
    );

    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users)                                                  AS totalUsers,
        (SELECT COUNT(*) FROM applications)                                           AS totalApplications,
        (SELECT COUNT(*) FROM jobs)                                                   AS totalJobs,
        (SELECT COUNT(*) FROM jobs WHERE status = 'approved')                        AS uploadedJob,
        (SELECT COUNT(*) FROM jobs WHERE status = 'pending')                         AS totalPendingJobs,
        (SELECT COUNT(*) FROM company c
           JOIN company_verification cv ON c.id = cv.company_id
           WHERE cv.status = 'approved')                                             AS approvedCompanies,
        (SELECT COUNT(*) FROM users WHERE is_active = 0)                             AS totalPendingUsers,
        (SELECT COUNT(*) FROM company c
           JOIN company_verification cv ON c.id = cv.company_id
           WHERE cv.status = 'pending')                                              AS totalPendingCompanies,
        (SELECT COUNT(*) FROM users WHERE role = 'candidate')                        AS totalCandidates,
        (SELECT COUNT(*) FROM users WHERE role = 'recruiter')                        AS totalRecruiters
    `);

    return res.json({ userData: userData || null, ...stats });
  } catch (err) {
    console.error('admin.dashboard', err);
    return res.status(500).json({ message: 'Database error' });
  }
};

// ─── USERS ──────────────────────────────────────────────────────────────────
exports.users = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        u.id, u.email, u.role, u.is_active, u.created_at,
        up.full_name,
        up.profile_status AS candidate_profile_status,
        c.company_name,
        cv.profile_status AS recruiter_profile_status
      FROM users u
      LEFT JOIN user_profile up ON up.user_id = u.id
      LEFT JOIN company c ON c.recruiter_id = u.id
      LEFT JOIN company_verification cv ON cv.company_id = c.id
      WHERE u.role <> 'admin'
      ORDER BY u.id DESC
    `);
    return res.json(rows);
  } catch (err) {
    console.error('admin.users', err);
    return res.status(500).json({ message: 'Error fetching users' });
  }
};

exports.activateUser = async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;

  // Prevent admin from deactivating themselves
  if (Number(id) === req.user.id) {
    return res.status(400).json({ message: 'Cannot change your own account status' });
  }

  if (![0, 1].includes(is_active)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const [result] = await db.query('UPDATE users SET is_active = ? WHERE id = ?', [is_active, id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User status updated successfully' });
  } catch (err) {
    console.error('admin.activateUser', err);
    return res.status(500).json({ message: 'Error updating user status' });
  }
};

// ─── CANDIDATE VERIFICATION ─────────────────────────────────────────────────
exports.pendingCandidate = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        u.id AS user_id, u.email,
        up.full_name, up.phone, up.skills, up.experience, up.education,
        cd.id AS document_id, cd.document_type, cd.document_url,
        dv.status, dv.rejection_reason,dv.verified_at
      FROM document_verification dv
      JOIN candidate_documents cd ON dv.document_id = cd.id
      JOIN users u ON cd.candidate_id = u.id
      LEFT JOIN user_profile up ON up.user_id = u.id
      WHERE dv.status = 'pending'
        AND cd.id IN (
          SELECT MAX(id) FROM candidate_documents
          GROUP BY candidate_id, document_type
        )
      ORDER BY u.id
    `);
    return res.json({ success: true, data: documentService.groupCandidatesWithDocuments(rows) });
  } catch (err) {
    console.error('admin.pendingCandidate', err);
    return res.status(500).json({ message: 'DB error' });
  }
};

exports.candidateApprove = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE document_verification SET status = 'approved', verified_at = NOW(), verified_by = ? WHERE document_id = ?",
      [req.user.id, req.params.documentId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Document not found' });
    return res.json({ message: 'Document approved successfully', status: 'approved' });
  } catch (err) {
    console.error('admin.candidateApprove', err);
    return res.status(500).json({ message: 'Approval failed' });
  }
};

exports.candidateReject = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE document_verification SET status = 'rejected', verified_at = NOW(), verified_by = ?, rejection_reason = ? WHERE document_id = ?",
      [req.user.id, req.body.rejection_reason, req.params.documentId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Document not found' });
    return res.json({ message: 'Document rejected successfully', status: 'rejected' });
  } catch (err) {
    console.error('admin.candidateReject', err);
    return res.status(500).json({ message: 'Rejection failed' });
  }
};

// ─── RECRUITER VERIFICATION ─────────────────────────────────────────────────
exports.pendingRecruiter = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        rv.id AS verification_id,
        u.id AS recruiter_id, u.email,
        rv.document_url, rv.status, rv.rejection_reason,
        c.company_name
      FROM recruiter_verification rv
      JOIN users u ON rv.recruiter_id = u.id
      LEFT JOIN company c ON c.recruiter_id = u.id
      WHERE rv.status = 'pending'
    `);
    return res.json(rows.map(r => ({
      ...r,
      company_name: r.company_name || 'Company not added yet'
    })));
  } catch (err) {
    console.error('admin.pendingRecruiter', err);
    return res.status(500).json({ message: 'DB error' });
  }
};

exports.recruiterApprove = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE recruiter_verification SET status = 'approved', verified_at = NOW(), verified_by = ? WHERE id = ?",
      [req.user.id, req.params.verificationId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Verification not found' });

    await db.query(
      `UPDATE user_profile
       SET profile_status = 'complete'
       WHERE user_id = (
         SELECT recruiter_id FROM recruiter_verification WHERE id = ?
       )`,
      [req.params.verificationId]
    );

    return res.json({ message: 'Recruiter approved successfully', status: 'approved' });
  } catch (err) {
    console.error('admin.recruiterApprove', err);
    return res.status(500).json({ message: 'Approval failed' });
  }
};

exports.recruiterReject = async (req, res) => {
  const { rejection_reason } = req.body;
  const userId = req.user.id;
  const verificationId = req.params.verificationId;
  try {
    const [result] = await db.query(
      "UPDATE recruiter_verification SET status = 'rejected', verified_at = NOW(), verified_by = ?, rejection_reason = ? WHERE id = ?",
      [userId, rejection_reason, verificationId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Verification not found' });

    await db.query(
      `UPDATE user_profile
       SET profile_status = 'rejected'
       WHERE user_id = (
         SELECT recruiter_id FROM recruiter_verification WHERE id = ?
       )`,
      [verificationId]
    );

    return res.json({ message: 'Recruiter rejected', status: 'rejected' });
  } catch (err) {
    console.error('admin.recruiterReject', err);
    return res.status(500).json({ message: 'Rejection failed' });
  }
};

// ─── JOB MANAGEMENT ─────────────────────────────────────────────────────────
const JOB_SELECT = `
  SELECT
    j.id AS job_id, j.title, j.description, j.location, j.job_type,
    j.salary_min, j.salary_max, j.application_deadline,
    j.status, j.created_at, j.expires_at, j.approved_at,
    u.id AS recruiter_id, u.email AS recruiter_email,
    c.id AS company_id, c.company_name, c.website, c.location AS company_location, c.logo,
    jc.id AS category_id, jc.name AS category_name,
    admin.email AS approved_by_email
  FROM jobs j
  JOIN users u ON j.recruiter_id = u.id
  JOIN company c ON j.company_id = c.id
  LEFT JOIN job_categories jc ON j.category_id = jc.id
  LEFT JOIN users admin ON j.approved_by = admin.id
`;

exports.allJobs = async (req, res) => {
  try {
    const [rows] = await db.query(JOB_SELECT + ' ORDER BY j.created_at DESC');
    return res.json(rows);
  } catch (err) {
    console.error('admin.allJobs', err);
    return res.status(500).json({ message: 'Failed to fetch jobs' });
  }
};

exports.pendingJobs = async (req, res) => {
  try {
    const [rows] = await db.query(JOB_SELECT + " WHERE j.status = 'pending' ORDER BY j.created_at DESC");
    return res.json(rows);
  } catch (err) {
    console.error('admin.pendingJobs', err);
    return res.status(500).json({ message: 'Failed to fetch pending jobs' });
  }
};

exports.verifyJob = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE jobs SET status = 'approved', approved_at = NOW(), approved_by = ? WHERE id = ? AND status = 'pending'",
      [req.user.id, req.params.jobId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found or already processed' });
    return res.json({ message: 'Job approved successfully', status: 'approved' });
  } catch (err) {
    console.error('admin.verifyJob', err);
    return res.status(500).json({ message: 'Job verification failed' });
  }
};

exports.rejectJob = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE jobs SET status = 'rejected', approved_at = NOW(), approved_by = ? WHERE id = ? AND status = 'pending'",
      [req.user.id, req.params.jobId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found or already processed' });
    return res.json({ message: 'Job rejected successfully', status: 'rejected' });
  } catch (err) {
    console.error('admin.rejectJob', err);
    return res.status(500).json({ message: 'Job rejection failed' });
  }
};

exports.updateJobStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ['active', 'inactive', 'pending', 'rejected', 'approved'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }
  try {
    const [result] = await db.query(
      'UPDATE jobs SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?',
      [status, req.user.id, req.params.jobId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found' });
    return res.json({ message: 'Job status updated', status });
  } catch (err) {
    console.error('admin.updateJobStatus', err);
    return res.status(500).json({ message: 'Failed to update job status' });
  }
};

// ─── COMPANY MANAGEMENT ─────────────────────────────────────────────────────
exports.pendingCompanies = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        c.id AS company_id,
        c.company_name,
        c.website,
        c.location AS company_location,
        c.logo,
        c.registered_at,
        u.email AS recruiter_email,
        cd.id AS document_id,
        cd.document_type,
        cd.document_url,
        COALESCE(cdv.status, 'pending') AS status,
        cdv.rejection_reason,
        cdv.verified_at
      FROM company c
      JOIN users u ON c.recruiter_id = u.id
      JOIN company_documents cd ON cd.company_id = c.id
      LEFT JOIN company_document_verification cdv ON cdv.document_id = cd.id
      WHERE cd.id IN (
        SELECT MAX(id) FROM company_documents GROUP BY company_id, document_type
      )
        AND COALESCE(cdv.status, 'pending') = 'pending'
      ORDER BY c.registered_at DESC
    `);

    return res.json(documentService.groupCompaniesWithDocuments(rows));
  } catch (err) {
    console.error('admin.pendingCompanies', err);
    return res.status(500).json({ message: 'Failed to fetch pending companies' });
  }
};

exports.companyDocumentApprove = async (req, res) => {
  try {
    const [companyRows] = await db.query(
      `SELECT cd.company_id FROM company_documents cd WHERE cd.id = ? LIMIT 1`,
      [req.params.documentId]
    );
    if (!companyRows.length) return res.status(404).json({ message: 'Document not found' });

    const companyId = companyRows[0].company_id;
    const [result] = await db.query(
      "UPDATE company_document_verification SET status = 'approved', verified_at = NOW(), verified_by = ? WHERE document_id = ?",
      [req.user.id, req.params.documentId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Document not found' });

    const [statusRows] = await db.query(
      `SELECT COALESCE(cdv.status, 'pending') AS status, COUNT(*) AS count
       FROM company_documents cd
       LEFT JOIN company_document_verification cdv ON cdv.document_id = cd.id
       WHERE cd.company_id = ?
       GROUP BY status`,
      [companyId]
    );

    const summary = getCompanySummaryStatus(statusRows);
    await db.query(
      `INSERT INTO company_verification (company_id, document_url, status, profile_status, verified_at, verified_by, rejection_reason)
       VALUES (?, NULL, ?, ?, NULL, NULL, NULL)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         profile_status = VALUES(profile_status),
         verified_at = NULL,
         verified_by = NULL,
         rejection_reason = NULL`,
      [companyId, summary.status, summary.profileStatus]
    );

    return res.json({ message: 'Company document approved successfully', status: 'approved' });
  } catch (err) {
    console.error('admin.companyDocumentApprove', err);
    return res.status(500).json({ message: 'Document approval failed' });
  }
};

exports.companyDocumentReject = async (req, res) => {
  const { rejection_reason } = req.body;
  try {
    const [companyRows] = await db.query(
      `SELECT cd.company_id FROM company_documents cd WHERE cd.id = ? LIMIT 1`,
      [req.params.documentId]
    );
    if (!companyRows.length) return res.status(404).json({ message: 'Document not found' });

    const companyId = companyRows[0].company_id;
    const [result] = await db.query(
      "UPDATE company_document_verification SET status = 'rejected', verified_at = NOW(), verified_by = ?, rejection_reason = ? WHERE document_id = ?",
      [req.user.id, rejection_reason, req.params.documentId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Document not found' });

    const [statusRows] = await db.query(
      `SELECT COALESCE(cdv.status, 'pending') AS status, COUNT(*) AS count
       FROM company_documents cd
       LEFT JOIN company_document_verification cdv ON cdv.document_id = cd.id
       WHERE cd.company_id = ?
       GROUP BY status`,
      [companyId]
    );

    const summary = getCompanySummaryStatus(statusRows);
    await db.query(
      `INSERT INTO company_verification (company_id, document_url, status, profile_status, verified_at, verified_by, rejection_reason)
       VALUES (?, NULL, ?, ?, NULL, NULL, NULL)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         profile_status = VALUES(profile_status),
         verified_at = NULL,
         verified_by = NULL,
         rejection_reason = NULL`,
      [companyId, summary.status, summary.profileStatus]
    );

    return res.json({ message: 'Company document rejected successfully', status: 'rejected' });
  } catch (err) {
    console.error('admin.companyDocumentReject', err);
    return res.status(500).json({ message: 'Document rejection failed' });
  }
};

function getCompanySummaryStatus(statusRows) {
  const counts = statusRows.reduce((acc, row) => {
    const status = row.status || 'pending';
    acc[status] = (acc[status] || 0) + Number(row.count || 0);
    return acc;
  }, {});

  if (counts.rejected) {
    return { status: 'rejected', profileStatus: 'rejected' };
  }

  if (counts.pending) {
    return { status: 'pending', profileStatus: 'pending_review' };
  }

  if (Object.keys(counts).length > 0) {
    return { status: 'approved', profileStatus: 'complete' };
  }

  return { status: 'pending', profileStatus: 'incomplete' };
}

exports.allCompanies = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        c.id AS company_id, c.company_name, c.website,
        c.location AS company_location, c.logo, c.registered_at AS created_at,
        u.id AS recruiter_id, u.email AS recruiter_email,
        cv.id AS verification_id, cv.document_url,
        COALESCE(cv.status, 'pending') AS status
      FROM company c
      JOIN users u ON c.recruiter_id = u.id
      LEFT JOIN company_verification cv ON c.id = cv.company_id
      ORDER BY c.registered_at DESC
    `);
    return res.json(rows);
  } catch (err) {
    console.error('admin.allCompanies', err);
    return res.status(500).json({ message: 'Failed to fetch companies' });
  }
};

exports.updateCompanyStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'approved', 'rejected'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  try {
    const [result] = await db.query(
      'UPDATE company_verification SET status = ?, verified_at = NOW(), verified_by = ? WHERE company_id = ?',
      [status, req.user.id, req.params.companyId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Company not found' });
    return res.json({ message: 'Company status updated', status });
  } catch (err) {
    console.error('admin.updateCompanyStatus', err);
    return res.status(500).json({ message: 'Failed to update company status' });
  }
};

exports.verifyCompany = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE company_verification SET status = 'approved', profile_status = 'complete', verified_at = NOW(), verified_by = ? WHERE id = ? AND status = 'pending'",
      [req.user.id, req.params.verificationId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Verification not found' });
    return res.json({ message: 'Company verified successfully', status: 'approved' });
  } catch (err) {
    console.error('admin.verifyCompany', err);
    return res.status(500).json({ message: 'Company verification failed' });
  }
};

exports.rejectCompany = async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE company_verification SET status = 'rejected', verified_at = NOW(), verified_by = ? WHERE id = ? AND status = 'pending'",
      [req.user.id, req.params.verificationId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Verification not found' });
    return res.json({ message: 'Company rejected', status: 'rejected' });
  } catch (err) {
    console.error('admin.rejectCompany', err);
    return res.status(500).json({ message: 'Company rejection failed' });
  }
};

// ─── REPORTS ────────────────────────────────────────────────────────────────
exports.reports = async (req, res) => {
  try {
    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'candidate')   AS totalCandidates,
        (SELECT COUNT(*) FROM users WHERE role = 'recruiter')   AS totalRecruiters,
        (SELECT COUNT(*) FROM jobs WHERE status = 'active')     AS activeJobs,
        (SELECT COUNT(*) FROM jobs WHERE status = 'pending')    AS pendingJobs,
        (SELECT COUNT(*) FROM applications)                     AS totalApplications,
        (SELECT COUNT(*) FROM applications WHERE status = 'hired') AS hiredCount,
        (SELECT COUNT(*) FROM company WHERE 1=1)                AS totalCompanies
    `);

    const [topSkills] = await db.query(`
      SELECT s.name, COUNT(cs.skill_id) AS count
      FROM candidate_skills cs JOIN skills s ON cs.skill_id = s.id
      GROUP BY cs.skill_id ORDER BY count DESC LIMIT 10
    `);

    const [topCategories] = await db.query(`
      SELECT jc.name, COUNT(j.id) AS count
      FROM jobs j JOIN job_categories jc ON j.category_id = jc.id
      GROUP BY j.category_id ORDER BY count DESC LIMIT 8
    `);

    const [applicationsByStatus] = await db.query(`
      SELECT status, COUNT(*) AS count FROM applications GROUP BY status
    `);

    const [monthlyJobs] = await db.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count
      FROM jobs
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY month ORDER BY month ASC
    `);

    return res.json({ stats, topSkills, topCategories, applicationsByStatus, monthlyJobs });
  } catch (err) {
    console.error('admin.reports', err);
    return res.status(500).json({ message: 'Failed to fetch reports' });
  }
};

// ─── SKILLS ─────────────────────────────────────────────────────────────────
exports.skills = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, slug, category, created_at FROM skills ORDER BY id DESC');
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch skills' });
  }
};

exports.createSkill = async (req, res) => {
  const cleanName = (req.body.name || '').trim();
  const cleanSlug = (req.body.slug || slugify(cleanName)).trim();
  const cleanCategory = normalizeOptionalText(req.body.category);
  if (!cleanName || !cleanSlug) return res.status(400).json({ message: 'Skill name is required' });

  try {
    const [result] = await db.query(
      'INSERT INTO skills (name, slug, category) VALUES (?, ?, ?)',
      [cleanName, cleanSlug, cleanCategory]
    );
    return res.status(201).json({ message: 'Skill created', id: result.insertId, name: cleanName, slug: cleanSlug, category: cleanCategory });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Skill already exists' });
    return res.status(500).json({ message: 'Failed to create skill' });
  }
};

exports.updateSkill = async (req, res) => {
  const cleanName = (req.body.name || '').trim();
  const cleanSlug = (req.body.slug || slugify(cleanName)).trim();
  const cleanCategory = normalizeOptionalText(req.body.category);
  if (!cleanName || !cleanSlug) return res.status(400).json({ message: 'Skill name is required' });

  try {
    const [result] = await db.query(
      'UPDATE skills SET name = ?, slug = ?, category = ? WHERE id = ?',
      [cleanName, cleanSlug, cleanCategory, req.params.skillId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Skill not found' });
    return res.json({ message: 'Skill updated', id: Number(req.params.skillId), name: cleanName, slug: cleanSlug, category: cleanCategory });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Skill already exists' });
    return res.status(500).json({ message: 'Failed to update skill' });
  }
};

exports.deleteSkill = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM skills WHERE id = ?', [req.params.skillId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Skill not found' });
    return res.json({ message: 'Skill deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete skill' });
  }
};

// ─── CATEGORIES ─────────────────────────────────────────────────────────────
exports.categories = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, description, created_at FROM job_categories ORDER BY id DESC');
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch categories' });
  }
};

exports.createCategory = async (req, res) => {
  const cleanName = (req.body.name || '').trim();
  const cleanDesc = normalizeOptionalText(req.body.description);
  if (!cleanName) return res.status(400).json({ message: 'Category name is required' });

  try {
    const [result] = await db.query('INSERT INTO job_categories (name, description) VALUES (?, ?)', [cleanName, cleanDesc]);
    return res.status(201).json({ message: 'Category created', id: result.insertId, name: cleanName, description: cleanDesc });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Category already exists' });
    return res.status(500).json({ message: 'Failed to create category' });
  }
};

exports.updateCategory = async (req, res) => {
  const cleanName = (req.body.name || '').trim();
  const cleanDesc = normalizeOptionalText(req.body.description);
  if (!cleanName) return res.status(400).json({ message: 'Category name is required' });

  try {
    const [result] = await db.query(
      'UPDATE job_categories SET name = ?, description = ? WHERE id = ?',
      [cleanName, cleanDesc, req.params.categoryId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Category not found' });
    return res.json({ message: 'Category updated', id: Number(req.params.categoryId), name: cleanName, description: cleanDesc });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Category already exists' });
    return res.status(500).json({ message: 'Failed to update category' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM job_categories WHERE id = ?', [req.params.categoryId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Category not found' });
    return res.json({ message: 'Category deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete category' });
  }
};

// ─── SEARCH LOGS ────────────────────────────────────────────────────────────
exports.searchLogs = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        sl.id, sl.user_id,
        u.email AS user_email,
        sl.keyword, sl.location,
        sl.category_id, jc.name AS category_name,
        sl.skill_ids, sl.result_count, sl.searched_at
      FROM search_logs sl
      LEFT JOIN users u ON sl.user_id = u.id
      LEFT JOIN job_categories jc ON sl.category_id = jc.id
      ORDER BY sl.searched_at DESC, sl.id DESC
      LIMIT 500
    `);
    return res.json(rows);
  } catch (err) {
    console.error('admin.searchLogs', err);
    return res.status(500).json({ message: 'Failed to fetch search logs' });
  }
};

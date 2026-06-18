const db = require('../config/db');

const visibleJobWhere = `j.status IN ('active','approved') AND (j.expires_at IS NULL OR j.expires_at > NOW())`;

// ─────────────────────────────────────────────
// Public: skills list
// ─────────────────────────────────────────────
exports.skills = async (req, res) => {
  try {
    const [results] = await db.query(`SELECT id, name, category FROM skills ORDER BY name`);
    res.json(results);
  } catch (err) {
    console.error('skills', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: categories list
// ─────────────────────────────────────────────
exports.categories = async (req, res) => {
  try {
    const [results] = await db.query(`SELECT id, name FROM job_categories ORDER BY name`);
    res.json(results);
  } catch (err) {
    console.error('categories', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: home page data
// ─────────────────────────────────────────────
exports.home = async (req, res) => {
  const companiesQ = `
    SELECT c.id, c.company_name, c.location, c.logo
    FROM company c
    INNER JOIN company_verification cv ON cv.company_id = c.id
    WHERE cv.status = 'approved'
    ORDER BY c.registered_at DESC LIMIT 8`;

  const jobsQ = `
    SELECT j.id, j.title, j.location, j.job_type, j.salary_min, j.salary_max,
           j.remote_type, j.experience_level, c.company_name, c.logo
    FROM jobs j
    INNER JOIN company c ON j.company_id = c.id
    WHERE ${visibleJobWhere}
    ORDER BY j.created_at DESC LIMIT 6`;

  const statsQ = `
    SELECT
      (SELECT COUNT(*) FROM jobs WHERE status IN ('active','approved') AND (expires_at IS NULL OR expires_at > NOW())) AS total_jobs,
      (SELECT COUNT(*) FROM company c INNER JOIN company_verification cv ON cv.company_id = c.id WHERE cv.status = 'approved') AS total_companies,
      (SELECT COUNT(*) FROM users WHERE role = 'candidate' AND is_active = TRUE) AS total_candidates`;

  try {
    const [[companies], [jobs], [statsResult]] = await Promise.all([
      db.query(companiesQ),
      db.query(jobsQ),
      db.query(statsQ),
    ]);
    res.json({ success: true, companies, jobs, stats: statsResult[0] });
  } catch (err) {
    console.error('home', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: POWERFUL jobs search
//
// Query params:
//   q              — keyword (title, description, company)
//   location       — partial location match
//   category_id    — exact category
//   skill_ids      — comma-separated skill IDs (ANY match via INNER JOIN)
//   job_type       — e.g. "Full-time"
//   remote_type    — onsite | hybrid | remote
//   experience_level — entry | mid | senior | lead
//   salary_min     — minimum salary_min
//   salary_max     — maximum salary_max
//   page / per_page
//
// Uses: jobs, company, job_skills, skills tables
// Logs search activity via search_logs
// ─────────────────────────────────────────────
exports.jobs = async (req, res) => {
  const q           = (req.query.q || '').trim();
  const location    = req.query.location || null;
  const categoryId  = req.query.category_id || null;
  const skillIdsRaw = req.query.skill_ids || null;
  const jobType     = req.query.job_type || null;
  const remoteType  = req.query.remote_type || null;
  const expLevel    = req.query.experience_level || null;
  const salaryMin   = req.query.salary_min ? Number(req.query.salary_min) : null;
  const salaryMax   = req.query.salary_max ? Number(req.query.salary_max) : null;
  const page        = Math.max(1, parseInt(req.query.page || '1', 10));
  const perPage     = Math.max(5, Math.min(50, parseInt(req.query.per_page || '10', 10)));
  const offset      = (page - 1) * perPage;

  const skillIds = skillIdsRaw
    ? skillIdsRaw.split(',').map(s => parseInt(s, 10)).filter(n => !isNaN(n))
    : [];

  const params = [];
  let where = ` WHERE ${visibleJobWhere} `;

  // keyword: use FULLTEXT if available, else LIKE
  if (q) {
    where += ` AND (MATCH(j.title, j.description) AGAINST (? IN BOOLEAN MODE)
               OR j.title LIKE ? OR c.company_name LIKE ?) `;
    const like = `%${q.replace(/%/g, '\\%')}%`;
    params.push(`${q}*`, like, like);
  }
  if (location) {
    where += ` AND j.location LIKE ? `;
    params.push(`%${location}%`);
  }
  if (categoryId) {
    where += ` AND j.category_id = ? `;
    params.push(categoryId);
  }
  if (jobType) {
    where += ` AND j.job_type = ? `;
    params.push(jobType);
  }
  if (remoteType) {
    where += ` AND j.remote_type = ? `;
    params.push(remoteType);
  }
  if (expLevel) {
    where += ` AND j.experience_level = ? `;
    params.push(expLevel);
  }
  if (salaryMin !== null) {
    where += ` AND j.salary_min >= ? `;
    params.push(salaryMin);
  }
  if (salaryMax !== null) {
    where += ` AND j.salary_max <= ? `;
    params.push(salaryMax);
  }

  // skill_ids filter — INNER JOIN keeps only jobs that have ALL listed skills
  // Strategy: one JOIN per skill_id so job must satisfy every skill
  let skillJoins = '';
  const skillParams = [];
  skillIds.forEach((sid, idx) => {
    skillJoins += ` INNER JOIN job_skills js${idx} ON js${idx}.job_id = j.id AND js${idx}.skill_id = ? `;
    skillParams.push(sid);
  });

  // Prepend skill params (joins happen before WHERE)
  const allParams = [...skillParams, ...params];

  const selectSql = `
    SELECT DISTINCT
      j.id, j.title, j.location, j.job_type, j.remote_type,
      j.experience_level, j.salary_min, j.salary_max,
      j.created_at, j.application_deadline,
      c.company_name, c.logo,
      (
        SELECT GROUP_CONCAT(s.name ORDER BY s.name SEPARATOR ',')
        FROM job_skills js_s
        INNER JOIN skills s ON s.id = js_s.skill_id
        WHERE js_s.job_id = j.id
      ) AS skill_names,
      (
        SELECT GROUP_CONCAT(js_s.skill_id ORDER BY js_s.skill_id SEPARATOR ',')
        FROM job_skills js_s WHERE js_s.job_id = j.id
      ) AS skill_ids_csv
    FROM jobs j
    INNER JOIN company c ON j.company_id = c.id
    ${skillJoins}
    ${where}
    ORDER BY j.created_at DESC
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(DISTINCT j.id) AS total
    FROM jobs j
    INNER JOIN company c ON j.company_id = c.id
    ${skillJoins}
    ${where}
  `;

  const listParams = [...allParams, perPage, offset];
  const countParams = [...allParams];

  try {
    const [jobs] = await db.query(selectSql, listParams);

    // hydrate skills as array of objects from csv
    const hydrated = jobs.map(j => {
      const names = j.skill_names ? j.skill_names.split(',') : [];
      const ids = j.skill_ids_csv ? j.skill_ids_csv.split(',') : [];
      return {
        ...j,
        skills: names.map((name, i) => ({ id: parseInt(ids[i]), name })),
        skill_names: undefined,
        skill_ids_csv: undefined,
      };
    });

    const [countRows] = await db.query(countSql, countParams);
    const total = countRows[0]?.total || 0;
    res.json({ jobs: hydrated, pagination: { page, perPage, total } });
  } catch (err) {
    console.error('jobs search', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: job detail  (skills with proficiency + is_required)
// ─────────────────────────────────────────────
exports.jobDetails = async (req, res) => {
  const { jobId } = req.params;
  const sql = `
    SELECT j.*, c.company_name, c.logo, c.website, c.industry, c.location AS company_location
    FROM jobs j
    INNER JOIN company c ON j.company_id = c.id
    WHERE j.id = ? AND j.status IN ('active','approved')
  `;

  try {
    const [rows] = await db.query(sql, [jobId]);
    if (!rows || rows.length === 0) return res.status(404).json({ message: 'Job not found' });

    const job = rows[0];
    const skillsSql = `
      SELECT s.id, s.name, s.category, js.is_required, js.proficiency
      FROM job_skills js
      INNER JOIN skills s ON s.id = js.skill_id
      WHERE js.job_id = ?
      ORDER BY js.is_required DESC, s.name
    `;
    const [skillsRows] = await db.query(skillsSql, [jobId]);
    job.skills = skillsRows || [];
    res.json(job);
  } catch (err) {
    console.error('jobDetails', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: autocomplete / suggest
//
// Returns job titles, skill names, company names matching ?q=
// Uses: jobs, skills, company tables
// ─────────────────────────────────────────────
exports.suggest = async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q || q.length < 2) return res.json([]);

  const like = `${q.replace(/%/g, '\\%')}%`;

  const titleSql   = `SELECT DISTINCT title   AS text, 'job'     AS type FROM jobs    WHERE status IN ('active','approved') AND title        LIKE ? LIMIT 4`;
  const skillSql   = `SELECT DISTINCT name     AS text, 'skill'   AS type FROM skills  WHERE name  LIKE ? LIMIT 4`;
  const companySql = `SELECT DISTINCT company_name AS text, 'company' AS type FROM company WHERE company_name LIKE ? LIMIT 3`;

  try {
    const [[titles], [skills], [companies]] = await Promise.all([
      db.query(titleSql, [like]),
      db.query(skillSql, [like]),
      db.query(companySql, [like]),
    ]);

    const seen = new Set();
    const out = [...titles, ...skills, ...companies].filter(item => {
      if (seen.has(item.text)) return false;
      seen.add(item.text);
      return true;
    }).slice(0, 10);
    res.json(out);
  } catch (err) {
    console.error('suggest', err);
    res.json([]);
  }
};

// ─────────────────────────────────────────────
// Public: trending keywords
//
// Aggregates top keywords from search_logs.
// Also surfaces popular skill_ids matched back to skill names.
// Returns: [{ keyword, count }]
// ─────────────────────────────────────────────
exports.trendingKeywords = async (req, res) => {
  // Top text keywords in last 30 days
  const kwSql = `
    SELECT keyword, COUNT(*) AS cnt
    FROM search_logs
    WHERE keyword IS NOT NULL
      AND keyword != ''
      AND searched_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    GROUP BY keyword
    ORDER BY cnt DESC
    LIMIT 10
  `;

  // Top skill_ids (JSON array column) in last 30 days
  const skillSql = `
    SELECT s.name AS keyword, COUNT(*) AS cnt
    FROM search_logs sl
    JOIN skills s ON JSON_CONTAINS(sl.skill_ids, CAST(s.id AS JSON), '$')
    WHERE sl.searched_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    GROUP BY s.id
    ORDER BY cnt DESC
    LIMIT 5
  `;

  try {
    const [[kws], [skillKws]] = await Promise.all([
      db.query(kwSql),
      db.query(skillSql),
    ]);

    // Merge and deduplicate
    const seen = new Set();
    const merged = [...kws, ...skillKws]
      .sort((a, b) => b.cnt - a.cnt)
      .filter(item => {
        const k = String(item.keyword || '').toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 10);
    res.json(merged);
  } catch (err) {
    console.error('trendingKeywords', err);
    res.json([]);
  }
};

// ─────────────────────────────────────────────
// Public: record search log
//
// Body: { user_id?, keyword?, location?, category_id?, skill_ids?, result_count? }
// Stores in search_logs for analytics + trending
// ─────────────────────────────────────────────
exports.logSearch = async (req, res) => {
  const userId      = req.body.user_id || null;
  const keyword     = req.body.keyword || null;
  const location    = req.body.location || null;
  const categoryId  = req.body.category_id || null;
  const resultCount = req.body.result_count || 0;
  const skillIds    = Array.isArray(req.body.skill_ids) ? req.body.skill_ids
                    : req.body.skill_ids ? [req.body.skill_ids] : null;
  const skillJson   = skillIds && skillIds.length ? JSON.stringify(skillIds) : null;

  const sql = `
    INSERT INTO search_logs (user_id, keyword, location, category_id, skill_ids, result_count, searched_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;
  try {
    await db.query(sql, [userId, keyword, location, categoryId, skillJson, resultCount]);
    res.json({ message: 'Logged' });
  } catch (err) {
    console.error('logSearch', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: skill gap / match score for a job
//
// GET /api/public/jobs/:jobId/match?skill_ids=1,2,5
// Returns how many required skills the candidate has vs total.
// Uses: job_skills, candidate_skills, saved_jobs
// ─────────────────────────────────────────────
exports.jobMatchScore = async (req, res) => {
  const { jobId } = req.params;
  const candidateSkillIds = (req.query.skill_ids || '')
    .split(',').map(s => parseInt(s, 10)).filter(n => !isNaN(n));

  const sql = `
    SELECT js.skill_id, js.is_required, s.name
    FROM job_skills js
    INNER JOIN skills s ON s.id = js.skill_id
    WHERE js.job_id = ?
  `;
  try {
    const [jobSkills] = await db.query(sql, [jobId]);

    const required = jobSkills.filter(s => s.is_required);
    const optional = jobSkills.filter(s => !s.is_required);
    const matchedRequired = required.filter(s => candidateSkillIds.includes(s.skill_id));
    const matchedOptional = optional.filter(s => candidateSkillIds.includes(s.skill_id));
    const missingRequired = required.filter(s => !candidateSkillIds.includes(s.skill_id));

    const score = required.length === 0 ? 100
      : Math.round((matchedRequired.length / required.length) * 100);

    res.json({
      score,
      required: required.length,
      matchedRequired: matchedRequired.length,
      matchedOptional: matchedOptional.length,
      missingSkills: missingRequired.map(s => ({ id: s.skill_id, name: s.name })),
    });
  } catch (err) {
    console.error('jobMatchScore', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─────────────────────────────────────────────
// Public: saved jobs list (read by candidate_id or guest local IDs)
// GET /api/public/saved-jobs?ids=1,2,3
// ─────────────────────────────────────────────
exports.savedJobsDetail = async (req, res) => {
  const ids = (req.query.ids || '')
    .split(',').map(s => parseInt(s, 10)).filter(n => !isNaN(n));

  if (!ids.length) return res.json([]);

  const placeholders = ids.map(() => '?').join(',');
  const sql = `
    SELECT j.id, j.title, j.location, j.job_type, j.remote_type,
           j.salary_min, j.salary_max, j.status, j.created_at,
           c.company_name, c.logo
    FROM jobs j
    INNER JOIN company c ON j.company_id = c.id
    WHERE j.id IN (${placeholders})
      AND j.status IN ('active','approved')
  `;
  try {
    const [rows] = await db.query(sql, ids);
    res.json(rows);
  } catch (err) {
    console.error('savedJobsDetail', err);
    res.status(500).json({ message: 'Server error' });
  }
};
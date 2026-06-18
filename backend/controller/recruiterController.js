const db = require("../config/db");
const { deriveRecruiterProfileStatus } = require("../services/profileStatus");

exports.getProfile = async (req, res) => {
  const recruiterId = req.user.id;
  const userInfo = `
    SELECT
      u.email,
      up.full_name,
      up.phone,
      up.profile_status,
      rv.status AS verification_status,
      rv.rejection_reason,
      rv.verified_at
    FROM users u
    LEFT JOIN user_profile up ON up.user_id = u.id
    LEFT JOIN recruiter_verification rv ON rv.id = (
      SELECT id FROM recruiter_verification rv2
      WHERE rv2.recruiter_id = u.id
      ORDER BY rv2.id DESC
      LIMIT 1
    )
    WHERE u.id = ?
  `;

  try {
    const [userRows] = await db.query(userInfo, [recruiterId]);
    const profile = userRows[0] || null;
    if (!profile) {
      return res.json(null);
    }

    const hasProfileData = profile.full_name && profile.phone;
    let computedStatus = profile.profile_status || "incomplete";

    if (!hasProfileData) {
      computedStatus = "incomplete";
    } else if (profile.verification_status === "approved") {
      computedStatus = "complete";
    } else if (profile.verification_status === "rejected") {
      computedStatus = "rejected";
    } else if (profile.verification_status === "pending") {
      computedStatus = "pending_review";
    } else {
      computedStatus = "incomplete";
    }

    return res.json({
      email: profile.email,
      full_name: profile.full_name || "",
      phone: profile.phone || "",
      profile_status: computedStatus,
      verification_status: profile.verification_status || null,
      rejection_reason: profile.rejection_reason || null,
      verified_at: profile.verified_at || null,
    });
  } catch (err) {
    console.error("recruiter.getProfile", err);
    return res.status(500).json({ message: "Error fetching profile" });
  }
};

exports.updateProfile = async (req, res) => {
  const recruiterId = req.user.id;
  const { full_name, phone } = req.body;

  try {
    await db.query(
      `INSERT INTO user_profile (user_id, full_name, phone)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         full_name = VALUES(full_name),
         phone = VALUES(phone)`,
      [
        recruiterId,
        full_name || null,
        phone || null,
      ]
    );

    const [verRows] = await db.query(
      `SELECT status FROM recruiter_verification WHERE recruiter_id = ? ORDER BY id DESC LIMIT 1`,
      [recruiterId]
    );

    if (verRows && verRows.length > 0) {
      const status = verRows[0].status;
      const profileStatus =
        status === 'approved'
          ? 'complete'
          : status === 'rejected'
          ? 'rejected'
          : 'pending_review';

      await db.query(
        `UPDATE user_profile SET profile_status = ? WHERE user_id = ?`,
        [profileStatus, recruiterId]
      );
    }

    return res.json({ message: "Profile updated successfully" });
  } catch (err) {
    console.error("recruiter.updateProfile", err);
    return res.status(500).json({ message: "Error updating profile" });
  }
};

exports.getVerification = async (req, res) => {
  const recruiterId = req.user.id;
  try {
    const [rows] = await db.query(
      `SELECT
         rv.id AS verification_id,
         rv.document_url,
         rv.status,
         rv.rejection_reason,
         rv.verified_at
       FROM recruiter_verification rv
       WHERE rv.recruiter_id = ?
       ORDER BY rv.id DESC
       LIMIT 1`,
      [recruiterId]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "No verification record found" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error("recruiter.getVerification", err);
    return res.status(500).json({ message: "Error fetching verification" });
  }
};

exports.submitVerification = async (req, res) => {
  const recruiterId = req.user.id;
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  try {
    const [existingRows] = await db.query(
      `SELECT id FROM recruiter_verification WHERE recruiter_id = ? ORDER BY id DESC LIMIT 1`,
      [recruiterId]
    );

    if (existingRows && existingRows.length > 0) {
      await db.query(
        `UPDATE recruiter_verification
         SET document_url = ?,
             status = 'pending',
             verified_at = NULL,
             verified_by = NULL,
             rejection_reason = NULL
         WHERE id = ?`,
        [req.file.filename, existingRows[0].id]
      );
    } else {
      await db.query(
        `INSERT INTO recruiter_verification (recruiter_id, document_url, status)
         VALUES (?, ?, 'pending')`,
        [recruiterId, req.file.filename]
      );
    }

    const [rows] = await db.query(
      `SELECT
         rv.id AS verification_id,
         rv.document_url,
         rv.status,
         rv.rejection_reason,
         rv.verified_at
       FROM recruiter_verification rv
       WHERE rv.recruiter_id = ?
       ORDER BY rv.id DESC
       LIMIT 1`,
      [recruiterId]
    );

    return res.json(rows[0]);
  } catch (err) {
    console.error("recruiter.submitVerification", err);
    return res.status(500).json({ message: "Verification submission failed" });
  }
};

exports.resubmitVerification = async (req, res) => {
  const recruiterId = req.user.id;
  const verificationId = req.params.id;

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  try {
    const [result] = await db.query(
      `UPDATE recruiter_verification
       SET document_url = ?,
           status = 'pending',
           verified_at = NULL,
           verified_by = NULL,
           rejection_reason = NULL
       WHERE id = ?
         AND recruiter_id = ?
         AND status = 'rejected'`,
      [req.file.filename, verificationId, recruiterId]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Only rejected verification records can be resubmitted" });
    }

    const [rows] = await db.query(
      `SELECT
         rv.id AS verification_id,
         rv.document_url,
         rv.status,
         rv.rejection_reason,
         rv.verified_at
       FROM recruiter_verification rv
       WHERE rv.id = ?
       LIMIT 1`,
      [verificationId]
    );

    return res.json(rows[0] || { verification_id: verificationId, document_url: req.file.filename, status: 'pending' });
  } catch (err) {
    console.error("recruiter.resubmitVerification", err);
    return res.status(500).json({ message: "Verification resubmission failed" });
  }
};


/* ================= DASHBOARD ================= */
exports.getDashboardData = async (req, res) => {
  const recruiterId = req.user.id;
  try {
    const sql = `
      SELECT
        (SELECT COUNT(*) FROM jobs WHERE recruiter_id = ?) AS totalJobs,
        (SELECT COUNT(*) FROM jobs WHERE recruiter_id = ? AND status = 'active') AS activeJobs,
        (SELECT COUNT(*) FROM applications a
          JOIN jobs j ON a.job_id = j.id
          WHERE j.recruiter_id = ?) AS totalApplicants
    `;
    const [[row]] = await db.query(sql, [
      recruiterId,
      recruiterId,
      recruiterId,
    ]);
    return res.json(row || { totalJobs: 0, activeJobs: 0, totalApplicants: 0 });
  } catch (err) {
    console.error("recruiter.getDashboardData", err);
    return res.status(500).json({ message: "Dashboard fetch failed" });
  }
};

/* ================= JOB MANAGEMENT ================= */
exports.createJob = (req, res) => {
  const recruiterId = req.user && req.user.id;
  const {
    title,
    category_id,
    job_type,
    remote_type,
    experience_level,
    location,
    description,
    salary_min,
    salary_max,
    application_deadline,
    skill_ids,
  } = req.body;

  // Basic validation
  if (!title || typeof title !== "string" || title.trim() === "")
    return res.status(400).json({ success: false, error: "Title is required" });

  if (!job_type || typeof job_type !== "string" || job_type.trim() === "")
    return res
      .status(400)
      .json({ success: false, error: "Job type is required" });

  if (
    !description ||
    typeof description !== "string" ||
    description.trim() === ""
  )
    return res
      .status(400)
      .json({ success: false, error: "Description is required" });

  const catId = parseInt(category_id, 10);
  if (Number.isNaN(catId))
    return res
      .status(400)
      .json({ success: false, error: "category_id must be a valid integer" });

  const allowedRemote = ["onsite", "hybrid", "remote"];
  if (remote_type && !allowedRemote.includes(remote_type))
    return res
      .status(400)
      .json({ success: false, error: "remote_type invalid" });

  const allowedExp = ["entry", "mid", "senior", "lead"];
  if (experience_level && !allowedExp.includes(experience_level))
    return res
      .status(400)
      .json({ success: false, error: "experience_level invalid" });

  let minSalary = null;
  let maxSalary = null;
  if (salary_min !== undefined && salary_min !== null && salary_min !== "") {
    minSalary = parseFloat(salary_min);
    if (Number.isNaN(minSalary) || minSalary < 0)
      return res
        .status(400)
        .json({
          success: false,
          error: "salary_min must be a positive number",
        });
  }
  if (salary_max !== undefined && salary_max !== null && salary_max !== "") {
    maxSalary = parseFloat(salary_max);
    if (Number.isNaN(maxSalary) || maxSalary < 0)
      return res
        .status(400)
        .json({
          success: false,
          error: "salary_max must be a positive number",
        });
  }
  if (minSalary !== null && maxSalary !== null && minSalary >= maxSalary)
    return res
      .status(400)
      .json({
        success: false,
        error: "salary_min must be less than salary_max",
      });

  let deadline = null;
  if (application_deadline) {
    const d = new Date(application_deadline);
    if (Number.isNaN(d.getTime()))
      return res
        .status(400)
        .json({ success: false, error: "application_deadline invalid date" });
    const now = new Date();
    // require strictly future date
    if (d <= now)
      return res
        .status(400)
        .json({
          success: false,
          error: "application_deadline must be a future date",
        });
    deadline = application_deadline;
  }

  // Check recruiter company and verification
  const companySql = `
    SELECT c.id AS company_id,
      (SELECT status FROM company_verification cv WHERE cv.company_id = c.id ORDER BY cv.verified_at DESC LIMIT 1) AS verification_status
    FROM company c
    WHERE c.recruiter_id = ?
    LIMIT 1
  `;

  db.query(companySql, [recruiterId], (cErr, cRes) => {
    if (cErr) {
      console.error("Company lookup failed", cErr);
      return res.status(500).json({ success: false, error: "Server error" });
    }

    if (!cRes || cRes.length === 0) {
      return res
        .status(400)
        .json({ success: false, error: "Company not found for recruiter" });
    }

    const company = cRes[0];
    if (company.verification_status !== "approved") {
      return res
        .status(403)
        .json({
          success: false,
          error: "Recruiter must have an approved company",
        });
    }

    // Begin transaction
    db.beginTransaction((txErr) => {
      if (txErr) {
        console.error("TX begin failed", txErr);
        return res.status(500).json({ success: false, error: "Server error" });
      }

      const insertSql = `
        INSERT INTO jobs
        (recruiter_id, company_id, category_id, title, description, location,
         job_type, remote_type, experience_level, salary_min, salary_max, application_deadline, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const insertValues = [
        recruiterId,
        company.company_id,
        catId,
        title.trim(),
        description.trim(),
        location || null,
        job_type.trim(),
        remote_type || null,
        experience_level || null,
        minSalary,
        maxSalary,
        deadline,
        "pending",
      ];

      db.query(insertSql, insertValues, (insErr, insRes) => {
        if (insErr) {
          console.error("Insert job failed", insErr);
          return db.rollback(() => {
            return res
              .status(500)
              .json({ success: false, error: "Failed to create job" });
          });
        }

        const jobId = insRes.insertId;

        // If skill_ids provided, insert mappings
        const skillArray = Array.isArray(skill_ids)
          ? skill_ids
              .map((s) => parseInt(s, 10))
              .filter((n) => !Number.isNaN(n))
          : [];

        if (skillArray.length === 0) {
          return db.commit((cErr2) => {
            if (cErr2) {
              console.error("Commit failed", cErr2);
              return db.rollback(() =>
                res.status(500).json({ success: false, error: "Server error" }),
              );
            }
            return res.json({
              success: true,
              job_id: jobId,
              status: "pending",
              message: "Job submitted for admin review",
            });
          });
        }

        const values = skillArray.map((sid) => [jobId, sid, 1, "intermediate"]);
        const insertSkillsSql = `INSERT INTO job_skills (job_id, skill_id, is_required, proficiency) VALUES ?`;

        db.query(insertSkillsSql, [values], (skillErr) => {
          if (skillErr) {
            console.error("Insert job_skills failed", skillErr);
            return db.rollback(() => {
              return res
                .status(500)
                .json({ success: false, error: "Failed to save job skills" });
            });
          }

          db.commit((cErr) => {
            if (cErr) {
              console.error("Commit failed", cErr);
              return db.rollback(() =>
                res.status(500).json({ success: false, error: "Server error" }),
              );
            }
            return res.json({
              success: true,
              job_id: jobId,
              status: "pending",
              message: "Job submitted for admin review",
            });
          });
        });
      });
    });
  });
};

exports.getMyJobs = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const sql = `SELECT * FROM jobs WHERE recruiter_id = ? ORDER BY created_at DESC`;
    const [result] = await db.query(sql, [recruiterId]);
    return res.json(result || []);
  } catch (err) {
    console.error("recruiter.getMyJobs", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getJobById = (req, res) => {
  const recruiterId = req.user.id;
  const jobId = req.params.jobId;

  const sql = `
    SELECT * FROM jobs
    WHERE id = ? AND recruiter_id = ?
  `;

  db.query(sql, [jobId, recruiterId], (err, result) => {
    if (err) return res.status(500).json({ message: "Server error" });
    if (!result || result.length === 0)
      return res.status(404).json({ message: "Job not found" });

    const job = result[0];

    const skillsSql = `SELECT skill_id FROM job_skills WHERE job_id = ?`;
    db.query(skillsSql, [jobId], (sErr, sRes) => {
      if (sErr) {
        console.error("Failed to fetch job skills", sErr);
        // return job without skills on failure
        return res.json({ ...job, skill_ids: [] });
      }
      const skill_ids = sRes.map((r) => r.skill_id);
      return res.json({ ...job, skill_ids });
    });
  });
};

exports.updateJob = (req, res) => {
  const recruiterId = req.user.id; // from auth middleware
  const jobId = req.params.jobId;
  const {
    title,
    description,
    location,
    job_type,
    remote_type,
    experience_level,
    category_id,
    salary_min,
    salary_max,
    application_deadline,
    skill_ids,
  } = req.body;

  // Basic validation (allow partial updates but validate types when provided)
  const allowedRemote = ["onsite", "hybrid", "remote"];
  if (remote_type && !allowedRemote.includes(remote_type))
    return res.status(400).json({ message: "remote_type invalid" });

  const allowedExp = ["entry", "mid", "senior", "lead"];
  if (experience_level && !allowedExp.includes(experience_level))
    return res.status(400).json({ message: "experience_level invalid" });

  let minSalary = null;
  let maxSalary = null;
  if (salary_min !== undefined && salary_min !== null && salary_min !== "") {
    minSalary = parseFloat(salary_min);
    if (Number.isNaN(minSalary) || minSalary < 0)
      return res
        .status(400)
        .json({ message: "salary_min must be a positive number" });
  }
  if (salary_max !== undefined && salary_max !== null && salary_max !== "") {
    maxSalary = parseFloat(salary_max);
    if (Number.isNaN(maxSalary) || maxSalary < 0)
      return res
        .status(400)
        .json({ message: "salary_max must be a positive number" });
  }
  if (minSalary !== null && maxSalary !== null && minSalary >= maxSalary)
    return res
      .status(400)
      .json({ message: "salary_min must be less than salary_max" });

  let deadline = null;
  if (application_deadline) {
    const d = new Date(application_deadline);
    if (Number.isNaN(d.getTime()))
      return res
        .status(400)
        .json({ message: "application_deadline invalid date" });
    const now = new Date();
    if (d <= now)
      return res
        .status(400)
        .json({ message: "application_deadline must be a future date" });
    deadline = application_deadline;
  }

  // Start transaction to update job and skills atomically
  db.beginTransaction((txErr) => {
    if (txErr) {
      console.error("TX begin failed:", txErr);
      return res.status(500).json({ message: "Server error" });
    }

    const updateSql = `
      UPDATE jobs
      SET title = COALESCE(?, title),
          description = COALESCE(?, description),
          location = COALESCE(?, location),
          job_type = COALESCE(?, job_type),
          remote_type = COALESCE(?, remote_type),
          experience_level = COALESCE(?, experience_level),
          category_id = COALESCE(?, category_id),
          salary_min = COALESCE(?, salary_min),
          salary_max = COALESCE(?, salary_max),
          application_deadline = COALESCE(?, application_deadline)
      WHERE id = ? AND recruiter_id = ?
    `;

    db.query(
      updateSql,
      [
        title || null,
        description || null,
        location || null,
        job_type || null,
        remote_type || null,
        experience_level || null,
        category_id || null,
        minSalary,
        maxSalary,
        deadline,
        jobId,
        recruiterId,
      ],
      (err, result) => {
        if (err) {
          console.error("Update job error:", err);
          return db.rollback(() =>
            res.status(500).json({ message: "Failed to update job" }),
          );
        }

        if (result.affectedRows === 0) {
          return db.rollback(() =>
            res
              .status(404)
              .json({ message: "Job not found or you are not authorized" }),
          );
        }

        // If skill_ids provided, replace mappings
        if (Array.isArray(skill_ids)) {
          const cleanSkills = skill_ids
            .map((s) => parseInt(s, 10))
            .filter((n) => !Number.isNaN(n));
          const deleteSql = `DELETE FROM job_skills WHERE job_id = ?`;
          db.query(deleteSql, [jobId], (delErr) => {
            if (delErr) {
              console.error("Failed to delete old job_skills", delErr);
              return db.rollback(() =>
                res
                  .status(500)
                  .json({ message: "Failed to update job skills" }),
              );
            }

            if (cleanSkills.length === 0) {
              return db.commit((cErr) => {
                if (cErr) {
                  console.error("Commit failed", cErr);
                  return db.rollback(() =>
                    res.status(500).json({ message: "Server error" }),
                  );
                }
                return res.json({ message: "Job updated successfully" });
              });
            }

            const values = cleanSkills.map((sid) => [
              jobId,
              sid,
              1,
              "intermediate",
            ]);
            const insertSkillsSql = `INSERT INTO job_skills (job_id, skill_id, is_required, proficiency) VALUES ?`;
            db.query(insertSkillsSql, [values], (insErr) => {
              if (insErr) {
                console.error("Failed to insert job_skills", insErr);
                return db.rollback(() =>
                  res
                    .status(500)
                    .json({ message: "Failed to update job skills" }),
                );
              }

              db.commit((cErr) => {
                if (cErr) {
                  console.error("Commit failed", cErr);
                  return db.rollback(() =>
                    res.status(500).json({ message: "Server error" }),
                  );
                }
                return res.json({ message: "Job updated successfully" });
              });
            });
          });
        } else {
          // no skill changes, just commit
          db.commit((cErr) => {
            if (cErr) {
              console.error("Commit failed", cErr);
              return db.rollback(() =>
                res.status(500).json({ message: "Server error" }),
              );
            }
            return res.json({ message: "Job updated successfully" });
          });
        }
      },
    );
  });
};

exports.deleteJob = (req, res) => {
  const recruiterId = req.user.id;
  const jobId = req.params.jobId;

  const sql = `DELETE FROM jobs WHERE id=? AND recruiter_id=?`;
  db.query(sql, [jobId, recruiterId], (err, result) => {
    if (err) return res.status(500).json({ message: "Server error" });
    if (!result || result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "Job not found or you are not authorized" });
    }
    res.json({ message: "Job deleted successfully" });
  });
};
/* ================= APPLICANTS ================= */

// Get applicants for a job
exports.getJobApplicants = async (req, res) => {
  const recruiterId = req.user.id;
  try {
    const sql = `
      SELECT
        a.id AS application_id,
        a.status,
        a.applied_at,
        u.id AS candidate_id,
        u.email AS candidate_email,
        p.full_name,
        j.title AS job_title,
        (
          SELECT cd2.document_url FROM candidate_documents cd2
          WHERE cd2.candidate_id = u.id AND cd2.document_type = 'resume'
          ORDER BY cd2.uploaded_at DESC LIMIT 1
        ) AS resume_url
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN users u ON a.candidate_id = u.id
      LEFT JOIN user_profile p ON p.user_id = u.id
      WHERE j.recruiter_id = ?
      ORDER BY a.applied_at DESC
    `;

    const [results] = await db.query(sql, [recruiterId]);
    return res.json(results || []);
  } catch (err) {
    console.error("recruiter.getJobApplicants", err);
    return res.status(500).json({ message: "Failed to fetch applicants" });
  }
};

// Update application status
exports.updateApplicationStatus = (req, res) => {
  const recruiterId = req.user.id;
  const { applicationId } = req.params;
  const { status } = req.body;

  const sql = `
    UPDATE applications a
    JOIN jobs j ON a.job_id = j.id
    SET a.status = ?
    WHERE a.id = ?
      AND j.recruiter_id = ?
  `;

  db.query(sql, [status, applicationId, recruiterId], (err, result) => {
    if (err || result.affectedRows === 0) {
      return res.status(400).json({ message: "Status update failed" });
    }
    res.json({ message: "Application status updated" });
  });
};

/* ================= COMPANY ================= */

// Get recruiter company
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

exports.getRecruiterCompany = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const query = `
      SELECT
        c.id AS company_id,
        c.recruiter_id,
        c.company_name,
        c.website,
        c.location,
        c.industry,
        c.size_range,
        c.logo,
        c.registered_at,
        cv.id AS verification_id,
        cv.status AS summary_status,
        cv.verified_at,
        cv.verified_by,
        cv.rejection_reason AS summary_rejection_reason,
        cd.id AS document_id,
        cd.document_type,
        cd.document_url,
        cd.uploaded_at AS document_uploaded_at,
        COALESCE(cdv.status, 'pending') AS verification_status,
        cdv.rejection_reason,
        cdv.verified_at AS document_verified_at,
        cdv.verified_by AS document_verified_by,
        (SELECT COUNT(*) FROM jobs j WHERE j.company_id = c.id) AS total_jobs,
        (SELECT COUNT(*) FROM jobs j WHERE j.company_id = c.id AND j.status = 'active') AS active_jobs,
        (SELECT COUNT(*) FROM applications a JOIN jobs j2 ON a.job_id = j2.id WHERE j2.company_id = c.id) AS total_applicants
      FROM company c
      LEFT JOIN company_verification cv ON cv.id = (
        SELECT id FROM company_verification cv2 WHERE cv2.company_id = c.id ORDER BY cv2.id DESC LIMIT 1
      )
      LEFT JOIN company_documents cd ON cd.company_id = c.id
      LEFT JOIN company_document_verification cdv ON cdv.document_id = cd.id
      WHERE c.recruiter_id = ?
      ORDER BY cd.document_type, cd.uploaded_at DESC
    `;

    const [rows] = await db.query(query, [recruiterId]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "Company not found" });
    }

    const firstRow = rows[0];
    const documents = rows
      .filter((row) => row.document_id)
      .map((row) => ({
        document_id: row.document_id,
        document_type: row.document_type,
        document_url: row.document_url,
        uploaded_at: row.document_uploaded_at,
        status: row.verification_status,
        rejection_reason: row.rejection_reason,
        verified_at: row.document_verified_at,
        verified_by: row.document_verified_by,
      }));

    const company = {
      company_id: firstRow.company_id,
      recruiter_id: firstRow.recruiter_id,
      company_name: firstRow.company_name,
      website: firstRow.website,
      location: firstRow.location,
      industry: firstRow.industry,
      size_range: firstRow.size_range,
      logo: firstRow.logo,
      registered_at: firstRow.registered_at,
      verification_id: firstRow.verification_id,
      summary_status: firstRow.summary_status,
      verified_at: firstRow.verified_at,
      verified_by: firstRow.verified_by,
      summary_rejection_reason: firstRow.summary_rejection_reason,
      total_jobs: firstRow.total_jobs,
      active_jobs: firstRow.active_jobs,
      total_applicants: firstRow.total_applicants,
      documents,
    };

    const enriched = {
      ...company,
      ...deriveRecruiterProfileStatus(company),
    };

    console.log("Fetched recruiter company:", enriched);
    return res.json(enriched);
  } catch (err) {
    console.error("Fetch recruiter company failed", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.updateRecruiterCompany = async (req, res) => {
  const recruiterId = req.user.id;
  const { company_name, website, location } = req.body;

  const logo = req.files?.logo?.[0]?.filename || null;
  const companyDocuments = req.files?.company_documents || [];
  const legacyCompanyDocument = req.files?.company_document
    ? [req.files.company_document[0]]
    : [];
  const allCompanyDocs = [...companyDocuments, ...legacyCompanyDocument];
  const docTypeInput = req.body.company_document_type || req.body['company_document_type[]'];
  const documentTypes = Array.isArray(docTypeInput)
    ? docTypeInput
    : docTypeInput
    ? [docTypeInput]
    : [];

  const validDocumentTypes = ["registration", "tax", "address_proof"];

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [companyRows] = await conn.query(
      'SELECT id FROM company WHERE recruiter_id = ?',
      [recruiterId]
    );

    let companyId;
    if (companyRows.length === 0) {
      const [result] = await conn.query(
        `INSERT INTO company (recruiter_id, company_name, website, location, logo, registered_at)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [recruiterId, company_name || null, website || null, location || null, logo]
      );
      companyId = result.insertId;
    } else {
      companyId = companyRows[0].id;
      await conn.query(
        `UPDATE company
         SET company_name = ?, website = ?, location = ?, logo = COALESCE(?, logo)
         WHERE id = ?`,
        [company_name || null, website || null, location || null, logo, companyId]
      );
    }

    for (let i = 0; i < allCompanyDocs.length; i += 1) {
      const file = allCompanyDocs[i];
      const document_type = documentTypes[i];
      if (!file || !document_type) continue;
      if (!validDocumentTypes.includes(document_type)) {
        await conn.rollback();
        return res.status(400).json({ message: `Invalid company document type: ${document_type}` });
      }

      const [existingRejected] = await conn.query(
        `SELECT cd.id
         FROM company_documents cd
         JOIN company_document_verification cdv ON cdv.document_id = cd.id
         WHERE cd.company_id = ? AND cd.document_type = ? AND cdv.status = 'rejected'
         ORDER BY cd.id DESC LIMIT 1`,
        [companyId, document_type]
      );

      if (existingRejected.length > 0) {
        const documentId = existingRejected[0].id;
        await conn.query(
          'UPDATE company_documents SET document_url = ? WHERE id = ? AND company_id = ?',
          [file.filename, documentId, companyId]
        );
        await conn.query(
          `UPDATE company_document_verification
           SET status = 'pending', rejection_reason = NULL, verified_at = NULL, verified_by = NULL
           WHERE document_id = ?`,
          [documentId]
        );
      } else {
        const [inserted] = await conn.query(
          'INSERT INTO company_documents (company_id, document_type, document_url) VALUES (?, ?, ?)',
          [companyId, document_type, file.filename]
        );
        await conn.query(
          "INSERT INTO company_document_verification (document_id, status) VALUES (?, 'pending')",
          [inserted.insertId]
        );
      }
    }

    const [statusRows] = await conn.query(
      `SELECT COALESCE(cdv.status, 'pending') AS status, COUNT(*) AS count
       FROM company_documents cd
       LEFT JOIN company_document_verification cdv ON cdv.document_id = cd.id
       WHERE cd.company_id = ?
       GROUP BY status`,
      [companyId]
    );

    const summary = getCompanySummaryStatus(statusRows);
    await conn.query(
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

    await conn.commit();
    return res.json({
      message: allCompanyDocs.length > 0
        ? 'Company updated & documents submitted for verification'
        : 'Company updated successfully',
    });
  } catch (err) {
    await conn.rollback();
    console.error('recruiter.updateRecruiterCompany', err);
    return res.status(500).json({ message: 'Company update failed' });
  } finally {
    conn.release();
  }
};

exports.resubmitCompanyDocument = async (req, res) => {
  const recruiterId = req.user.id;
  const documentId = req.params.documentId;

  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT cd.id
       FROM company_documents cd
       JOIN company c ON c.id = cd.company_id
       JOIN company_document_verification cdv ON cdv.document_id = cd.id
       WHERE cd.id = ? AND c.recruiter_id = ? AND cdv.status = 'rejected'`,
      [documentId, recruiterId]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(400).json({ message: 'Only rejected documents can be resubmitted' });
    }

    await conn.query(
      'UPDATE company_documents SET document_url = ? WHERE id = ?',
      [req.file.filename, documentId]
    );

    await conn.query(
      `UPDATE company_document_verification
       SET status = 'pending', rejection_reason = NULL, verified_at = NULL, verified_by = NULL
       WHERE document_id = ?`,
      [documentId]
    );

    const [statusRows] = await conn.query(
      `SELECT COALESCE(cdv.status, 'pending') AS status, COUNT(*) AS count
       FROM company_documents cd
       LEFT JOIN company_document_verification cdv ON cdv.document_id = cd.id
       WHERE cd.company_id = (
         SELECT company_id FROM company_documents WHERE id = ?
       )
       GROUP BY status`,
      [documentId]
    );

    const summary = getCompanySummaryStatus(statusRows);
    const [companyRows] = await conn.query(
      `SELECT company_id FROM company_documents WHERE id = ? LIMIT 1`,
      [documentId]
    );

    if (companyRows.length > 0) {
      const companyId = companyRows[0].company_id;
      await conn.query(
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
    }

    await conn.commit();
    return res.json({ message: 'Document resubmitted for verification' });
  } catch (err) {
    await conn.rollback();
    console.error('recruiter.resubmitCompanyDocument', err);
    return res.status(500).json({ message: 'Document resubmission failed' });
  } finally {
    conn.release();
  }
};

function commitResponse(res, docUploaded) {
  db.commit((err) => {
    if (err) {
      return db.rollback(() => {
        res.status(500).json({ message: "Commit failed" });
      });
    }

    res.json({
      message: docUploaded
        ? "Company updated & document re-submitted for verification"
        : "Company updated successfully",
    });
  });
}

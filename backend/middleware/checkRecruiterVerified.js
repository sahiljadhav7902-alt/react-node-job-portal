const db = require("../config/db");

module.exports = async (req, res, next) => {
  const recruiterId = req.user.id;

  const CHECK_RECRUITER_VERIFIED_SQL = `
    SELECT id
    FROM recruiter_verification
    WHERE recruiter_id = ?
      AND status = 'approved'
  `;

  try {
    const [rows] = await db.query(CHECK_RECRUITER_VERIFIED_SQL, [recruiterId]);
    if (!rows || rows.length === 0) {
      return res.status(403).json({ message: 'Recruiter not verified. Access denied.' });
    }
    next();
  } catch (err) {
    console.error('checkRecruiterVerified error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const db = require("../config/db");

const checkCompanyVerified = async (req, res, next) => {
  const recruiterId = req.user.id;

  const companySql = `
    SELECT cv.status
    FROM company c
    JOIN company_verification cv ON cv.company_id = c.id
    WHERE c.recruiter_id = ?
    LIMIT 1
  `;

  try {
    const [rows] = await db.query(companySql, [recruiterId]);
    if (!rows || rows.length === 0) {
      return res.status(403).json({ message: 'Company verification not found' });
    }
    if (rows[0].status !== 'approved') {
      return res.status(403).json({ message: 'Company not verified yet' });
    }
    next();
  } catch (err) {
    console.error('checkCompanyVerified error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = checkCompanyVerified;

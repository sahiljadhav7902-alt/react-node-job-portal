const db = require("../config/db");
const { deriveCandidateProfileStatus } = require("../services/profileStatus");

const checkCandidateVerification = async (req, res, next) => {
  const candidateId = req.user.id;

  try {
    const [[profile]] = await db.query(
      `SELECT up.full_name FROM user_profile up WHERE up.user_id = ?`,
      [candidateId]
    );

    const [documents] = await db.query(
      `SELECT cd.document_type,
              COALESCE(dv.status, 'pending') AS verification_status
       FROM candidate_documents cd
       LEFT JOIN document_verification dv ON dv.document_id = cd.id
       WHERE cd.candidate_id = ?`,
      [candidateId]
    );

    const { profileStatus } = deriveCandidateProfileStatus(profile, documents);
    if (profileStatus !== "complete") {
      return res.status(403).json({
        message:
          "Please verify your candidate profile and approved documents before applying.",
      });
    }

    next();
  } catch (err) {
    console.error("checkCandidateVerification error", err);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = checkCandidateVerification;

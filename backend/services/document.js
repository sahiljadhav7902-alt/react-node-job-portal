

/**
 * Admin – group pending candidate documents
 */
exports.groupCandidatesWithDocuments = (rows) => {
  const map = new Map();

  for (const row of rows) {
    if (!map.has(row.user_id)) {
      map.set(row.user_id, {
        user_id: row.user_id,
        email: row.email,
        full_name: row.full_name,
        phone: row.phone,
        skills: row.skills,
        experience: row.experience,
        education: row.education,
        documents: []
      });
    }

    map.get(row.user_id).documents.push({
      document_id: row.document_id,
      document_type: row.document_type,
      document_url: row.document_url,
      status: row.status,
      rejection_reason: row.rejection_reason,
      verified_at: row.verified_at
    });
  }

  return Array.from(map.values());
};

exports.groupCompaniesWithDocuments = (rows) => {
  const map = new Map();

  for (const row of rows) {
    if (!map.has(row.company_id)) {
      map.set(row.company_id, {
        company_id: row.company_id,
        company_name: row.company_name,
        company_location: row.company_location,
        website: row.website,
        logo: row.logo,
        recruiter_email: row.recruiter_email,
        registered_at: row.registered_at,
        documents: []
      });
    }

    if (row.document_id) {
      map.get(row.company_id).documents.push({
        document_id: row.document_id,
        document_type: row.document_type,
        document_url: row.document_url,
        status: row.status,
        rejection_reason: row.rejection_reason,
        verified_at: row.verified_at
      });
    }
  }

  return Array.from(map.values());
};

const REQUIRED_CANDIDATE_DOC_TYPES = ["resume", "id_proof", "certificate"];
const REQUIRED_COMPANY_DOC_TYPES = ["registration", "tax", "address_proof"];

function deriveCandidateProfileStatus(profile, documents = []) {
  if (!profile || !profile.full_name) {
    return {
      profileCompleted: false,
      profileStatus: "incomplete",
    };
  }

  const documentMap = new Map();
  for (const doc of documents) {
    documentMap.set(doc.document_type, doc);
  }

  const missingDocuments = REQUIRED_CANDIDATE_DOC_TYPES.filter(
    (type) => !documentMap.has(type)
  );
  if (missingDocuments.length > 0) {
    return {
      profileCompleted: false,
      profileStatus: "incomplete",
      missingDocuments,
    };
  }

  const statuses = REQUIRED_CANDIDATE_DOC_TYPES.map(
    (type) => documentMap.get(type)?.verification_status || "pending"
  );

  if (statuses.some((status) => status === "rejected")) {
    return {
      profileCompleted: false,
      profileStatus: "rejected",
    };
  }

  if (statuses.some((status) => status === "pending")) {
    return {
      profileCompleted: false,
      profileStatus: "pending_review",
    };
  }

  return {
    profileCompleted: true,
    profileStatus: "complete",
  };
}

function deriveRecruiterProfileStatus(company) {
  if (!company) {
    return {
      profileCompleted: false,
      profileStatus: "incomplete",
    };
  }

  // If company documents are present, derive status from the current doc set.
  if (Array.isArray(company.documents) && company.documents.length > 0) {
    if (!company.company_name || !company.website || !company.location) {
      return {
        profileCompleted: false,
        profileStatus: "incomplete",
      };
    }

    const documentMap = new Map();
    for (const doc of company.documents) {
      documentMap.set(doc.document_type, doc);
    }

    const missingDocuments = REQUIRED_COMPANY_DOC_TYPES.filter(
      (type) => !documentMap.has(type)
    );
    if (missingDocuments.length > 0) {
      return {
        profileCompleted: false,
        profileStatus: "incomplete",
        missingDocuments,
      };
    }

    const statuses = REQUIRED_COMPANY_DOC_TYPES.map(
      (type) => documentMap.get(type)?.status || "pending"
    );

    if (statuses.some((status) => status === "rejected")) {
      return {
        profileCompleted: false,
        profileStatus: "rejected",
      };
    }

    if (statuses.some((status) => status === "pending")) {
      return {
        profileCompleted: false,
        profileStatus: "pending_review",
      };
    }

    return {
      profileCompleted: true,
      profileStatus: "complete",
    };
  }

  const status = company.summary_status || company.status || company.verification_status || "pending";

  if (status === "approved") {
    return {
      profileCompleted: true,
      profileStatus: "complete",
    };
  }

  if (status === "rejected") {
    return {
      profileCompleted: false,
      profileStatus: "rejected",
    };
  }

  return {
    profileCompleted: false,
    profileStatus: "pending_review",
  };
}

module.exports = {
  deriveCandidateProfileStatus,
  deriveRecruiterProfileStatus,
};

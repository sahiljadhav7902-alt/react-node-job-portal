// ============================================================
// recruiterRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const rbac = require('../middleware/rbac');
const uploadDocument = require('../middleware/multer');
const ctrl = require('../controller/recruiterController');

const guard = [verifyToken, rbac(['recruiter'])];

// Profile
router.get('/profile',       verifyToken, rbac(['recruiter']), ctrl.getProfile);
router.post('/profile',      verifyToken, rbac(['recruiter']), ctrl.updateProfile);
router.get('/verification',  verifyToken, rbac(['recruiter']), ctrl.getVerification);
router.post('/verification', verifyToken, rbac(['recruiter']), uploadDocument.single('document'), ctrl.submitVerification);
router.patch('/verification/:id/resubmit', verifyToken, rbac(['recruiter']), uploadDocument.single('document'), ctrl.resubmitVerification);

// Dashboard
router.get('/dashboard',    ...guard, ctrl.getDashboardData);

// Company
router.get('/company',      ...guard, ctrl.getRecruiterCompany);
router.post('/addCompany',  ...guard, uploadDocument.fields([
  { name: 'logo', maxCount: 1 },
  { name: 'company_documents', maxCount: 3 },
  { name: 'company_document', maxCount: 1 }
]), ctrl.updateRecruiterCompany);
router.patch('/company/document/:documentId/resubmit', ...guard, uploadDocument.single('company_document'), ctrl.resubmitCompanyDocument);

// Jobs
router.get('/jobs',              ...guard, ctrl.getMyJobs);
router.post('/jobs',             ...guard, ctrl.createJob);
router.get('/jobs/:jobId',       ...guard, ctrl.getJobById);
router.put('/jobs/:jobId',       ...guard, ctrl.updateJob);
router.delete('/jobs/:jobId',    ...guard, ctrl.deleteJob);

// Applicants
router.get('/job/applicants',                        ...guard, ctrl.getJobApplicants);
router.patch('/applications/:applicationId/status',  ...guard, ctrl.updateApplicationStatus);

module.exports = router;

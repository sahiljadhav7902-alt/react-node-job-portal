// ============================================================
// candidateRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const rbac = require('../middleware/rbac');
const uploadDocument = require('../middleware/multer');
const checkCandidateVerification = require('../middleware/checkCandidateVerification');
const ctrl = require('../controller/candidateController');

const guard = [verifyToken, rbac(['candidate'])];

// Profile
router.get('/profile',      ...guard, ctrl.getCandidateProfile);
router.post('/profile',     ...guard, uploadDocument.array('documents', 5), ctrl.createOrUpdateProfile);

// Dashboard
router.get('/dashboard',    ...guard, ctrl.getDashboard);

// Documents
router.get('/documents',    ...guard, ctrl.listDocuments);
router.post('/documents',   ...guard, uploadDocument.single('document'), ctrl.uploadDocument);
router.delete('/documents/:documentId', ...guard, ctrl.deleteDocument);
router.patch('/documents/:id/resubmit', ...guard, uploadDocument.single('document'), ctrl.resubmitDocument);

// Applications
router.get('/applications', ...guard, ctrl.getApplications);
router.post('/apply',       ...guard, checkCandidateVerification, ctrl.applyToJob);
router.delete('/applications/:applicationId', ...guard, ctrl.withdrawApplication);

// Saved jobs
router.get('/saved-jobs',           ...guard, ctrl.getSavedJobs);
router.post('/saved-jobs',          ...guard, ctrl.saveJob);
router.delete('/saved-jobs/:jobId', ...guard, ctrl.unsaveJob);

module.exports = router;

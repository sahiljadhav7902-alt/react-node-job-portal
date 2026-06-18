// ============================================================
// adminRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const rbac = require('../middleware/rbac');
const ctrl = require('../controller/adminController');

const guard = [verifyToken, rbac(['admin'])];

// Dashboard
router.get('/dashboard',                         ...guard, ctrl.dashboard);
// Reports
router.get('/reports',                           ...guard, ctrl.reports);
// Users
router.get('/users',                             ...guard, ctrl.users);
router.patch('/user/:id/status',                 ...guard, ctrl.activateUser);
// Candidate verification
router.get('/candidates/pending',                ...guard, ctrl.pendingCandidate);
router.patch('/candidate/document/:documentId/approve', ...guard, ctrl.candidateApprove);
router.patch('/candidate/document/:documentId/reject',  ...guard, ctrl.candidateReject);
// Recruiter verification
router.get('/recruiters/pending',                ...guard, ctrl.pendingRecruiter);
router.patch('/recruiter/:verificationId/approve', ...guard, ctrl.recruiterApprove);
router.patch('/recruiter/:verificationId/reject',  ...guard, ctrl.recruiterReject);
// Jobs
router.get('/jobs',                              ...guard, ctrl.allJobs);
router.get('/jobs/pending',                      ...guard, ctrl.pendingJobs);
router.patch('/job/:jobId/approve',              ...guard, ctrl.verifyJob);
router.patch('/job/:jobId/reject',               ...guard, ctrl.rejectJob);
router.patch('/job/:jobId/status',               ...guard, ctrl.updateJobStatus);
// Companies
router.get('/companies',                         ...guard, ctrl.allCompanies);
router.get('/companies/pending',                 ...guard, ctrl.pendingCompanies);
router.patch('/company/:companyId/status',       ...guard, ctrl.updateCompanyStatus);
router.patch('/company/:verificationId/approve', ...guard, ctrl.verifyCompany);
router.patch('/company/:verificationId/reject',  ...guard, ctrl.rejectCompany);
router.patch('/company/document/:documentId/approve', ...guard, ctrl.companyDocumentApprove);
router.patch('/company/document/:documentId/reject',  ...guard, ctrl.companyDocumentReject);
// Skills CRUD
router.get('/skills',                            ...guard, ctrl.skills);
router.post('/skills',                           ...guard, ctrl.createSkill);
router.put('/skills/:skillId',                   ...guard, ctrl.updateSkill);
router.delete('/skills/:skillId',                ...guard, ctrl.deleteSkill);
// Categories CRUD
router.get('/categories',                        ...guard, ctrl.categories);
router.post('/categories',                       ...guard, ctrl.createCategory);
router.put('/categories/:categoryId',            ...guard, ctrl.updateCategory);
router.delete('/categories/:categoryId',         ...guard, ctrl.deleteCategory);
// Search logs
router.get('/search-logs',                       ...guard, ctrl.searchLogs);

module.exports = router;

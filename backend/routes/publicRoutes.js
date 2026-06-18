// backend/routes/publicRoutes.js//seo
//ADD THESE NEW LINES to your existing publicRoutes.js 

const express = require('express');
const router  = express.Router();
const pub     = require('../controller/publicController');

// Existing 
router.get('/home',              pub.home);
router.get('/skills',            pub.skills);
router.get('/categories',        pub.categories);
router.get('/jobs',              pub.jobs);
router.get('/jobs/:jobId',       pub.jobDetails);
router.post('/search-logs',      pub.logSearch);

// NEW endpoints
// Autocomplete / suggestions  →  GET /api/public/suggest?q=java
router.get('/suggest',           pub.suggest);

// Trending keywords            →  GET /api/public/trending-keywords
router.get('/trending-keywords', pub.trendingKeywords);

// Skill match score            →  GET /api/public/jobs/:jobId/match?skill_ids=1,2,5
router.get('/jobs/:jobId/match', pub.jobMatchScore);

// Guest saved jobs detail      →  GET /api/public/saved-jobs?ids=1,2,3
router.get('/saved-jobs',        pub.savedJobsDetail);
// 

module.exports = router;
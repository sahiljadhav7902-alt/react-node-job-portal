# NewJourney — Job Portal

> A full-stack, multi-role job portal connecting candidates, recruiters, and administrators.
> Built with React 19, Node.js/Express, and MySQL.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack & Versions](#tech-stack--versions)
3. [Dependencies](#dependencies)
4. [Project Structure](#project-structure)
5. [Database Schema](#database-schema)
6. [Authentication & Security](#authentication--security)
7. [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
8. [Search Engine](#search-engine)
9. [API Reference](#api-reference)
10. [Frontend Routes](#frontend-routes)
11. [Setup Instructions](#setup-instructions)
12. [Environment Variables](#environment-variables)
13. [File Uploads](#file-uploads)
14. [Improvements Needed](#improvements-needed)

---

## Overview

NewJourney is a role-based job portal with three distinct user experiences:

| Role | Capabilities |
|------|-------------|
| **Candidate** | Browse jobs, apply, upload documents, track verification status |
| **Recruiter** | Manage company profile, post/edit/delete jobs, review applicants |
| **Admin** | Verify users, companies, jobs; manage skills, categories, search logs |

---

## Tech Stack & Versions

### Frontend

| Technology | Version |
|-----------|---------|
| React | 19.x |
| React Router DOM | 7.x |
| Tailwind CSS | 4.x |
| Vite | Latest |
| Lucide React | Latest |

### Backend

| Technology | Version |
|-----------|---------|
| Node.js | 18+ |
| Express | 4.x |
| mysql2 | Latest |
| jsonwebtoken (JWT) | Latest |
| bcrypt | Latest |
| multer | Latest |
| dotenv | Latest |

### Database

| Technology | Version |
|-----------|---------|
| MySQL | 8.0.43 |
| Charset | utf8mb4 / utf8mb4_0900_ai_ci |

---

## Dependencies

### Backend (`backend/package.json`)

```json
{
  "dependencies": {
    "bcrypt": "^5.x",
    "dotenv": "^16.x",
    "express": "^4.x",
    "jsonwebtoken": "^9.x",
    "multer": "^1.x",
    "mysql2": "^3.x"
  }
}
```

### Frontend (`frontend/package.json`)

```json
{
  "dependencies": {
    "lucide-react": "latest",
    "react": "^19.x",
    "react-dom": "^19.x",
    "react-router-dom": "^7.x"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "latest",
    "tailwindcss": "^4.x",
    "vite": "latest"
  }
}
```

---

## Project Structure

```
newjourney/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   └── react.svg
│   │   ├── common/                        # Public-facing pages
│   │   │   ├── Home.jsx                   # Landing page with stats + featured jobs
│   │   │   ├── Jobs.jsx                   # Job listing with full search UI
│   │   │   ├── JobDetails.jsx             # Single job detail + apply button
│   │   │   ├── commonLogin.jsx            # Shared login page
│   │   │   ├── commonRegister.jsx         # Shared registration page
│   │   │   ├── companies.jsx              # Public companies page
│   │   │   ├── PublicLayout.jsx           # Layout wrapper for public pages
│   │   │   ├── PublicNavbar.jsx           # Public navigation bar
│   │   │   └── NotFound.jsx              # 404 page
│   │   ├── component/
│   │   │   ├── admin/
│   │   │   │   ├── AdminNavbar.jsx
│   │   │   │   ├── AdminSidebar.jsx
│   │   │   │   └── AdminFooter.jsx
│   │   │   ├── candidate/
│   │   │   │   ├── CandidateNavbar.jsx
│   │   │   │   └── CandidateSidebar.jsx
│   │   │   ├── recruiter/
│   │   │   │   ├── RecruiterNavbar.jsx
│   │   │   │   └── RecruiterSidebar.jsx
│   │   │   └── common/
│   │   │       └── ProtectedRoute.jsx     # JWT + role guard for frontend routes
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminLayout.jsx
│   │   │   │   ├── AdminDashboard.jsx     # Platform-wide stats
│   │   │   │   ├── AdminData.jsx          # Data hub index
│   │   │   │   ├── AdminUser.jsx          # User management + toggle active
│   │   │   │   ├── JobManage.jsx          # All jobs moderation
│   │   │   │   ├── CompanyManage.jsx      # Company moderation
│   │   │   │   ├── SkillsManage.jsx       # Skills CRUD
│   │   │   │   ├── CategoriesManage.jsx   # Categories CRUD
│   │   │   │   ├── SearchLogs.jsx         # Search activity viewer
│   │   │   │   ├── VerificationCandidate.jsx
│   │   │   │   ├── VerificationRecruiter.jsx
│   │   │   │   ├── VerificationJob.jsx
│   │   │   │   ├── VerificationCompany.jsx
│   │   │   │   └── Areport.jsx            # Admin reports (placeholder)
│   │   │   ├── candidate/
│   │   │   │   ├── CandidateLayout.jsx
│   │   │   │   ├── CandidateDashboard.jsx
│   │   │   │   ├── CCompleProfile.jsx     # Full profile + skills + docs
│   │   │   │   ├── CandidateDocuments.jsx
│   │   │   │   └── CandidateApplications.jsx
│   │   │   └── recruiter/
│   │   │       ├── RecruiterLayout.jsx
│   │   │       ├── RecruiterDashboard.jsx
│   │   │       ├── RecruiterCompany.jsx   # Company profile management
│   │   │       ├── RecruiterPostJob.jsx   # Create + edit job (shared)
│   │   │       ├── RecruiterJobs.jsx      # Jobs list
│   │   │       ├── RecruiterApplicants.jsx
│   │   │       └── RecruiterProfile.jsx   # (placeholder)
│   │   ├── App.jsx                        # Route map
│   │   ├── main.jsx                       # React entry point
│   │   ├── App.css
│   │   └── index.css
│   ├── .env
│   └── package.json
│
├── backend/
│   ├── config/
│   │   └── db.js                          # MySQL connection pool
│   ├── controller/
│   │   ├── authController.js              # Register, login, JWT verify
│   │   ├── adminController.js             # All admin business logic
│   │   ├── recruiterController.js         # Recruiter business logic
│   │   ├── candidateController.js         # Candidate profile + docs
│   │   └── publicController.js            # Public jobs search + home data
│   ├── middleware/
│   │   ├── verifyToken.js                 # JWT decode + attach req.user
│   │   ├── rbac.js                        # Role-based access control guard
│   │   ├── checkRecruiterVerified.js      # Blocks unverified recruiters
│   │   ├── checkCompanyVerified.js        # Blocks unverified companies
│   │   └── multer.js                      # File upload handler (5MB, pdf/jpg/png)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── publicRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── candidateRoutes.js
│   │   └── recruiterRoutes.js
│   ├── services/
│   │   └── profileStatus.js               # Compute candidate profile_status
│   ├── utils/                             # Utility helpers
│   ├── uploads/
│   │   ├── candidate/documents/
│   │   └── recruiter/documents/
│   ├── server.js                          # Express app entry point
│   ├── .env
│   └── package.json
│
└── jop_portal (1).sql                     # Full MySQL seed dump
```

---

## Database Schema

MySQL 8.0.43 — Engine: InnoDB, Charset: `utf8mb4`

### Tables

| Table | Primary Key | Description |
|-------|------------|-------------|
| `users` | `id` | All accounts: admin, recruiter, candidate |
| `user_profile` | `id` | Candidate profile data |
| `jobs` | `id` | Job postings |
| `applications` | `id` | Candidate job applications |
| `company` | `id` | Recruiter company profiles |
| `candidate_documents` | `id` | Uploaded files (resume, id_proof, certificate) |
| `document_verification` | `id` | Approval state for candidate documents |
| `recruiter_verification` | `id` | Recruiter approval state |
| `company_verification` | `id` | Company approval state |
| `job_categories` | `id` | Job categories |
| `skills` | `id` | Skill definitions (name + slug + category) |
| `job_skills` | `(job_id, skill_id)` | Many-to-many: jobs ↔ skills |
| `candidate_skills` | `(candidate_id, skill_id)` | Many-to-many: candidates ↔ skills |
| `search_logs` | `id` | Keyword and skill search activity |

### Key Column Details

**`users`**
```sql
id, email (UNIQUE), password (bcrypt), role ENUM('admin','recruiter','candidate'),
is_active TINYINT(1), last_login, created_at
INDEX: idx_users_role(role)
```

**`jobs`**
```sql
id, title, description, location, job_type, remote_type ENUM('onsite','hybrid','remote'),
experience_level ENUM('entry','mid','senior','lead'),
salary_min, salary_max, status ENUM('active','inactive','pending','rejected'),
company_id FK, category_id FK, recruiter_id FK,
created_at, expires_at, application_deadline
FULLTEXT INDEX on (title, description) — used by the search engine
```

**`skills`**
```sql
id, name (UNIQUE), slug (UNIQUE), category, created_at
Seed data: Java, Spring Boot, Python, Node.js, Laravel, React, Vue.js,
           TypeScript, MySQL, PostgreSQL, MongoDB, Docker, AWS, Git,
           REST API, Search Engine Optimization
```

**`user_profile`**
```sql
profile_status ENUM('incomplete','pending_review','rejected','complete')
```

**`company_verification` / `recruiter_verification`**
```sql
status ENUM('pending','approved','rejected'), verified_at, verified_by FK(users.id)
```

**`candidate_skills`**
```sql
years_exp TINYINT, proficiency ENUM('beginner','intermediate','advanced','expert')
```

**`applications`**
```sql
status ENUM('applied','shortlisted','rejected','hired')
UNIQUE KEY uq_application (job_id, candidate_id) — prevents duplicate applications
```

---

## Authentication & Security

Authentication is handled with **JSON Web Tokens (JWT)** via the `jsonwebtoken` package.

### Flow

```
POST /api/auth/register  →  bcrypt.hash(password, 10)  →  INSERT users + user_profile (transaction)
POST /api/auth/login     →  bcrypt.compare()  →  jwt.sign({ id, email, role }, JWT_SECRET)
GET  /api/auth/verify    →  verifyToken middleware  →  return decoded user
```

### `verifyToken` Middleware (`middleware/verifyToken.js`)

```
Authorization: Bearer <token>
  ↓
jwt.verify(token, JWT_SECRET)
  ↓
req.user = { id, email, role }
  ↓
next()
```

Returns `401` if token is missing or invalid/expired.

### Password Security

- bcrypt with salt rounds = 10
- Passwords never returned in any API response
- All protected routes go through `verifyToken` before any business logic

---

## Role-Based Access Control (RBAC)

### Middleware Stack (`middleware/rbac.js`)

```
verifyToken  →  rbac(['admin'])          — admin-only routes
verifyToken  →  rbac(['recruiter'])      — recruiter-only routes
verifyToken  →  rbac(['candidate'])      — candidate-only routes
verifyToken  →  rbac(['admin','recruiter','candidate'])  — any authenticated user
```

The `rbac` middleware checks `req.user.role` against an `allowedRoles` array. Returns `403` on mismatch.

### Extended Verification Guards

| Middleware | Purpose |
|-----------|---------|
| `checkRecruiterVerified` | Queries `recruiter_verification` — blocks if not `approved` |
| `checkCompanyVerified` | Queries `company_verification` — blocks if company not `approved` |

### Frontend Route Protection (`ProtectedRoute.jsx`)

```
localStorage token  →  /api/auth/verify  →  check role  →  render or redirect
```

Routes are protected at both the API layer (JWT + RBAC) and the client layer (ProtectedRoute).

### Role Capabilities Summary

| Action | Public | Candidate | Recruiter | Admin |
|--------|--------|-----------|-----------|-------|
| Browse jobs | ✅ | ✅ | ✅ | ✅ |
| Apply to jobs | ❌ | ✅ | ❌ | ❌ |
| Post jobs | ❌ | ❌ | ✅ (verified) | ❌ |
| Verify users | ❌ | ❌ | ❌ | ✅ |
| Manage skills/categories | ❌ | ❌ | ❌ | ✅ |
| View search logs | ❌ | ❌ | ❌ | ✅ |

---

## Search Engine

The job search engine is implemented in `controller/publicController.js` (`exports.jobs`).

### Features

- **Full-text search** (`MATCH … AGAINST … IN BOOLEAN MODE`) on `jobs.title` and `jobs.description`
- **Fallback LIKE** on title and company name when full-text index is unavailable
- **Multi-skill AND filter** — each `skill_id` gets its own `INNER JOIN` so only jobs matching ALL selected skills are returned
- **8 filter dimensions**: keyword, location, category, skills, job_type, remote_type, experience_level, salary range
- **Pagination**: `page` + `per_page` (capped 5–50), returns `{ jobs, pagination: { page, perPage, total } }`
- **Search logging**: every search writes to `search_logs` table for admin analytics
- **Skill hydration**: returns each job's skills as `[{ id, name }]` array (parsed from GROUP_CONCAT)

### Search Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | Keyword — searches title, description, company name |
| `location` | string | Partial location match (LIKE) |
| `category_id` | int | Exact job category |
| `skill_ids` | string | Comma-separated skill IDs — AND match |
| `job_type` | string | e.g. `Full-time`, `Part-time`, `Contract` |
| `remote_type` | string | `onsite` \| `hybrid` \| `remote` |
| `experience_level` | string | `entry` \| `mid` \| `senior` \| `lead` |
| `salary_min` | number | Minimum salary_min |
| `salary_max` | number | Maximum salary_max |
| `page` | int | Page number (default 1) |
| `per_page` | int | Results per page (default 10, max 50) |

### Example Request

```
GET /api/public/jobs?q=react&location=Mumbai&skill_ids=6,8&remote_type=hybrid&page=1&per_page=10
```

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/login` | None | Login, returns JWT |
| POST | `/register` | None | Register new user (candidate/recruiter) |
| GET | `/verify` | JWT | Verify token, return user info |

**Login request body:**
```json
{ "email": "user@example.com", "password": "secret" }
```

**Register request body:**
```json
{ "email": "user@example.com", "password": "secret", "role": "candidate" }
```

---

### Public — `/api/public`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/home` | None | Featured jobs, companies, platform stats |
| GET | `/jobs` | None | Paginated job search with all filters |
| GET | `/jobs/:jobId` | None | Single job detail |
| GET | `/skills` | None | All skills list |
| GET | `/categories` | None | All categories list |

---

### Admin — `/api/admin`

All routes require: `verifyToken` + `rbac(['admin'])`

**Dashboard & Users**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Platform stats (users, jobs, companies, applications) |
| GET | `/users` | List all non-admin users |
| PATCH | `/user/:id/status` | Activate or deactivate a user |

**Candidate Verification**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/candidates/pending` | List candidates with pending documents |
| PATCH | `/candidate/document/:documentId/approve` | Approve a document |
| PATCH | `/candidate/document/:documentId/reject` | Reject a document |

**Recruiter Verification**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recruiters/pending` | Pending recruiter verifications |
| PATCH | `/recruiter/:verificationId/approve` | Approve recruiter |
| PATCH | `/recruiter/:verificationId/reject` | Reject recruiter |

**Job Management**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/jobs` | All jobs across platform |
| GET | `/jobs/pending` | Jobs pending approval |
| PATCH | `/job/:jobId/approve` | Approve job |
| PATCH | `/job/:jobId/reject` | Reject job |
| PATCH | `/job/:jobId/status` | Update job status |

**Company Management**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/companies` | All companies |
| GET | `/companies/pending` | Companies pending verification |
| PATCH | `/company/:companyId/status` | Update company status |
| PATCH | `/company/:verificationId/approve` | Approve company |
| PATCH | `/company/:verificationId/reject` | Reject company |

**Skills CRUD**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/skills` | List all skills |
| POST | `/skills` | Create skill `{ name, slug, category }` |
| PUT | `/skills/:skillId` | Update skill |
| DELETE | `/skills/:skillId` | Delete skill |

**Categories CRUD**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | List all categories |
| POST | `/categories` | Create category `{ name }` |
| PUT | `/categories/:categoryId` | Update category |
| DELETE | `/categories/:categoryId` | Delete category |

**Search Logs**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/search-logs` | View all search activity logs |

---

### Recruiter — `/api/recruiter`

All routes require: `verifyToken` + `rbac(['recruiter'])`
Job posting routes also require: `checkRecruiterVerified` + `checkCompanyVerified`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Recruiter stats |
| GET | `/company` | Get own company profile |
| POST | `/addCompany` | Create or update company + submit for verification |
| GET | `/jobs` | List own jobs |
| POST | `/jobs` | Create job posting |
| GET | `/jobs/:jobId` | Get single job |
| PUT | `/jobs/:jobId` | Update job |
| DELETE | `/jobs/:jobId` | Delete job |
| GET | `/job/applicants` | List applicants across jobs |
| PATCH | `/applications/:applicationId/status` | Update application status |

---

### Candidate — `/api/candidate`

All routes require: `verifyToken` + `rbac(['candidate'])`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get own profile with documents and verification status |
| POST | `/profile` | Create or update profile (skills, experience, education) |

---

### Static Files

| Route | Description |
|-------|-------------|
| `GET /uploads/*` | Serve uploaded documents and company logos |

---

## Frontend Routes

| Path | Component | Protection |
|------|-----------|-----------|
| `/` | `Home` | Public |
| `/jobs` | `JobList` | Public |
| `/jobs/:jobId` | `JobDetails` | Public |
| `/login` | `CommonLogin` | Public |
| `/register` | `CommonRegister` | Public |
| `/admin/dashboard` | `AdminDashboard` | Admin only |
| `/admin/users` | `AdminUser` | Admin only |
| `/admin/job-manage` | `JobManage` | Admin only |
| `/admin/job-verification` | `VerificationJob` | Admin only |
| `/admin/company-manage` | `CompanyManage` | Admin only |
| `/admin/company-verification` | `VerificationCompany` | Admin only |
| `/admin/candidate-verification` | `VerificationCandidate` | Admin only |
| `/admin/recruiter-verification` | `VerificationRecruiter` | Admin only |
| `/admin/skills` | `SkillsManage` | Admin only |
| `/admin/categories` | `CategoriesManage` | Admin only |
| `/admin/search-logs` | `SearchLogs` | Admin only |
| `/admin/data` | `AdminData` | Admin only |
| `/candidate/dashboard` | `CandidateDashboard` | Candidate only |
| `/candidate/profile` | `CCompleProfile` | Candidate only |
| `/candidate/applications` | `CandidateApplications` | Candidate only |
| `/candidate/documents` | `CandidateDocuments` | Candidate only |
| `/recruiter/dashboard` | `RecruiterDashboard` | Recruiter only |
| `/recruiter/company` | `RecruiterCompany` | Recruiter only |
| `/recruiter/post-job` | `RecruiterPostJob` | Recruiter only |
| `/recruiter/jobs` | `RecruiterJobs` | Recruiter only |
| `/recruiter/jobs/edit/:jobId` | `RecruiterPostJob` | Recruiter only |
| `/recruiter/applicants` | `RecruiterApplicants` | Recruiter only |
| `*` | Redirect to `/` | — |

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm

### 1. Database Setup

```sql
CREATE DATABASE job_portal;
```

```bash
mysql -u root -p job_portal < "jop_portal (1).sql"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=job_portal
JWT_SECRET=your_strong_random_secret
```

```bash
npm start
```

Backend runs at: `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_API_URL=http://localhost:3000
```

```bash
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Environment Variables

### Backend

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASS` | MySQL password | `your_password` |
| `DB_NAME` | Database name | `job_portal` |
| `JWT_SECRET` | Secret for signing JWTs | `a_long_random_string` |

### Frontend

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend base URL | `http://localhost:3000` |

---

## File Uploads

Handled by `multer` middleware:

| Setting | Value |
|---------|-------|
| Max file size | 5 MB |
| Allowed types | PDF, JPG, JPEG, PNG |
| Candidate upload path | `uploads/candidate/documents/` |
| Recruiter upload path | `uploads/recruiter/documents/` |
| Filename format | `{timestamp}-{random}.{ext}` |

Files are served statically at `/uploads/*`.

---

## Improvements Needed

### 🔐 Authentication & JWT

1. **JWT refresh tokens** — Current implementation issues long-lived access tokens with no refresh mechanism. Add a `refreshToken` endpoint and short-lived access tokens (15 min) + long-lived refresh tokens (7 days) stored in httpOnly cookies.
2. **Token blacklisting on logout** — Currently tokens are valid until expiry after logout. Use Redis or a DB table to blacklist invalidated tokens.
3. **JWT expiry not set** — Confirm `jwt.sign()` includes `expiresIn`. If not, tokens never expire — a critical security flaw.
4. **Rate limiting on `/api/auth/login`** — Add `express-rate-limit` to prevent brute-force attacks.
5. **HTTPS enforcement** — Add HTTPS in production; use `helmet` middleware for security headers.

### 👤 RBAC

6. **`checkCompanyVerified` gap** — Recruiter can post jobs only if company is verified, but `GET /recruiter/company` doesn't enforce this — add the check or return clear UI state.
7. **Admin role self-protection** — There's no guard preventing an admin from deactivating their own account via `PATCH /admin/user/:id/status`. Add a self-check.
8. **Permission granularity** — RBAC currently uses flat roles. Consider adding a `permissions` table for finer-grained control as the app grows (e.g., a "moderator" sub-role).

### 🔍 Search Engine

9. **MySQL FULLTEXT index may be missing** — The search uses `MATCH(j.title, j.description) AGAINST (...)` but the SQL dump doesn't confirm a FULLTEXT index on those columns. Add it explicitly:
   ```sql
   ALTER TABLE jobs ADD FULLTEXT INDEX ft_jobs_search (title, description);
   ```
10. **Search logging is not async** — The search log write happens synchronously in the search response path. Move it to a fire-and-forget (don't `await` it, or use a queue) to avoid slowing down search responses.
11. **Skill AND logic is slow at scale** — The current per-skill INNER JOIN approach works but generates large queries for many skills. At scale, replace with:
    ```sql
    HAVING COUNT(DISTINCT js.skill_id) = N  -- where N = number of requested skills
    ```
12. **No search result caching** — Frequently run searches hit the DB every time. Add Redis caching with a short TTL (e.g., 60 seconds) keyed by the full query string.
13. **`q` parameter is vulnerable to LIKE injection** — The `%` character in `q` is escaped, but other special characters (e.g., `_`) are not. Escape fully:
    ```js
    q.replace(/[%_\\]/g, '\\$&')
    ```

### 🗃 Database

14. **`user_profile.skills` is a plain TEXT column** — Skills are stored as a comma-separated string (`"Java, Spring Boot, MySQL"`) in `user_profile.skills` but there is also a proper `candidate_skills` junction table. The TEXT column is redundant and creates inconsistency — remove it and use only `candidate_skills`.
15. **Missing FULLTEXT index** — As noted above, add the FULLTEXT index on `jobs(title, description)` in the SQL schema.
16. **No `updated_at` on `jobs` table** — Add an `updated_at` timestamp for auditing and sorting by recently modified.
17. **Cascading deletes for verification records** — Verify all `ON DELETE CASCADE` chains work correctly, especially when a recruiter's company is deleted — the company_verification record must clean up.

### 🖥 Backend Code Quality

18. **Callback hell in `authController.js`** — The registration flow uses deeply nested callbacks (4 levels). Refactor to use `async/await` with `mysql2/promise` for readability and easier error handling.
19. **No input validation library** — Add `express-validator` or `joi` for structured input validation on all POST/PATCH routes instead of manual `if (!field)` checks.
20. **Error messages leak internal detail** — Some error responses expose raw DB error messages. Standardize to generic messages in production.
21. **No centralized error handler** — Add a global Express error-handling middleware `(err, req, res, next)` to catch unhandled errors.
22. **`console.error` in production** — Replace with a proper logger like `winston` or `pino` with log levels and structured output.

### ⚛ Frontend

23. **Placeholder pages** — `/candidate/saved-jobs` renders a plain `<div>Saved Jobs</div>`. Implement the saved jobs feature or remove the route until ready.
24. **No loading/error boundaries** — Add React error boundaries and consistent loading skeletons across all async data pages.
25. **API base URL hardcoded risk** — Ensure all API calls use `import.meta.env.VITE_API_URL` — not hardcoded `localhost:3000`.
26. **No global state management** — Auth state (user role, token) appears to be managed via `localStorage` only. Consider React Context or Zustand for a cleaner auth state layer.
27. **`Areport.jsx` is a placeholder** — The admin reports page (`/admin/reports`) needs actual reporting charts/tables.

### 🚀 Production Readiness

28. **CORS configuration** — Tighten CORS to only allow the production frontend origin, not `*`.
29. **File upload security** — Add file content validation (check file magic bytes, not just mimetype) to prevent disguised uploads.
30. **Database connection pooling** — Confirm `mysql2` is using a connection pool, not a single connection, to handle concurrent requests.
31. **No API versioning** — Add `/api/v1/` prefix now before the API is consumed externally, so future breaking changes can be versioned cleanly.

---

*Generated: May 31, 2026 | NewJourney v1.0*

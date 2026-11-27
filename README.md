# LearnSphere — MERN Learning Platform

A modular **MERN (MongoDB, Express, React, Node.js)** learning management platform designed for parallel 4-member team development.

> **Current Implementation Scope:** **Member 1 (Auth, Users & Admin Dashboard)** is fully implemented. Slots and integration guidelines for Members 2, 3, and 4 are cleanly organized without overlapping logic.

---

## Team Ownership Map

| Member | Module | Responsibilities | Status |
| --- | --- | --- | --- |
| **Member 1** | **Auth, Users & Admin Dashboard** | Login/signup flows, JWT & RBAC role permissions, user management CRUD, admin overview stats | **Implemented** |
| **Member 2** | Instructor Course Studio | Course CRUD, module/lesson ordering, media/file upload handling | Reserved |
| **Member 3** | Student Catalog & Course Player | Course discovery/search, enrollment logic, video/lesson player, progress tracking | Reserved |
| **Member 4** | Assessments, Database & QA | Quiz creation/grading engine, core database schema, integration testing, deployment | Reserved |

---

## Folder Structure

```text
Learning-platform/
├── package.json                     # Root convenience scripts (dev, build, seed, test)
├── README.md                        # Project & team architecture documentation
├── .gitignore
│
├── server/                          # Express + Mongoose Backend API
│   ├── .env                         # Local environment config (gitignored)
│   ├── .env.example                 # Template environment variables
│   ├── package.json
│   ├── tests/
│   │   └── member1.test.js          # Unit & RBAC/middleware tests for Member 1
│   └── src/
│       ├── app.js                   # Express app setup, security middleware, route mounts
│       ├── server.js                # Database connection & HTTP server startup
│       ├── config/
│       │   ├── db.js                # MongoDB Atlas connection helper
│       │   └── roles.js             # Canonical ROLES, STATUSES & ROLE_PERMISSIONS matrix
│       ├── models/
│       │   └── User.js              # User schema with bcrypt hashing & role/status fields
│       ├── middleware/
│       │   ├── authMiddleware.js    # JWT protect middleware (Bearer token or HTTP-only cookie)
│       │   ├── roleMiddleware.js    # Reusable authorize(...roles) & requirePermission() guards
│       │   └── errorMiddleware.js   # Centralized 404 & Mongoose/JWT error formatting
│       ├── controllers/
│       │   ├── authController.js    # register, login, logout, getMe, updateProfile, changePassword
│       │   └── adminController.js   # getOverviewStats, getUsers, getUserById, createUser, updateUser, deleteUser
│       ├── routes/
│       │   ├── authRoutes.js        # /api/auth/*
│       │   └── adminRoutes.js       # /api/admin/* (protected + admin role required)
│       └── utils/
│           ├── generateToken.js     # JWT signing and HTTP-only cookie helpers
│           └── seedAdmin.js         # Seeds demo admin, instructor, and student accounts
│
└── client/                          # React + Vite Frontend
    ├── index.html
    ├── package.json
    ├── vite.config.js               # Dev proxy (/api -> http://localhost:5000)
    └── src/
        ├── main.jsx
        ├── App.jsx                  # Route definitions & role-protected routing
        ├── index.css                # Design tokens & responsive UI styles
        ├── api/
        │   ├── axios.js             # Axios instance with JWT Authorization interceptor
        │   ├── authApi.js           # Auth & profile API methods
        │   └── adminApi.js          # Admin stats & user management API methods
        ├── context/
        │   └── AuthContext.jsx      # Global auth state, permissions & session persistence
        ├── components/
        │   └── common/
        │       ├── Navbar.jsx       # Role-aware top navigation
        │       ├── ProtectedRoute.jsx # Auth & role route guard
        │       ├── StatusBadge.jsx  # RoleBadge & StatusBadge components
        │       └── Modal.jsx        # Accessible modal dialog
        └── pages/
            ├── HomePage.jsx         # Platform landing & module overview
            ├── auth/
            │   ├── LoginPage.jsx    # Sign-in flow with quick-fill seeded demo helpers
            │   ├── SignupPage.jsx   # Role-selectable signup (student / instructor)
            │   ├── ProfilePage.jsx  # Self profile editor, password change & active permissions
            │   └── UnauthorizedPage.jsx
            ├── dashboard/
            │   └── RolePortalPage.jsx # Authenticated workspace entry for all roles
            └── admin/
                ├── AdminDashboardPage.jsx # Overview KPIs, 7-day signup trend, role distribution & RBAC matrix
                └── AdminUsersPage.jsx     # Search, filter, paginate, create, edit, suspend & delete users
```

---

## Setup & Running Locally

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

`server/.env` is pre-configured with your MongoDB Atlas connection string:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGODB_USERNAME="thehara001_db_user"
MONGODB_PASSWORD="KPz26WtQ2cQDqCv9"
MONGODB_URI="mongodb+srv://thehara001_db_user:KPz26WtQ2cQDqCv9@cluster0.yyuanwn.mongodb.net"
MONGODB_DB_NAME="learning_platform"

JWT_SECRET="lp_mern_dev_jwt_secret_change_in_production_2026"
JWT_EXPIRES_IN="7d"
```

### 3. Seed Sample Accounts (Optional, Recommended)

Creates one Admin, one Instructor, and one Student account if they do not already exist:

```bash
npm run seed:admin
```

Seeded credentials:
- **Admin:** `admin@learnplatform.com` / `Admin@123`
- **Instructor:** `instructor@learnplatform.com` / `Instructor@123`
- **Student:** `student@learnplatform.com` / `Student@123`

### 4. Start Development Servers

Runs Express API (`http://localhost:5000`) and Vite React client (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

---

## Member 1 API Reference

### Auth Endpoints (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a `student` or `instructor` account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT + profile |
| `POST` | `/api/auth/logout` | Public | Clear HTTP-only auth cookie |
| `GET` | `/api/auth/me` | Protected | Return current user and effective permissions |
| `PATCH` | `/api/auth/profile` | Protected | Update own `name`, `bio`, or `avatar` |
| `PATCH` | `/api/auth/password` | Protected | Verify current password and set a new password |

### Admin Endpoints (`/api/admin`)

All `/api/admin/*` routes require `protect` + `authorize('admin')`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/stats` | Overview KPIs, role breakdown, 7-day registration trend, recent users, RBAC matrix |
| `GET` | `/api/admin/users` | Search, filter (`role`, `status`), sort, and paginate users |
| `GET` | `/api/admin/users/:id` | Fetch single user details |
| `POST` | `/api/admin/users` | Admin creates a user with any role (`student`, `instructor`, `admin`) |
| `PATCH` | `/api/admin/users/:id` | Update user name, role, status (`active`/`suspended`), or bio |
| `DELETE` | `/api/admin/users/:id` | Permanently delete a user (blocks self-deletion) |

---

## Integration Guide for Members 2, 3 & 4

1. **Protecting Backend Routes:** Import `protect` and `authorize` from `server/src/middleware/`:
   ```js
   import { protect } from '../middleware/authMiddleware.js';
   import { authorize } from '../middleware/roleMiddleware.js';
   import { ROLES } from '../config/roles.js';

   router.post('/', protect, authorize(ROLES.INSTRUCTOR, ROLES.ADMIN), createCourse);
   ```
2. **Mounting Routes:** Register new route modules in `server/src/app.js` at the designated comment markers.
3. **Protecting Frontend Routes:** Wrap pages in `client/src/App.jsx` with `<ProtectedRoute allowedRoles={['instructor']}>` and reuse `useAuth()` from `AuthContext`.

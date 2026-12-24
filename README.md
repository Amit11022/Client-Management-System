# ClientPulse — Client Management System (MERN)

A full-stack **MERN** (MongoDB, Express, React, Node.js) Client Management System featuring client registration, project tracking, a live project status pipeline, a Client Dashboard, and an Admin Dashboard.

## Features

- **Client Registration & Authentication**
  - Self-service client sign-up with name, work email, company, industry, job title, and phone
  - Secure password hashing (`bcryptjs`) and JWT authentication with role-based access control (`client` / `admin`)
  - Profile management and password change page
- **Project Tracking**
  - Create, edit, filter, sort, search (including `#tags`), and delete projects assigned to registered clients
  - Overdue-only filter toggle and one-click CSV export for projects and clients
  - Tracks category, priority (`Low`, `Medium`, `High`, `Urgent`), budget, start/due dates, tags, and overdue status
  - Milestones checklist with automatic progress calculation (`0–100%`)
  - Threaded updates/comments (with delete support for authors & admins) + activity audit trail
- **Project Status Pipeline**
  - Stages: `Pending`, `In Progress`, `In Review`, `Completed`, `On Hold`
  - Visual 4-stage pipeline stepper, progress slider, and inline edit modal on every project detail view
  - Quick inline status dropdown for admins inside the project tracking table
- **Client Dashboard**
  - Personal KPI cards (Total Projects, In Progress, In Review/Done, Total Budget)
  - Project status donut chart, active project list, upcoming milestones, and recent updates
- **Admin Dashboard**
  - Organization-wide KPI cards (Clients, Projects, Portfolio Budget, Overdue alerts)
  - Interactive Recharts analytics (6-month Projects/Budget toggle bar chart, live status breakdown pie chart, priority breakdown)
  - Client directory with manual client onboarding modal, CSV export, search, active/inactive toggle, and project drill-down modal
  - Recently registered clients panel and live system-wide activity feed

## Tech Stack

- **MongoDB & Mongoose** — Document models (`User`, `Project`, `Activity`)
- **Express.js & Node.js** — REST API with `express-validator`, JWT middleware, `cors`, `morgan`
- **React 19 & Vite** — SPA with React Router v7, Axios interceptors, Tailwind CSS v4, Lucide icons, Recharts

## Project Structure

```text
├── package.json            # Root scripts (install:all, dev, seed, build, start)
├── server/
│   ├── .env.example        # Environment variable template
│   └── src/
│       ├── config/db.js
│       ├── models/         # User, Project, Activity
│       ├── middleware/     # auth, errorHandler
│       ├── controllers/    # auth, project, client, dashboard
│       ├── routes/         # authRoutes, projectRoutes, clientRoutes, dashboardRoutes
│       └── utils/          # activityLogger, seed
└── client/
    ├── vite.config.js      # Proxies /api -> http://localhost:5000
    └── src/
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/     # Layout, Modal, ProjectModal, StatusBadge, StatCard, etc.
        └── pages/          # Landing, Login, Register, Client/Admin Dashboards, ProjectDetail, Profile
```

## Quick Start

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**
   Copy `server/.env.example` to `server/.env` and ensure `MONGODB_URI` points to your running local MongoDB or MongoDB Atlas cluster.

3. **Seed sample data (optional but recommended)**
   ```bash
   npm run seed
   ```

   Demo credentials created by the seed script:
   - **Admin**: `admin@clientpulse.com` / `Password123!`
   - **Client**: `maya@novaretail.io` / `Password123!` (also `daniel@finedge.co`, `sophia@nordichealth.org`, `arjun@orbitlogistics.com`)

4. **Run the full-stack app in development**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`

5. **Build frontend for production**
   ```bash
   npm run build
   ```

## REST API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new client account |
| `POST` | `/api/auth/login` | Public | Sign in (client or admin) |
| `GET` | `/api/auth/me` | Auth | Get current user profile |
| `PUT` | `/api/auth/profile` | Auth | Update profile details |
| `PUT` | `/api/auth/password` | Auth | Change password |
| `GET` | `/api/dashboard/admin` | Admin | Aggregated admin KPIs, charts & activity |
| `GET` | `/api/dashboard/client` | Client | Aggregated client KPIs, milestones & updates |
| `GET` | `/api/clients` | Admin | List clients with project counts |
| `POST` | `/api/clients` | Admin | Manually onboard a new client account |
| `GET` | `/api/clients/:id` | Admin | Client profile and assigned projects |
| `PATCH` | `/api/clients/:id/status` | Admin | Activate / deactivate client account |
| `GET` | `/api/projects` | Auth | List projects (filter, search, sort, overdue) |
| `GET` | `/api/projects/:id` | Auth | Project details + activity log |
| `POST` | `/api/projects` | Admin | Create project |
| `PUT` | `/api/projects/:id` | Admin | Update project details |
| `PATCH` | `/api/projects/:id/status` | Admin | Quick update status / progress |
| `DELETE` | `/api/projects/:id` | Admin | Delete project |
| `POST` | `/api/projects/:id/milestones` | Admin | Add milestone |
| `PATCH` | `/api/projects/:id/milestones/:milestoneId` | Admin | Toggle milestone & sync progress |
| `DELETE` | `/api/projects/:id/milestones/:milestoneId` | Admin | Delete milestone |
| `POST` | `/api/projects/:id/comments` | Auth | Post project update/comment |
| `DELETE` | `/api/projects/:id/comments/:commentId` | Auth | Delete own comment (or any as admin) |

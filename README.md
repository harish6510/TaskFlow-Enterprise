# TaskFlow - Enterprise Project & Task Management System

TaskFlow is a modern, full-stack Project & Task Management System built with **Node.js, Express, Prisma ORM, SQLite/PostgreSQL, React, and Vite**. It features role-based access control (RBAC), real-time progress calculation, interactive dashboard metrics, filterable Kanban & list views, and zero-friction 1-click Railway container deployment.

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- Node.js v18 or higher
- npm v9 or higher

### 2. Installation
Install all dependencies for root, server, and client with a single command:
```bash
npm run postinstall
```

### 3. Database Initialization & Seeding
Push the Prisma schema to SQLite and populate with demo data:
```bash
npm run build
```

### 4. Running Locally
Start both backend and frontend development servers concurrently:

- **Backend API Server**: `http://localhost:5000`
  ```bash
  npm run dev:server
  ```

- **Frontend Client App**: `http://localhost:3000`
  ```bash
  npm run dev:client
  ```

---

## 🔑 Demo Account Presets

For testing, use the pre-configured credentials:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@taskflow.com` | `admin123` | Full access to create/delete projects, manage all tasks, promote/demote user roles. |
| **Member** | `sarah@taskflow.com` | `member123` | Access assigned projects, create tasks, update task status (TODO/IN_PROGRESS/IN_REVIEW/DONE). |

---

## 🛡️ Role-Based Access Control (RBAC) Matrix

| Action | Admin | Member |
| :--- | :---: | :---: |
| View Assigned Projects & Public Tasks | ✅ | ✅ |
| Create New Projects & Assign Members | ✅ | ✅ |
| Modify / Delete Own Project | ✅ | ✅ |
| Delete Projects Owned by Others | ✅ | ❌ |
| Promote / Demote System Roles | ✅ | ❌ |
| Delete Any Task in System | ✅ | ❌ (Creator Only) |

---

## ☁️ Deployment Guide for Railway

TaskFlow is pre-configured with a multi-stage `Dockerfile` and automated Prisma startup hooks.

### Deployment Steps:
1. **Push Repository to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/taskflow-app.git
   git push -u origin main
   ```

2. **Deploy on Railway**:
   - Log into [Railway.app](https://railway.app).
   - Click **"New Project"** -> **"Deploy from GitHub repo"**.
   - Select your `taskflow-app` repository.

3. **Set Environment Variables on Railway**:
   In Railway Project Settings -> **Variables**, add:
   - `PORT`: `5000` (or let Railway auto-assign)
   - `JWT_SECRET`: `your-secure-custom-jwt-secret-key`
   - `DATABASE_URL`: `file:./dev.db` (or PostgreSQL connection string if using Railway Postgres plugin)

4. **Verify Live Deployment**:
   Railway will build the Docker container, run `npx prisma db push`, seed demo data, and serve the React app connected to the REST API on your Railway URL!

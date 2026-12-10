# Smart Issue Tracking & Resolution Management System

A full-stack, role-based issue tracking and resolution platform built with **Java 21, Spring Boot 3.5, Spring Security (JWT), MySQL 8, React.js, and Bootstrap 5**.

## Key Features
- **Authentication & RBAC:** Stateless JWT authentication, BCrypt password hashing, and role-based access (`ADMIN`, `EMPLOYEE`, `DEVELOPER`).
- **Issue Lifecycle Management:** Create, assign, accept/reject, resolve with resolution notes, close, and reopen tickets (`OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED / REOPENED`).
- **Collaboration & Files:** Comment threads and secure multipart file upload/download.
- **Audit Trail & Notifications:** Automatic `issue_history` change logging and unread notifications.
- **Search, Filtering & Analytics:** Multi-criteria filtering, developer workload tracking, resolution-time metrics, and CSV export.

## Architecture

    [React + Bootstrap UI] -> [Spring Security + JWT] -> [Controllers -> Services -> JPA Repositories] -> [MySQL 8]

## Local Setup

### 1. Backend (`backend/`)
1. Create database: `CREATE DATABASE smart_issue_tracker;`
2. Copy `backend/.env.example` to `backend/.env` and set `DB_PASSWORD`, `JWT_SECRET`, and `SEED_USER_PASSWORD`.
3. Run:

    cd backend
    .\mvnw.cmd spring-boot:run

### 2. Frontend (`frontend/`)

    cd frontend
    npm install
    npm run dev

Open `http://localhost:5173`.
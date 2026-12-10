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
<img width="857" height="621" alt="WhatsApp Image 2026-12-10 at 5 37 55 PM" src="https://github.com/user-attachments/assets/4b8e8543-b8ed-4690-97bc-c8d6b95f570c" />
<img width="725" height="619" alt="WhatsApp Image 2026-12-10 at 5 38 30 PM" src="https://github.com/user-attachments/assets/0fee96cc-5d99-44e9-943f-ad9f7b24aaf0" />
<img width="1365" height="611" alt="WhatsApp Image 2026-12-10 at 5 39 28 PM" src="https://github.com/user-attachments/assets/dd2e4151-9844-48b3-8b00-2b6584b10208" />
<img width="1343" height="627" alt="WhatsApp Image 2026-12-10 at 5 40 04 PM" src="https://github.com/user-attachments/assets/97747126-c1f9-4144-9b68-ff6a6bbc9e4a" />

<img width="1345" height="599" alt="WhatsApp Image 2026-12-10 at 6 50 12 PM" src="https://github.com/user-attachments/assets/e11b2133-97c4-412e-a573-02fd3a879112" />
<img width="1347" height="615" alt="WhatsApp Image 2026-12-10 at 6 50 41 PM" src="https://github.com/user-attachments/assets/38ef83b3-c37f-4209-afaa-91015233e1b8" />
<img width="1361" height="631" alt="WhatsApp Image 2026-12-10 at 6 51 13 PM" src="https://github.com/user-attachments/assets/c38c358a-0541-4992-a0ff-86af47c9537b" />
<img width="1338" height="620" alt="WhatsApp Image 2026-12-10 at 6 51 55 PM" src="https://github.com/user-attachments/assets/e918550a-2e54-49df-a1c3-fd227c6fc34b" />
<img width="1345" height="610" alt="WhatsApp Image 2026-12-10 at 6 52 14 PM" src="https://github.com/user-attachments/assets/9f649d48-5457-4fff-8226-db046f16ecf4" />
<img width="1345" height="624" alt="WhatsApp Image 2026-12-10 at 6 52 31 PM" src="https://github.com/user-attachments/assets/eb29d697-1815-4b86-938d-03d4f2a6d830" />
<img width="1350" height="627" alt="WhatsApp Image 2026-12-10 at 6 52 49 PM" src="https://github.com/user-attachments/assets/cb4087b9-f180-46ac-9e79-e47520701dfe" />
<img width="745" height="551" alt="WhatsApp Image 2026-12-10 at 6 53 42 PM" src="https://github.com/user-attachments/assets/5b1c580c-e3f9-4e1d-a8b3-bef40bf29f4f" />













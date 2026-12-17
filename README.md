# EduTrack — Student Management System

Full-stack Student Management System built with **React**, **Node.js + Express**, and **MySQL**.

## Features
- **Dashboard**: Real-time KPI summary cards and sortable, paginated student directory.
- **Search & Filter**: Instant debounced search by student name or student number, plus status and department filters.
- **CRUD Operations**: View full profile drawer, add new student, edit existing student, and safe delete confirmation modal.
- **Dual-Layer Validation**: Client-side validation (React Hook Form + Zod) and server-side validation (Zod + MySQL unique constraints).
- **Responsive UI**: Data table on tablet/desktop viewports and stacked cards on mobile viewports.

## Setup Instructions

### 1. Configure Environment
Update `backend/.env` with your MySQL credentials:
```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
CLIENT_ORIGIN=http://localhost:5173
```

### 2. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Initialize MySQL Database
Run the automated initializer (creates database, `students` table, and sample records):
```bash
cd backend
npm run db:init
```
Or run `database/schema.sql` and `database/seed.sql` directly in MySQL Workbench / CLI.

### 4. Start Development Servers
Terminal 1 (Backend - `http://localhost:5000`):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend - `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

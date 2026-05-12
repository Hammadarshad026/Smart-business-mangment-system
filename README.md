# Smart Business Management System

Production-style full-stack Smart Business Management System with separate frontend and backend applications.

## Project Structure

- `frontend/` - Next.js (App Router, TypeScript, Tailwind CSS, Zustand, Axios, React Hook Form, Zod, Recharts)
- `backend/` - NestJS (TypeScript, Prisma, PostgreSQL, JWT auth, RBAC)

## Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```

## Frontend Setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Demo Credentials (seed)

- Admin: `admin@smartbiz.local` / `Password@123`
- Manager: `manager@smartbiz.local` / `Password@123`
- Employee: `employee@smartbiz.local` / `Password@123`

## Key Features

- JWT auth with refresh tokens, role-based access, protected routes, persisted login
- Employee, department, attendance, task, leave, salary, announcement, notification, and report APIs
- Dashboard analytics cards and task status chart
- Responsive modern UI with sidebar/topbar, reusable cards/tables, loading/error/empty states

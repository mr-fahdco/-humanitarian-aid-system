# نظام إدارة المساعدات الإنسانية
# Humanitarian Aid Management System

## Overview

A full-stack Arabic RTL web application for managing humanitarian aid distribution. Built with React + Vite (frontend) and Express + PostgreSQL (backend) in a pnpm monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, Tailwind CSS, Arabic RTL, shadcn/ui components
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Charts**: Recharts
- **Excel import**: xlsx library

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── web/                # React + Vite frontend (Arabic RTL)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed.ts         # Database seed script
```

## 4 Main Modules (Arabic Navigation)

1. **لوحة التحكم** (Dashboard) - Overview stats and charts
2. **التهيئة** (Configuration) - Users, roles and permissions management
   - إدارة المستخدمين (User Management)
   - الأدوار والصلاحيات (Roles & Permissions)
3. **المدخلات** (Inputs) - Data entry
   - المستفيدون (Beneficiaries) - with Excel import
   - مواد المساعدة (Aid Items)
   - مراكز التوزيع (Distribution Centers)
4. **العمليات** (Operations) - Operations
   - مسح البطاقات (Card/Barcode Scanning)
   - عمليات التوزيع (Distribution Transactions)
5. **التقارير** (Reports) - Charts and statistics

## Database Schema

- `beneficiaries` - Beneficiary records with card numbers
- `aid_items` - Aid item catalog
- `distribution_centers` - Distribution centers
- `system_users` - System users and roles
- `distributions` - Distribution transaction records

## API Endpoints

All routes under `/api`:
- `GET/POST /api/beneficiaries` (paginated)
- `POST /api/beneficiaries/import` (Excel batch import)
- `GET/POST/PUT/DELETE /api/aid-items`
- `GET/POST/PUT/DELETE /api/distribution-centers`
- `GET/POST/PUT/DELETE /api/users`
- `GET/POST /api/distributions`
- `POST /api/distributions/scan` (card/barcode scanning)
- `GET /api/reports/summary`
- `GET /api/reports/by-center`
- `GET /api/reports/by-item`
- `GET /api/reports/daily`

## Key Commands

- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client
- `pnpm --filter @workspace/db run push` — push schema changes to DB
- `pnpm --filter @workspace/scripts run seed` — seed demo data
- `pnpm run typecheck` — full typecheck

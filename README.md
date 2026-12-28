# SpiceRoute — AI-Powered Spice Export Management Platform

A full-stack international spice export company website and AI-powered logistics management platform built in **phases**.

## Current Status: Phase 1 Complete
- Public-facing company website (`/`, `/about`, `/products`, `/products/[slug]`, `/capabilities`, `/contact`) connected to the live database.
- Working contact/enquiry form (`POST /api/enquiries`) that persists enquiries and creates dashboard notifications.
- Secure authentication (`/login`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`) with `scrypt` password hashing, HMAC-signed HttpOnly cookies, and role-based access (`SUPER_ADMIN`, `ADMIN`, `EMPLOYEE`, `VIEWER`).
- Private Admin Dashboard (`/dashboard`) inspired by the reference logistics hub design:
  - Light & dark mode support with `#F95700` orange accents.
  - Interactive **3D Shipping Container Viewer** (Three.js) with drag-to-orbit, zoom, reset, and container switcher.
  - Real-time KPI cards, inventory bar chart (Recharts), recent shipments panel, route progress list, and audit activity log loaded from the database.
- Full relational Prisma schema covering all 18 domain entities (`User`, `Product`, `Warehouse`, `WarehouseReading`, `Supplier`, `PurchaseOrder`, `InventoryBatch`, `InventoryMovement`, `QualityInspection`, `Buyer`, `ExportOrder`, `OrderItem`, `Container`, `Shipment`, `Payment`, `Document`, `Notification`, `ActivityLog`, `Enquiry`).

## Quick Start

```bash
cd spice-export-platform
cp .env.example .env
npm install
npx prisma db push
npx prisma generate
npx tsx prisma/seed.ts
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public website and [http://localhost:3000/login](http://localhost:3000/login) for the admin dashboard.

## Seeded Test Accounts (Phase 1)

| Role | Email | Password |
| :--- | :--- | :--- |
| Super Admin | `admin@spiceroute.io` | `Admin@12345` |
| Admin | `ops@spiceroute.io` | `Ops@12345` |
| Employee | `qa@spiceroute.io` | `Qa@12345` |
| Viewer | `viewer@spiceroute.io` | `View@12345` |

## Switching to PostgreSQL / Supabase
Phase 1 uses SQLite (`file:./dev.db`) for zero-config local execution. To deploy against PostgreSQL or Supabase:
1. Update `provider = "postgresql"` in `prisma/schema.prisma`.
2. Set `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `npx prisma db push` and `npx tsx prisma/seed.ts`.

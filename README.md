# Restaurant Management System (RMS)

**Live demo:** [https://rms-system.vercel.app](https://rms-system.vercel.app)  
Sign-in requires credentials issued by your restaurant admin (no public registration).

| Login | Admin dashboard | Waiter POS | Order detail |
| ----- | --------------- | ---------- | -------------- |
| ![Login screen](./docs/screenshots/login.svg) | ![Admin dashboard](./docs/screenshots/dashboard.svg) | ![Waiter POS](./docs/screenshots/pos.svg) | ![Order detail](./docs/screenshots/order.svg) |

Replace the SVG previews in `docs/screenshots/` with real PNG or WebP captures when you refresh the marketing README.

## Problem

Small restaurants need one place to run the floor: menu and tables in the back office, a fast POS for waiters, and simple reporting—without juggling spreadsheets or a generic POS that does not match their workflow.

## Features

- **Admin portal** — dashboard with revenue charts, categories, menu (with optional Supabase image uploads), tables, staff, orders, and date-range reports.
- **Waiter portal** — table-based POS, 5% VAT on tickets, take order → complete when paid; order list and detail with status actions.
- **Auth** — Firebase sign-in with httpOnly session cookies; roles stored in MongoDB (admin vs waiter).
- **Resilience** — clear UI when MongoDB is unreachable; session checks via client state + API.

Next.js App Router application with **SSR**, **Firebase Authentication**, and **MongoDB** for roles and business data.

## Roles

| Role   | Portal | Capabilities |
| ------ | ------ | ------------ |
| Admin  | `/admin` | Dashboard, categories, menu, tables, orders, staff, reports |
| Waiter | `/waiter` | POS (`/waiter/pos`), orders (pending → completed) |

Admins and waiters can both complete or cancel open orders. Only waiters create orders from the POS.

## Tech stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers)
- **Auth:** Firebase Auth (client) + Firebase Admin session cookies (SSR)
- **Database:** MongoDB via Mongoose
- **Storage:** Supabase Storage (menu item images, private bucket)
- **UI:** Tailwind CSS v4, shadcn-style components, Lucide React, react-select
- **Validation:** Zod (+ React Hook Form on auth forms)
- **Tests:** Vitest (order status flow)

## Project structure

```
app/
  (auth)/              # Login (public)
  (dashboard)/         # Role-protected areas
    admin/             # Admin portal routes
    waiter/            # Waiter portal (POS + orders)
  api/                 # REST + auth session
components/
  admin/               # Admin UI
  orders/              # Shared order list, detail, filters
  waiter/              # POS and waiter shells
lib/
  firebase/            # Client & Admin SDK helpers
  supabase/            # Menu image upload + signed URLs
  mongodb/             # DB connection
server/
  auth/                # Session + route guards
  actions/             # Server actions (CRUD, orders)
  db/                  # Mongoose models & repositories
docs/screenshots/      # README preview images
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in Firebase client + admin, `MONGODB_URI`, and Supabase vars (for menu photos).  
Enable **Email/Password** in Firebase Console. Staff are created under **Admin → Staff** (not public `/register`).

### 3. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Authentication flow

1. User signs in with **Firebase Auth** in the browser.
2. Client sends the Firebase **ID token** to `POST /api/auth/session`.
3. Server verifies with **Firebase Admin** and sets an **httpOnly session cookie** + portal path cookie.
4. **`GET /api/auth/session`** and client **AuthProvider** keep UI in sync; middleware only checks cookie presence.

## Scripts

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Development server       |
| `npm run build`   | Production build         |
| `npm run start`   | Production server        |
| `npm run lint`    | ESLint                   |
| `npm run test`    | Unit tests (Vitest)      |

## Roadmap

- [x] Auth, categories, menu, tables, orders, POS, reports, Supabase menu images, admin dashboard charts
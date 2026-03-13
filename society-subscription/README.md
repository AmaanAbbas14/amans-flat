# Society Subscription Management System

Full-stack system with Next.js 14, Express, PostgreSQL (raw SQL), JWT auth, Razorpay payments, TailwindCSS.

## Structure
- `backend/` Express API
- `database/` SQL schema
- `frontend/` Next.js 14 app

## Setup

### 1) Database
```bash
createdb society_db2
psql -d society_db2 -f database/schema.sql
```

### 2) Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 3) Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Notifications (FCM Web Push)
1. Create Firebase project and Web app.
2. Get Web config values and VAPID key.
3. Add in `frontend/.env`:
```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_VAPID_KEY=...
```
4. Add in `backend/.env`:
```
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```
5. Run frontend dev to generate `public/firebase-messaging-sw.js`.

## Reports Export
- Monthly/Yearly CSV/PDF: use buttons on Reports page.


## Auth (JWT)
- Admin login: `POST /api/admin/login`
- User login: `POST /api/user/login`
- Protected routes require `Authorization: Bearer <token>`

### Create Admin/User
Passwords must be hashed (bcrypt). Example:
```js
// Node REPL
const bcrypt = require('bcryptjs');
bcrypt.hashSync('Admin@123', 10)
```

Then insert into DB:
```sql
INSERT INTO users (name, email, password, role, phone)
VALUES ('Admin One', 'admin@example.com', '<bcrypt_hash>', 'admin', '8888888888');

INSERT INTO flats (flat_number, owner_name, email, phone, flat_type)
VALUES ('A-101', 'Resident One', 'res@example.com', '9999999999', '2BHK');

INSERT INTO users (name, email, password, role, phone, flat_id)
VALUES ('Resident One', 'res@example.com', '<bcrypt_hash>', 'resident', '9999999999', 1);
```

## API Summary
- Admin: `/api/admin/*` (dashboard, flats, subscriptions, monthly records, payments, reports, notifications)
- User: `/api/user/*` (dashboard, subscriptions, receipt, profile)
- Payments: `/api/payments/*` (order, verify, webhook)

## Edge Cases Handled
- Duplicate payments: transaction_id check + monthly record status
- Deleting flats with existing payments: soft delete via `is_active`
- Missing monthly records: generate endpoint
- Plan change mid year: effective date logic
- Unauthorized access: JWT + role middleware

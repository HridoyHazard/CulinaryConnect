# Culinary Connect

Culinary Connect is a full-stack restaurant experience built with React, Redux Toolkit, Material UI, Express, MongoDB, and Stripe. Guests can browse a live menu, build an order, reserve an available table, pay securely, and manage their bookings. Administrators manage tables, menu items, reservations, and guest accounts from a dedicated dashboard.

## Project structure

```text
backend/   Express API, MongoDB models, authentication, reservations, Stripe payments
frontend/  React single-page application
```

## Requirements

- Node.js 20 or newer
- MongoDB 6 or newer (local or Atlas)
- Stripe test keys for checkout

## Local setup

1. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create `backend/.env` from `backend/.env.example`, then set `MONGO_URI`, a random `JWT_SECRET` of at least 32 characters, and `STRIPE_SECRET_KEY`.

3. Seed tables and menu items:

   ```bash
   npm run import
   ```

   Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` before seeding to create the first administrator. Never commit real credentials.

4. Install frontend dependencies:

   ```bash
   cd ../frontend
   npm install
   ```

5. Create `frontend/.env` from `frontend/.env.example` and set `REACT_APP_STRIPE_PUBLIC_KEY`. The Cloudinary cloud name and unsigned upload preset can be overridden there as well.

6. Start the API and frontend in separate terminals:

   ```bash
   cd backend
   npm run server
   ```

   ```bash
   cd frontend
   npm start
   ```

   Open `http://localhost:3000`. The frontend development server proxies `/api` requests to `http://localhost:5000`.

## Production build

```bash
cd frontend
npm run build

cd ../backend
# Set NODE_ENV=production and production environment variables first.
npm start
```

In production, Express serves the built frontend from `frontend/build` when that folder exists. Set `CLIENT_URL` to the comma-separated public frontend origin(s). Authentication uses an HTTP-only, `SameSite=Strict` cookie and should be deployed behind HTTPS.

## Verification

```bash
cd backend
npm test

cd ../frontend
npm test -- --watchAll=false
npm run lint
npm run build
```

Backend integration tests use `mongodb-memory-server` and a local Stripe stub, so they do not charge a real card or depend on a running database.

## Payment and cancellation behavior

- Reservation totals are recalculated on the server from current menu prices, the table fee, and tax. Client-supplied totals are ignored.
- Tables are locked atomically before payment and released if payment or reservation persistence fails.
- Guests can cancel their own reservations; administrators can cancel or delete any reservation. Cancellation releases the table but does not automatically issue a Stripe refund, because refund policy is a business decision.

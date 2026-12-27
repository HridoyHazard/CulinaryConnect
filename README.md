<div align="center">
  <img src="frontend/public/favicon.svg" alt="Culinary Connect logo" width="76" height="76" />
  <h1>Culinary Connect</h1>
  <p><strong>Browse the menu. Reserve the table. Pay securely. All in one place.</strong></p>
  <p>A full-stack restaurant ordering and table-reservation experience built with React, Express, MongoDB, and Stripe.</p>
  <p>
    <img alt="React 18" src="https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white">
    <img alt="Express 4" src="https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white">
    <img alt="MongoDB and Mongoose" src="https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?style=flat-square&logo=mongodb&logoColor=white">
    <img alt="Stripe payments" src="https://img.shields.io/badge/Payments-Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white">
    <img alt="Node.js 20 or newer" src="https://img.shields.io/badge/Node.js-20%2B-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white">
  </p>
  <p>
    <a href="#screenshots">Screenshots</a> ·
    <a href="#features">Features</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="#configuration">Configuration</a> ·
    <a href="#api-overview">API</a> ·
    <a href="#testing">Testing</a>
  </p>
</div>

Culinary Connect is a complete restaurant web app for guests and restaurant staff. Guests explore a live menu, build an order, choose a date and table, check out through Stripe, and manage their reservations. Administrators run the restaurant from a dedicated dashboard covering tables, menu items, reservations, and guest accounts.

## Screenshots

### Desktop

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/home-desktop.jpg"><img src="docs/screenshots/home-desktop.jpg" alt="Culinary Connect home page on desktop" width="100%"></a>
      <br>
      <sub><strong>Home</strong> — a warm, editorial welcome with clear paths into the menu and booking flow.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/menu-desktop.jpg"><img src="docs/screenshots/menu-desktop.jpg" alt="Searchable menu page with category filters on desktop" width="100%"></a>
      <br>
      <sub><strong>Menu</strong> — search dishes, filter by course, and add items to your order.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/booking-desktop.jpg"><img src="docs/screenshots/booking-desktop.jpg" alt="Table selection step of the reservation flow on desktop" width="100%"></a>
      <br>
      <sub><strong>Choose a table</strong> — pick from available tables with live capacity and status.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/bookings-desktop.jpg"><img src="docs/screenshots/bookings-desktop.jpg" alt="Confirmed guest reservation on desktop" width="100%"></a>
      <br>
      <sub><strong>Your reservations</strong> — review visit details, pre-orders, and totals, or cancel a booking.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <a href="docs/screenshots/admin-desktop.jpg"><img src="docs/screenshots/admin-desktop.jpg" alt="Administrator dashboard with restaurant overview metrics on desktop" width="78%"></a>
      <br>
      <sub><strong>Admin dashboard</strong> — monitor availability, reservations, menu, tables, and guest accounts from one place.</sub>
    </td>
  </tr>
</table>

### Mobile

<p align="center">
  <a href="docs/screenshots/home-mobile.jpg"><img src="docs/screenshots/home-mobile.jpg" alt="Culinary Connect home page on mobile" height="340"></a>
  &nbsp;&nbsp;
  <a href="docs/screenshots/menu-mobile.jpg"><img src="docs/screenshots/menu-mobile.jpg" alt="Menu page on mobile" height="340"></a>
  &nbsp;&nbsp;
  <a href="docs/screenshots/bookings-mobile.jpg"><img src="docs/screenshots/bookings-mobile.jpg" alt="Guest reservations page on mobile" height="340"></a>
  &nbsp;&nbsp;
  <a href="docs/screenshots/admin-mobile.jpg"><img src="docs/screenshots/admin-mobile.jpg" alt="Administrator dashboard on mobile" height="340"></a>
</p>
<p align="center"><sub>Responsive guest and admin experiences across desktop and mobile. Screenshots use local sample data and Stripe test mode.</sub></p>

## Features

### For guests

- Browse a live menu with category filters, search, item details, and optimized images.
- Build a cart with adjustable quantities; cart contents persist in browser storage.
- Choose a booking date, arrival window, and available table from the live floor.
- Review a clear breakdown of menu subtotal, table fee, and tax before checkout.
- Pay securely through Stripe Checkout; no card details are stored by the app.
- Create an account, update profile details, review bookings, and cancel reservations.

### For administrators

- Dashboard overview of tables, menu items, active reservations, and guest accounts.
- Create, edit, and delete tables with capacity, status, and Cloudinary image uploads.
- Create, edit, and delete menu items across categories with price and image uploads.
- Review, update, cancel, or delete reservations and release tables when needed.
- View guest accounts and remove users from the admin panel.

### Experience and reliability

- Responsive Material UI design for desktop and mobile.
- Protected guest routes and admin-only routes with clear sign-in states.
- Loading skeletons, empty states, retryable errors, confirmation dialogs, and toast feedback.
- Accessible navigation with a skip link, semantic landmarks, and labeled controls.
- Consistent API responses, centralized error handling, and graceful server shutdown.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Redux Toolkit, React Router 6, Material UI 6, MUI X Date Pickers, React Hook Form, React Stripe Checkout |
| Backend | Node.js, Express 4, Mongoose 8, JWT authentication in an HTTP-only cookie, bcryptjs, Stripe API |
| Database | MongoDB 6+ (local or Atlas) |
| Media and payments | Cloudinary unsigned uploads, Stripe Checkout |
| Testing and quality | Node.js test runner, Supertest, mongodb-memory-server, React Testing Library, Jest, ESLint |

## Quick start

### Requirements

- Node.js 20 or newer
- MongoDB 6 or newer (local or Atlas)
- Stripe test keys for checkout

### 1. Install the backend

```bash
git clone https://github.com/HridoyHazard/CulinaryConnect.git
cd CulinaryConnect/backend
npm install
```

Create `backend/.env` from `backend/.env.example`, then set `MONGO_URI`, a random `JWT_SECRET` of at least 32 characters, and `STRIPE_SECRET_KEY`.

### 2. Seed the restaurant data

```bash
# from backend/
npm run import
```

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` in `backend/.env` before seeding to create the first administrator. Never commit real credentials.

### 3. Install and configure the frontend

```bash
cd ../frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example` and set `REACT_APP_STRIPE_PUBLIC_KEY`. The Cloudinary cloud name and unsigned upload preset can be overridden there as well.

### 4. Run both apps

In one terminal:

```bash
cd backend
npm run server
```

In a second terminal:

```bash
cd frontend
npm start
```

Open [http://localhost:3000](http://localhost:3000). The frontend development server proxies `/api` requests to `http://localhost:5000`.

> After dependencies are installed, `npm run dev` from `backend/` starts both the API and frontend together.

## Configuration

### Backend variables

Copy `backend/.env.example` to `backend/.env`.

| Variable | Default / example | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | Set to `production` for deployment; enables HSTS and built-frontend serving. |
| `PORT` | `5000` | API server port. |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/culinary_connect` | Required MongoDB connection string. |
| `JWT_SECRET` | — | Required random secret of at least 32 characters. |
| `CLIENT_URL` | `http://localhost:3000` | Comma-separated allowed frontend origins. |
| `COOKIE_SAME_SITE` | `strict` | `SameSite` setting for the authentication cookie. |
| `STRIPE_SECRET_KEY` | — | Required for checkout; use a Stripe test secret key locally. |
| `ADMIN_NAME` | `Restaurant Admin` | Optional name used when seeding the first administrator. |
| `ADMIN_EMAIL` | — | Optional administrator email; set with `ADMIN_PASSWORD` before `npm run import`. |
| `ADMIN_PASSWORD` | — | Optional administrator password of at least 8 characters. |

### Frontend variables

Copy `frontend/.env.example` to `frontend/.env`.

| Variable | Default / example | Notes |
| --- | --- | --- |
| `REACT_APP_API_URL` | blank | API origin. Leave blank when using the dev proxy or serving frontend and API from the same origin. |
| `REACT_APP_STRIPE_PUBLIC_KEY` | — | Required for checkout; use the matching Stripe publishable key. |
| `REACT_APP_CLOUDINARY_CLOUD_NAME` | `dfyewpdn8` | Cloudinary cloud used for admin image uploads. |
| `REACT_APP_CLOUDINARY_UPLOAD_PRESET` | `Culinary` | Cloudinary unsigned upload preset. |

## Available scripts

| Location | Command | What it does |
| --- | --- | --- |
| `backend/` | `npm run server` | Start the API with nodemon. |
| `backend/` | `npm start` | Start the API with Node. |
| `backend/` | `npm run dev` | Run the API and frontend development server concurrently. |
| `backend/` | `npm run import` | Replace tables and menu items with seed data; optionally create an admin. |
| `backend/` | `npm run destroy` | Remove seeded tables and menu items. |
| `backend/` | `npm test` | Run backend unit and integration tests with Node's test runner. |
| `frontend/` | `npm start` | Start the React development server on port 3000. |
| `frontend/` | `npm run build` | Create a production bundle in `frontend/build`. |
| `frontend/` | `npm test` | Start the interactive test runner; use `npm test -- --watchAll=false` for CI. |
| `frontend/` | `npm run lint` | Run ESLint with zero warnings allowed. |

## API overview

All API routes are mounted under `/api`. Authentication uses a JWT delivered in an HTTP-only cookie.

| Area | Endpoint | Access | Description |
| --- | --- | --- | --- |
| Health | `GET /api/health` | Public | Returns API and database status (`200` connected, `503` disconnected). |
| Users | `POST /api/users` | Public, rate-limited | Register a guest account. |
| Users | `POST /api/users/auth` | Public, rate-limited | Sign in and set the authentication cookie. |
| Users | `POST /api/users/logout` | Public | Clear the authentication cookie. |
| Users | `GET /api/users/profile` | Authenticated | Get the signed-in user's profile. |
| Users | `PUT /api/users/profile` | Authenticated | Update name, email, or password. |
| Users | `GET /api/users` | Admin | List users. |
| Users | `GET /api/users/:id` | Admin | Get a user by ID. |
| Users | `DELETE /api/users/:id` | Admin | Delete a user. |
| Menu | `GET /api/menus` | Public | List all menu items. |
| Menu | `GET /api/menus/:category` | Public | List menu items in a category. |
| Menu | `POST /api/menus` | Admin | Create a menu item. |
| Menu | `PUT /api/menus/:id` | Admin | Update a menu item. |
| Menu | `DELETE /api/menus/:id` | Admin | Delete a menu item. |
| Tables | `GET /api/tables` | Public | List all tables and statuses. |
| Tables | `GET /api/tables/:id` | Public | Get a table by ID. |
| Tables | `POST /api/tables` | Admin | Create a table. |
| Tables | `PUT /api/tables/:id` | Admin | Update a table. |
| Tables | `DELETE /api/tables/:id` | Admin | Delete a table. |
| Reservations | `POST /api/reservations` | Authenticated, rate-limited | Lock a table, charge Stripe, and create a reservation. |
| Reservations | `GET /api/reservations` | Admin | List all reservations. |
| Reservations | `GET /api/reservations/user/:userId` | Owner or admin | List a user's reservations. |
| Reservations | `GET /api/reservations/:id` | Owner or admin | Get one reservation. |
| Reservations | `PUT /api/reservations/cancel/:id` | Owner or admin | Cancel a reservation and release its table. |
| Reservations | `PUT /api/reservations/:id` | Admin | Update reservation details or status. |
| Reservations | `DELETE /api/reservations/:id` | Admin | Delete a reservation and release its table if confirmed. |

## Payments, reservations, and cancellation

- Reservation totals are recalculated on the server from current menu prices, the `$49.99` table fee, and 10% tax. Client-supplied totals are ignored.
- Tables are locked atomically (`Available` → `Booked`) before the Stripe charge and released if payment or reservation persistence fails.
- If a charge succeeds but saving the reservation fails, the server releases the table and attempts an automatic Stripe refund.
- Guests can cancel their own reservations, which releases the table. Administrators can update, cancel, or delete reservations.
- Cancellation does **not** automatically issue a Stripe refund; refund policy is a business decision.
- Card details are sent directly to Stripe using the publishable key. The Stripe secret key stays on the server.

## Security

- Passwords are hashed with bcrypt; authentication tokens live in an HTTP-only, `SameSite` cookie (default `strict`).
- Protected routes verify authentication, and admin routes require an administrator role.
- Reservation reads and cancellations enforce ownership unless the requester is an administrator.
- Auth, reservation, and general API routes have per-IP rate limits in the Express process.
- Input validation covers users, menus, tables, and reservations; JSON and form bodies are limited to `100kb`.
- CORS only allows same-origin requests and origins listed in `CLIENT_URL`.
- Security headers include CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`; production also sends HSTS.
- User-facing errors avoid leaking stack traces or internal details.

## Testing

```bash
cd backend
npm test

cd ../frontend
npm test -- --watchAll=false
npm run lint
npm run build
```

Backend tests cover pricing, validators, and integration flows using `mongodb-memory-server` and a local Stripe stub, so they do not charge a real card or depend on a running database. Frontend tests use React Testing Library and Jest; linting enforces zero warnings.

## Production deployment

```bash
cd frontend
npm run build

cd ../backend
# Set NODE_ENV=production and production environment variables first.
npm start
```

In production, Express serves the built frontend from `frontend/build` when that folder exists. Set `CLIENT_URL` to the comma-separated public frontend origin(s), and deploy behind HTTPS because authentication uses cookies and production enables HSTS. Static assets are served with immutable caching while `index.html` is marked `no-cache`. Use `GET /api/health` as a deployment health check.

## Project structure

```text
CulinaryConnect/
├── backend/
│   ├── config/          # Environment loading, database connection, pricing constants
│   ├── controller/      # Request handlers for users, menus, tables, reservations
│   ├── data/            # Seed tables and menu items
│   ├── middleware/      # Auth guards, security headers, rate limiting, error handling
│   ├── models/          # Mongoose schemas: User, Table, Items, Reservation
│   ├── routes/          # /api/users, /api/tables, /api/menus, /api/reservations
│   ├── test/            # Node test runner integration and unit tests
│   ├── app.js           # Express app, CORS, CSP/security headers, static serving
│   ├── seeder.js        # npm run import / npm run destroy
│   └── server.js        # HTTP server startup and graceful shutdown
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # Home, booking flow, cart, layout, dialogs, error boundary
│   │   ├── pages/       # Menu, tables, profile, admin dashboard, not found
│   │   ├── routes/      # Route map, protected and admin route guards
│   │   ├── Slice/       # Redux Toolkit auth, cart, and API slices
│   │   ├── utils/       # Pricing, formatting, image, and cart helpers
│   │   └── Validate/    # Login, register, logout, and profile forms
│   └── package.json
├── docs/screenshots/    # README screenshots
└── README.md
```

# Kuro Neko — Japanese Food Ordering (V2.0)

Kuro Neko is a Japanese restaurant ordering project with a React web app, a customer mobile app built with React Native and Expo, and a shared Express API backed by Turso/libSQL. Customers can browse the menu, order pickup or delivery, make demo payments, manage their profile, and view their orders. Staff use the web app's administrator tools to manage menu items and order statuses.

> **Project status (December 1, 2026):** Web and mobile customer flows are implemented and connected to the live API at [kuroneko-api.fly.dev](https://kuroneko-api.fly.dev). AI recommendations are available on web and mobile. The backend is deployed on Fly.io and the web frontend is configured for GitHub Pages. Remaining handoff work is to capture real Expo Go phone screenshots, verify the mobile AI chat and final deployed flows, and add the evidence to the design document.

Payments are simulated; no real payment is processed. Web cart contents and language preference are stored in browser `localStorage`. Mobile cart and language preferences are stored on the device. Accounts, menu, orders, favorites, and profile data use the API.

## Team

| Member | Responsibility |
|---|---|
| Sherly | UI/UX design, Turso Database and LLM integration                     |
| Reynard | Project Coordinator, Backend and Express API |
| Yuris | Frontend and backend integration |
| Bunga | Mobile-App wireframe, testing, documentation, and deployment support    |

## Features

- Customer registration and sign-in, plus demo customer and administrator accounts
- Browse, search, filter, and view menu items with food photography
- Cart, pickup or delivery checkout, and simulated payment
- Payment countdown and automatic cancellation of unpaid pending orders after 15 minutes
- Order confirmation, tracking, and order history; mobile order history filters by status, fulfillment, and date
- Cancel unpaid orders, subject to backend ownership and status checks
- Profile information, saved addresses, and favorite dishes
- AI meal recommendations from a customer's mood or request, with available dishes addable to the cart
- Web administrator tools for menu item management and order status updates
- English, Indonesian, and Japanese (EN/ID/JA) interface
- Mobile customer app with nine areas: login/register, menu, dish detail, cart, checkout, payment, order tracking, order history, and profile/addresses/favorites
- Kuro Neko branding and typography, including M PLUS Rounded 1c and Yuji Syuku

## Project structure

```text
src/                 React web application
backend/             Express API, Turso integration, and local seed/import database
mobile-app/          React Native app built with Expo Router
.github/workflows/   GitHub Pages build and deployment workflow
menu pictures/       Menu and hero images
```

## Run locally

### Requirements

- Node.js 20.6 or newer and npm
- Expo Go for testing the mobile app on a phone
- Local backend credentials for a Turso database (or use the deployed API for frontend-only work)

### Web frontend

From the repository root, install dependencies and set the API URL in the same PowerShell window before starting Vite:

```powershell
npm ci
$env:VITE_API_BASE_URL = "http://localhost:3000"
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173/Kuroneko_V2.0/`. `VITE_API_BASE_URL` is required by the web API client. There is currently no root `.env.example` file.

### Backend API

In a second terminal:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Edit `backend/.env` and set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and a strong `JWT_SECRET`. `AI_API_KEY` and `AI_MODEL` are needed for AI recommendations. Start the API with:

```powershell
npm start
```

The API listens on port 3000 by default. On first startup, if the Turso database has no application tables, the backend imports `backend/kuroneko.db`; an existing Turso database is preserved. The local SQLite file is only a seed/import source.

To use the deployed API from the local web app instead, set `$env:VITE_API_BASE_URL = "https://kuroneko-api.fly.dev"` before `npm run dev`.

### Mobile app

In a separate terminal:

```powershell
cd mobile-app
npm ci
npm start
```

Scan the Expo QR code with Expo Go. The app defaults to the deployed API URL. To point it at a local backend, set `EXPO_PUBLIC_API_BASE_URL` to a URL reachable from the phone (use your computer's LAN IP rather than `localhost`), then start Expo. Useful scripts include `npm run android`, `npm run ios`, `npm run web`, and `npm run typecheck`.

### Demo accounts

| Role | Username | Password |
|---|---|---|
| Customer | `client` | `client123` |
| Administrator | `admin` | `admin123` |

These credentials are for demonstration only.

## API overview

The Express API uses JWT authentication and Turso/libSQL. Main routes include:

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/api/auth/register`, `/api/auth/login` | Public |
| `GET` | `/api/menu`, `/api/menu/:id` | Public |
| `POST`, `PUT`, `DELETE` | `/api/menu`, `/api/menu/:id` | Administrator |
| `GET` | `/api/orders`, `/api/orders/:id` | Signed-in user; administrators can view all orders |
| `POST` | `/api/orders` | Customer |
| `PUT` | `/api/orders/:id/status` | Administrator |
| `PUT` | `/api/orders/:id/cancel`, `/api/orders/:id/payment` | Customer, with ownership and status checks |
| `PUT` | `/api/profile/:id` | Signed-in user, own profile |
| `POST` | `/api/ai/recommendations` | Customer; requires AI provider configuration |
| `GET` | `/` | Public health response |

Cart storage is client-side; the API does not provide a cart endpoint.

## Available web scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run deploy` | Legacy manual `gh-pages` deployment; GitHub Actions is the current deployment path |

## Deployment

### Frontend — GitHub Pages

The frontend is configured for the `/Kuroneko_V2.0/` path. In repository settings, Pages should use **GitHub Actions** as its source. The workflow in `.github/workflows/deploy.yml` builds on pushes to `main` and can also be run manually. It reads the repository Actions variable `VITE_API_BASE_URL`, which should be `https://kuroneko-api.fly.dev`.

### Backend — Fly.io and Turso

The live API is [https://kuroneko-api.fly.dev](https://kuroneko-api.fly.dev). Fly secrets hold `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and `JWT_SECRET`; AI provider credentials are configured on the backend. Never put database credentials or AI provider keys in frontend build variables or commit them. Fly may stop the app while idle, so the first request after sleep can take 10–30 seconds.

## Verification and remaining work

Completed according to the current project handoff:

- Web frontend and API integration for authentication, menu, orders, payments, and profile
- Live Fly backend and Turso database integration
- Web and mobile AI recommendation flows implemented
- Mobile customer screens implemented; mobile TypeScript typecheck and Android, iOS, and web exports were verified
- Mobile app tested through Expo Go on Android; app changes were committed and pushed to `main` (`fb28a8f` per handoff)
- Backend API and web flows previously smoke-tested, including auth, menu access, authorization, CORS, and health responses

Still to complete or reconfirm for submission:

- Capture actual phone screenshots from Expo Go (login, browse, dish detail, and checkout/order) and add them to Section 7 of `Group3_DesignDocument.docx`
- Verify the mobile AI chat and adding a recommendation to cart on a phone
- Confirm the latest GitHub Pages deployment and final deployed web/mobile flows
- Keep the design document current with team details, IDs, GitHub link, deployment URLs, and evidence

## Repository and security notes

- Do not commit `.env` files, API keys, or `node_modules/`.
- `backend/.env.example` contains placeholders only. Keep real secrets in local ignored `.env` files or the hosting provider's secret store.
- `dist/` is generated by the Pages workflow and is intentionally not tracked.
- The Vite base path `/Kuroneko_V2.0/` must match the GitHub Pages repository path.
- The local backend start command is `npm start`; use it rather than relying on the `dev` script.
- GitHub Pages hosts the web frontend only. Fly.io hosts the API; Turso stores application data.

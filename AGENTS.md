# Kuro Neko V2.0 — Team Handoff & Progress

> **For:** the rest of the team (Sherly, Yuris, Bunga) and any AI agent picking up this project.
> **Read this top to bottom before touching the code.** It captures what we've done, the current
> state of the site, and exactly what's left to do next.
>
> Last updated: 2026-11-30 — backend is live on Fly.io (`https://kuroneko-api.fly.dev`), Turso is
> the primary DB, and the three prior missing menu images are now present. AI recommendations have
> a local implementation; provider settings/deploy verification remain. See Sections 3.2 and 4.
> Companion doc: `../project-submission-guide.md` (the course submission requirements).

---

## 1. Project at a glance

**Kuro Neko V2.0** is a Japanese restaurant food-ordering web app.
- **Frontend:** React 18 + Vite + react-router (HashRouter), 3-language UI (EN/ID/JA).
- **Backend:** Node/Express + **Turso/libSQL (primary)** + JWT auth + bcrypt, hosted on **Fly.io**.
  `kuroneko.db` is a local import/seed source only (used to bootstrap an empty Turso database).
- **Roles:** `client` (customers) and `administrator` (staff). Demo logins: `client/client123`,
  `admin/admin123` (these are **usernames**, not emails).
- **Scope:** browse/search/filter menu, cart, pickup or delivery orders, simulated payment,
  order history, favorites, profile/addresses, admin menu + order management.

> **Current state:** the frontend now calls the API for authentication, menu, orders, payments,
> and profile updates. Cart contents and language preference remain in browser `localStorage`;
> JWTs are held in memory, so users sign in again after a page refresh. The backend is now **live on
> Fly.io** at `https://kuroneko-api.fly.dev`, and the GitHub Actions variable `VITE_API_BASE_URL`
> points at it — the only deployment step left is a **GitHub Pages re-deploy** so the published
> frontend picks up that variable.

---

## 2. Repository layout

```
Kuroneko_V2.0/
├── index.html, vite.config.js, package.json   # Vite frontend (base: /Kuroneko_V2.0/)
├── src/
│   ├── main.jsx            # entry; HashRouter
│   ├── App.jsx             # global state, routing, order/payment/favorite handlers
│   ├── pages/              # Login, Dashboard, Menu, Cart, Orders, Payment, Profile, OrderConfirmation
│   ├── components/         # Navbar, modals, dashboard/ + profile/ sub-components
│   ├── data/               # menuItems.js
│   ├── utils/storage.js    # local cart persistence
│   └── utils/translations.js, orderHelpers.js, format.js
├── menu pictures/          # dish + hero PNGs (food photos; referenced by src/data/menuItems.js)
├── backend/
│   ├── server.js           # Express API (port 3000) + auto-migrate + auto-seed
│   ├── kuroneko.db        # Local SQLite import/seed source (2 users, 21 menu items, 2 orders)
│   ├── .env.example        # template ONLY (placeholders) — real secrets live in `fly secrets`
│   ├── package.json        # npm start = node server.js
│   └── Dockerfile, fly.toml, .dockerignore   # Fly.io deploy (the backend host)
├── .github/workflows/deploy.yml   # build + deploy frontend to GitHub Pages
├── .gitignore, .gitattributes     # node_modules + .env ignored; LF endings; dist/ untracked
├── render.yaml                     # optional Render fallback for the backend (Fly is the primary host)
└── README.md
```

**Run it:**
```
# Backend (port 3000)
cd backend && npm ci && Copy-Item .env.example .env   # then fill real values in .env (never commit .env)
npm start

# Frontend (port 5173, served under /Kuroneko_V2.0/)
cd <repo root> && Copy-Item .env.example .env && npm ci && npm run dev   # WSL/bash: use "cp .env.example .env"
# .env must set VITE_API_BASE_URL=http://localhost:3000 locally (the API client throws if unset)
# → http://localhost:5173/Kuroneko_V2.0/   (logins: client/client123, admin/admin123)
```

---

## 3. What's DONE

### 3.1 Frontend (functional, API-connected)
- All pages/routes work: login, dashboard, menu, cart, orders, payment, profile, order-confirmation.
- Customer + admin flows: add to cart, pickup/delivery, place order, simulated 15-min payment
  window, auto-cancel expired unpaid orders, cancel own order, admin updates order status.
- Live payment countdown: an unpaid, pending order shows a real-time "Auto-cancels in M:SS"
  timer (OrderCard.jsx, ticks every second) with a "continue payment" path; the server
  auto-cancels the order when the 15-minute window lapses.
- Profile edits, saved addresses, and favorites use the API; carts and language preference stay in `localStorage`.
- Verified end-to-end in a real browser (build + login + dashboard navigation pass).

### 3.2 Backend (built, running, wired to UI, hosted on Fly.io)
- Express + **Turso/libSQL** + JWT + bcrypt; auto-migrates schema, imports the local DB only into an
  empty Turso database, then seeds empty tables. **MongoDB has been fully removed.**
- **API endpoints (port 3000):**

  | Method | Endpoint | Auth |
  |---|---|---|
  | `POST` | `/api/auth/register` | public |
  | `POST` | `/api/auth/login` | public (returns `{token, user}`) |
  | `GET`  | `/api/menu`, `/api/menu/:id` | public |
  | `POST` / `PUT` / `DELETE` | `/api/menu`, `/api/menu/:id` | admin |
  | `GET`  | `/api/orders`, `/api/orders/:id` | auth (admin = all, client = own) |
  | `POST` | `/api/orders` | client |
  | `PUT`  | `/api/orders/:id/status` | admin |
  | `PUT`  | `/api/orders/:id/cancel` | client |
  | `PUT`  | `/api/orders/:id/payment` | client |
  | `PUT`  | `/api/profile/:id` | auth |
  | `POST` | `/api/ai/recommendations` | client; requires Fly `AI_API_KEY` + `AI_MODEL` |
  | `GET`  | `/` | public (health message) |

  CORS is enabled (`Access-Control-Allow-Origin: *`), so the GitHub Pages frontend is allowed to
  call the Fly API. **Database schema** (`users`, `menu_items`, `orders`): see `backend/server.js`.

### 3.3 Menu images
- All 21 dishes have real photos; Tuna Nigiri, Yuzu Soda, and Matcha Latte images are mapped in
  `src/data/menuItems.js`.

### 3.4 AI recommendation widget (implementation in progress)
- Client-only draggable chat widget recommends up to five available dishes; customers can add them
  straight to the cart. The backend validates provider results against the available menu.
- The API key stays server-side. Configure Fly secrets `AI_API_KEY` and `AI_MODEL`; `AI_API_URL`
  is optional for an OpenAI-compatible provider. Without these settings the route returns 503.
- Remaining: set provider secrets, deploy backend, and verify the feature with a real provider key.

### 3.5 Deployment (GitHub Pages frontend + Fly.io backend)
- **Frontend:** `base: '/Kuroneko_V2.0/'` in `vite.config.js`; `dist/` untracked;
  `.github/workflows/deploy.yml` builds on push to `main` and publishes via `actions/deploy-pages`.
- **Backend:** **live on Fly.io** at `https://kuroneko-api.fly.dev` (card-free free tier,
  `auto_stop_machines` sleep). Health-checked end-to-end (see 3.5).
- Git hygiene: `.gitignore` (node_modules, .env, dist), `.gitattributes` (LF endings, binaries
  marked) — this killed the CRLF/LF diff churn.

### 3.6 What was verified this session (evidence)
- `npm run build` → 0 errors. Backend boots, `GET /api/menu` returns 21 items, login issues a JWT.
- Frontend login → dashboard renders as the demo client. Menu images load (`naturalWidth > 0`).
- **Fly backend live health check (2026-11-29):** `GET /` → 200; `GET /api/menu` → 200 (21 items);
  `register` → 201 (Turso write works); `client`/`admin` logins → JWT; wrong password → 401;
  no-token → 401; `POST /api/menu` as client → 403 (admin guard), as admin → 201 then DELETE → 200
  (menu back to 21); CORS preflight → `*`; unknown route → 404.
  (Two throwaway `flyhc_*` test users exist in Turso — harmless; prune if you want it tidy.)

---

## 4. What's LEFT (the "what to do next")

### P0 — Frontend ↔ Backend integration
**Implementation complete:** auth, menu, orders, payment, and profile use the API client. Cart
contents remain local because the API has no cart endpoint. `npm run build` passes; browser
verification is done (this session). `VITE_API_BASE_URL` is set locally and as a repository
Actions variable for deployment.

### P1 — GitHub Pages: point the frontend at the live backend
The `VITE_API_BASE_URL` repository variable is now set to `https://kuroneko-api.fly.dev`
(it was previously a `kuromeko` typo, now corrected). To make the published site use it:
ensure **Settings → Pages → Build and deployment → Source = GitHub Actions**, then trigger a
re-deploy (Re-run the last workflow run, or push a commit). Until then the deployed frontend
still points at the old/typo URL.

### P1 — Backend hosting: DONE ✅ (live on Fly.io)
- App `kuroneko-api`, region `sin`, `auto_stop_machines` sleep (free tier, no card).
- Secrets (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `JWT_SECRET`) are set via `fly secrets` —
  they live only on Fly, never in the repo.
- `backend/fly.toml` has `[processes] app = 'node server.js'` (see Gotcha 1); `backend/Dockerfile`
  is multi-stage with `CMD ["node","server.js"]`.
- Re-deploy after backend / `fly.toml` changes: `fly deploy`. `render.yaml` is kept as an optional
  fallback (Render was abandoned — the card was declined; Fly is free).

### P1 — AI provider configuration and verification
Set `AI_API_KEY` and `AI_MODEL` as Fly secrets (optional `AI_API_URL` for a compatible provider),
deploy the route, and test client recommendations and direct add-to-cart. Local syntax/build pass;
the provider is not configured in `backend/.env`.

### P1 — Final checklist evidence
Add real Expo Go phone screenshots (Login, Browse, Dish Detail, Checkout/Order) to Section 7 of
`Group3_DesignDocument.docx`; repeat the phone demo after the Expo SDK update. Verify latest Pages
deployment and commit/push the pending project changes.

### P2 — Course deliverables (map to `../project-submission-guide.md`)
- **Design Document (.docx/.pdf)** — 8 sections; the code/API/DB here is the source for
  Sections 3 (architecture), 4 (data model/ER), 5 (API endpoints — table above is ready to paste).
- **README** should note how to run backend + frontend and the deployment links (now available).
- **Testing** (Bunga): complete browser end-to-end verification for the integrated flows on the
  deployed site.

### Mobile app progress — completed
The customer-facing mobile app is implemented in `mobile-app/` using React Native and Expo. The
administrator dashboard remains on the existing web application.

**1. Implemented customer screens.** The app includes all nine screens:
1. **Login / Register**
2. **Menu / Browse**
3. **Dish Detail**
4. **Cart**
5. **Checkout**
6. **Payment**
7. **Order Confirmation / Tracking**
8. **Order History**
9. **Profile / Addresses / Favorites**

The app supports **English, Indonesian, and Japanese (EN/ID/JA)** and follows the official Kuro Neko
branding and typography, including M PLUS Rounded 1c and Yuji Syuku.

**2. Backend integration and verification.** The mobile app connects to the existing backend for
the customer features supported by its API. TypeScript typecheck passed, and Expo Android, iOS, and
Web exports were verified.

**3. Expo Go and Git progress.** The app was tested through Expo Go on an Android device. The mobile
app was committed and pushed to GitHub `main` in commit `fb28a8f`.

**Remaining final work:** configure and deploy the AI provider; capture actual phone screenshots from
Expo Go; confirm the newest Pages build and final browser/phone flows; commit/push the pending code.
Keep the weekly Design Document updated with the team, IDs, GitHub link, deployment URLs, and evidence.

---

## 5. Team role → what to own next

| Member | Role | Suggested next task |
|---|---|---|
| **Reynard** | Backend / API / DB | Configure AI provider secrets on Fly, deploy, and verify the AI route |
| **Yuris** | Frontend↔backend integration | Verify recommendations and direct add-to-cart; confirm latest Pages build |
| **Sherly** | UI/UX | Review the recommendation widget and capture UI screenshots |
| **Bunga** | Testing / docs / deploy | Capture Expo Go screens; verify final web/mobile flows and update deliverables |

---

## 6. Gotchas & caveats (don't step on these)

- Cart contents and language preference are browser-local. Menu, users, orders, and profiles
  come from the API; old local menu/user/order values are no longer read.
- **`vite.config.js` base is `/Kuroneko_V2.0/`** — matches the GitHub repo name. If the repo is
  renamed, update `base` and the Pages config together or the deployed assets 404.
- **`dist/` is intentionally untracked** (rebuilt by CI). Don't re-add it to git.
- **WSL git has no GitHub creds** — commits/pushes are done from the Windows side. Backend
  `package.json` "dev" script uses `nodemon` (not installed); use `npm start` / `node server.js`.
- **The `gh-pages` script + `gh-pages` npm dep are now redundant** (superseded by the Actions
  workflow) — harmless, but can be removed later.
- Seeded menu `picture` fields in the **DB** are empty (`''`); the frontend maps existing photos
  by dish name. Admin-uploaded pictures are saved in the DB.
- **npm installs on the Windows drive (`/mnt/d`) from WSL corrupt node_modules** — install new
  packages on a Linux filesystem and copy the resulting packages/lockfile back.
- **Fly gotcha — `fly.toml` `[processes]` overrides the Dockerfile `CMD`.** `fly launch` can write a
  start command into `fly.toml` that overrides the image's `CMD`. Ours came out as
  `node ./dbsetup.js node server.js` → crash loop ("Cannot find module '/app/dbsetup.js'"). Fixed by
  setting `[processes] app = 'node server.js'`. If a redeploy crash-loops, check `[processes]` first
  (and `fly deploy --no-cache` to avoid a stale image).
- **Never put real secrets in `.env.example`** — it's whitelisted in `.gitignore`, so it's committed.
  On 2026-11-29 a real Turso token + JWT secret were found in `backend/.env.example` and replaced
  with placeholders. Real `TURSO_*` / `JWT_SECRET` values live only in `fly secrets` (deploy) and a
  local, gitignored `.env` (dev).
- **`fly auth login`** (not `fly login`) in Fly CLI 0.5.x; add `~/.fly/bin` to PATH.
  `fly secrets set K=V K=V ...` takes space-separated pairs.
- **Cold start:** after `auto_stop_machines` sleep, the first request takes ~10–30 s.

---

## 7. Command cheat-sheet (for an agent)

```
# run everything locally
cd backend && node server.js            # API on :3000
cd <root> && npm run dev                 # UI on :5173/Kuroneko_V2.0/

# build / preview the production bundle
npm run build && npm run preview

# inspect the local SQLite import source
cd backend && sqlite3 kuroneko.db ".tables"
sqlite3 -column -header kuroneko.db "SELECT id, name, price, category FROM menu_items;"
sqlite3 -column -header kuroneko.db "SELECT order_code, status, payment_status FROM orders;"

# smoke-test the API
curl http://localhost:3000/api/menu
TOKEN=*** -s -X POST http://localhost:3000/api/auth/login \
        -H 'Content-Type: application/json' \
        -d '{"username":"client","password":"client123"}' | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>console.log(JSON.parse(d).token))')
curl -s http://localhost:3000/api/orders -H "Authorization: Bearer ***"

# Fly backend (live: https://kuroneko-api.fly.dev)
fly logs                # tail the running app
fly secrets list        # list secret NAMES (values masked)
fly deploy              # rebuild + redeploy after backend / fly.toml changes
curl -s https://kuroneko-api.fly.dev/api/menu                   # smoke-test the LIVE API
```

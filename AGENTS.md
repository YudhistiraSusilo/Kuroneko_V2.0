# Kuro Neko V2.0 — Team Handoff & Progress

> **For:** the rest of the team (Sherly, Yuris, Bunga) and any AI agent picking up this project.
> **Read this top to bottom before touching the code.** It captures what we've done, the current
> state of the site, and exactly what's left to do next.
>
> Last updated: 2026-11-29 — backend is **live on Fly.io** (`https://kuroneko-api.fly.dev`) and
> health-checked; MongoDB layer removed (Turso is the primary DB); `backend/.env.example` sanitized
> to placeholders; GitHub Actions variable `VITE_API_BASE_URL` set to the Fly URL. Remaining:
> a GitHub Pages re-deploy + the course deliverables (see "Next things to do").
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
  | `GET`  | `/` | public (health message) |

  CORS is enabled (`Access-Control-Allow-Origin: *`), so the GitHub Pages frontend is allowed to
  call the Fly API. **Database schema** (`users`, `menu_items`, `orders`): see `backend/server.js`.

### 3.3 Menu images
- 18 of 21 dishes show real photos: `src/data/menuItems.js` imports them from `menu pictures/`
  (committed). **3 dishes still show the "和" placeholder** (no photo file yet): Tuna Nigiri,
  Yuzu Soda, Matcha Latte. Left intentionally for now.

### 3.4 Deployment (GitHub Pages frontend + Fly.io backend)
- **Frontend:** `base: '/Kuroneko_V2.0/'` in `vite.config.js`; `dist/` untracked;
  `.github/workflows/deploy.yml` builds on push to `main` and publishes via `actions/deploy-pages`.
- **Backend:** **live on Fly.io** at `https://kuroneko-api.fly.dev` (card-free free tier,
  `auto_stop_machines` sleep). Health-checked end-to-end (see 3.5).
- Git hygiene: `.gitignore` (node_modules, .env, dist), `.gitattributes` (LF endings, binaries
  marked) — this killed the CRLF/LF diff churn.

### 3.5 What was verified this session (evidence)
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

### P2 — The 3 missing dish images (anyone)
Source real photos for **Tuna Nigiri, Yuzu Soda, Matcha Latte** into `menu pictures/`, then add
their image mappings in `src/data/menuItems.js` (mirror the existing 18 entries) and rebuild.

### P2 — Course deliverables (map to `../project-submission-guide.md`)
- **Design Document (.docx/.pdf)** — 8 sections; the code/API/DB here is the source for
  Sections 3 (architecture), 4 (data model/ER), 5 (API endpoints — table above is ready to paste).
- **README** should note how to run backend + frontend and the deployment links (now available).
- **Testing** (Bunga): complete browser end-to-end verification for the integrated flows on the
  deployed site.

### Next things to do — focus: Week 12 (mobile wireframes via Expo Go)
Our next milestone is **Week 12**, centered on the **mobile** side. The mobile app is the
**customer (client)** experience — the admin dashboard stays on the web. The repo has **no
`mobile-app/` yet**, so Week 12 starts with wireframes + scaffolding an Expo app.

**1. Produce the mobile wireframes → Design Doc Section 7.** Mock these screens (Figma / draw.io /
PowerPoint / hand-drawn, photographed):
1. **Login / Register** — username + password (matches the backend: usernames, JWT), register toggle
2. **Menu / Browse** — search bar, category chips (Sushi, Sashimi, Ramen, Drinks, Side dishes),
   dish cards (photo, name, price, +)
3. **Dish detail** — photo, name, price, description, add-to-cart
4. **Cart** — line items, qty +/−, subtotal, **pickup vs delivery toggle**, address picker (delivery)
5. **Checkout** — order summary, address, payment method (simulated), place order
6. **Payment** — the simulated 15-min window + auto-cancel countdown (port the web OrderCard behavior)
7. **Order confirmation / tracking** — order code, live status, "continue payment"
8. **Order history** — past orders + statuses
9. **Profile / Addresses / Favorites** — edit profile, saved addresses, favorite dishes
- Plus a **language switcher (EN/ID/JA)** — mirror the web app's trilingual UI on mobile.

**2. Update the other Week-12 guide items around these wireframes:**
- **S2 Use Cases** — add the mobile (client) use cases above to the use-case list/diagram.
- **S3 Architecture** — add the Mobile App (React Native/Expo) as a second front-end; both web and
  mobile call the Fly API (`kuroneko-api.fly.dev`) → Turso.
- **S8 Progress Log** — mark "mobile wireframes" as the current in-progress item.

**3. Expo Go — how the mobile side gets demoed.**
- Expo Go runs your Expo/React Native build **on a phone with no store install** (scan a QR code →
  the app loads). It's the course's mobile demo vehicle — **Week 14**: "Mobile App → Expo Go, no URL
  needed — show on your phone."
- **Week 12 = wireframes only** (the app doesn't need to run yet). **Weeks 12–13** = scaffold an
  Expo app (`mobile-app/`) and build these screens against the same Fly API. **Week 14** = connect it
  and demo live on a phone via Expo Go.

**Also (other weeks / ongoing, not the Week-12 focus):** keep the Design Doc's other sections current
(S4 data model, S5 API table from §3.2, S6 activity diagrams); add the root `README.md` (how to run +
links); keep committing incrementally; get the GitHub Pages + Fly deployment links live; source the 3
missing dish images (Tuna Nigiri, Yuzu Soda, Matcha Latte). Design Doc = one file updated weekly as
`TeamName_DesignDocument.docx/pdf`; first page lists team, members + IDs, GitHub link, deployment
links (Pages + `kuroneko-api.fly.dev`), last-update date.

---

## 5. Team role → what to own next

| Member | Role | Suggested next task |
|---|---|---|
| **Reynard** | Backend / API / DB | Backend-on-Fly is done; next: support the Pages re-deploy + Design Doc S3/S4/S5 |
| **Yuris** | Frontend↔backend integration | P0 complete; next: trigger the Pages re-deploy + verify the deployed site against the live API |
| **Sherly** | UI/UX | The 3 missing dish images (P2); S7 UI screenshots for the Design Doc |
| **Bunga** | Testing / docs / deploy | GitHub Pages re-deploy; update Design Doc + README; end-to-end verify the flows |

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

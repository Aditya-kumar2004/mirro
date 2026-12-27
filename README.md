<p align="center">
  <img src="./frontend/public/images/mirro-readme-banner.png" alt="Mirro — Real-Time Collaborative Whiteboard with AI Facilitator" width="100%" />
</p>

<h1 align="center">Mirro — Think Together. Build Better.</h1>

<p align="center">
  <strong>An AI-powered, real-time collaborative digital whiteboard SaaS platform.</strong><br/>
  Plan, draw, brainstorm, chat, organize sticky notes, export your work, and turn ideas into diagrams or summaries with AI — all live in your browser.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%20%2B%20tldraw-1F4D3A?style=for-the-badge" alt="Frontend" />
  <img src="https://img.shields.io/badge/Backend-Express%205%20%2B%20PostgreSQL-222222?style=for-the-badge" alt="Backend" />
  <img src="https://img.shields.io/badge/Realtime-Yjs%20%2B%20WebSocket%20%2B%20Redis-B5563A?style=for-the-badge" alt="Realtime" />
  <img src="https://img.shields.io/badge/AI%20Worker-BullMQ%20%2B%20Gemini-1F4D3A?style=for-the-badge" alt="AI Worker" />
</p>

<p align="center">
  <a href="https://mirroboard.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Demo-mirroboard.vercel.app-1F4D3A?style=for-the-badge&logo=vercel" alt="Live Demo" />
  </a>
</p>

<p align="center">
  <a href="#features-at-a-glance">Features</a> •
  <a href="#ai-facilitator">AI Facilitator</a> •
  <a href="#team-roles--permissions">Roles</a> •
  <a href="#how-it-works">Architecture</a> •
  <a href="#how-to-run-locally-windows">Local Setup</a> •
  <a href="#production-deployment-guide-0month-cloud-stack">Deployment</a> •
  <a href="#api-overview">APIs</a> •
  <a href="#database-tables-postgresql">Database</a>
</p>

---

## What Is Mirro?

**Mirro** is a modern team whiteboard app — like a calm, warm digital notebook where your whole team can draw together at the exact same time.

Instead of losing ideas across screenshots and scattered chats, Mirro brings everything into one clean workspace:
- **Infinite live whiteboard** with sticky notes, shapes, connectors, frames, text, drawings, and images.
- **Real-time collaboration** with live cursors, avatars, and instant updates.
- **Strict team permissions** so only the right people can edit, invite, delete, or run AI tools.
- **Offline safety & version history** so work is never lost.
- **Built-in AI Facilitator** that organizes ideas, draws editable diagrams, and summarizes boards.
- **Interactive guided tours** that teach new users every page step by step.

---

## Features at a Glance

### 1. Landing & Legal Pages
- Clean home page with hero preview, features overview, AI preview section, how-it-works steps, and newsletter signup saved in PostgreSQL.
- Dedicated **Terms**, **Privacy**, and **Cookies** pages.

### 2. Accounts, Login & Branded Emails
- Register with **6-digit email OTP verification** (single-use, expiring, max 3 attempts).
- Login with **JWT authentication** + **SVG CAPTCHA** (auto-refreshes every 30 seconds).
- Complete **Forgot / Reset Password** flow.
- Passwords securely hashed with **bcrypt**.
- Branded HTML emails (welcome, OTP, password reset, and workspace invitations) with the Mirro logo — sent via **Google Apps Script HTTPS Webhook** in production (works on Render's free tier without SMTP blocking and delivers to any user's email) and **SMTP** as a fallback for local development.

### 3. Dashboard & Smart Navigation
- **Live PostgreSQL stats:** Workspaces, Boards, Memberships, and real **AI Actions Used**.
- **Welcome Banner** with crisp vector illustration and quick 2×2 action buttons.
- **Live Notifications card** with unread badge counts + **Recently Opened** boards & workspaces.
- **Global `Inter` typography** across every page, modal, toolbar, and newly created canvas text.
- **Mobile & tablet responsive** layout with collapsible sidebars and no horizontal scrolling.

### 4. Workspaces & Boards Management
- Create, edit, search, and delete **workspaces** (with colors, descriptions, owner info, and real counts).
- Create, open, rename, move, duplicate, star/unstar, and delete **boards**.
- Filter by **My Boards**, **Shared with Me**, **Starred**, **Recent**, **All Boards**, workspace, or template.
- Switch smoothly between **Grid** and **List** view.
- **Reusable pagination** on **Workspaces**, **Boards**, **AI Sessions**, **Version History**, and **Notifications API**.
- Dedicated pages for **Shared with Me**, **Starred**, **Templates**, **Settings**, and **Help & Support**.

### 5. Professional Whiteboard Editor (`tldraw`)
- Infinite warm-white dotted canvas with custom forest-green **Select** cursor.
- **All 6 core object types:** Sticky Notes (8 colors), Rectangles, Ellipses, Text, Connectors/Arrows (with anchor bindings), and Frames.
- Extra tools: Draw, Highlight, Eraser, Laser Pointer, Pan, Image Upload, and **11 geo shapes** + Titled Idea Card.
- **Unified right-side style bar:** Colors, fill, border style, thickness, opacity, font, alignment, arrow heads, **Group / Ungroup**, **Align (6 ways)**, **Distribute**, **Layer order**, **Lock / Unlock All**, duplicate, and delete.
- **Input-safe keyboard shortcuts:** `Ctrl/Cmd + A / C / X / V / D / Z / Shift+Z / G / Shift+G`, `Delete`, `Escape`.
- Floating two-island top bar and clean **no-scroll** left toolbar.
- Mobile-friendly **slide-over drawer** for AI, Chat, and People on small screens.

### 6. Real-Time Collaboration (`Yjs` + `Redis`)
- Multiple users edit the **exact same board live** without refreshing.
- Powered by **`Yjs` (`Y.Map('objects')`)** + **`y-websocket`** + **Redis Pub/Sub**.
- **Live cursors & awareness:** Shows teammate names, distinct colors, online avatars, and connection status (`Connected` / `Connecting` / `Offline`).
- **Per-user Undo / Redo (`Y.UndoManager`):** Undoing your own edit never accidentally erases a teammate's work.
- Verified with **10 simultaneous editors** and **2 separate realtime server instances** syncing via Redis.

### 7. Persistence, Version History & Offline Mode
- Every edit saves automatically as binary **Yjs updates (`BYTEA`)** in PostgreSQL.
- **Auto-compaction every 50 updates** creates a crash-safe binary snapshot.
- **Board recovery:** Restarting the browser, backend, or realtime server restores every object intact.
- **Offline editing (`y-indexeddb`):** Keep drawing offline; edits merge automatically when you reconnect.
- **Version History:** Everyone in the workspace can view saved versions; only **Owners** can restore (non-destructive — creates a new version and broadcasts live).
- **Load speed benchmark:** `100` objects → `3.03ms`, `500` → `5.5ms`, `1,000` → `9.64ms`, **`2,000` → `19.36ms`**.

### 8. Live Board Chat & Notification Preferences
- **WhatsApp-style team chat** inside every board: live polling, quoted replies, `@mentions`, object linking, role labels in brackets (e.g., `Owner`, `Editor`), and delete permissions.
- **Notifications Center (`/notifications`):** Pending workspace invitations (Accept / Decline), invitation-accepted alerts, comments, replies, `@mentions`, and **Mark all as read**.
- **Persistent Notification Preferences:** All 5 toggles (*Email*, *In-app*, *Mentions*, *Workspace invites*, *Board updates*) are stored in **PostgreSQL** and enforced by the backend before sending alerts. *(Essential login, OTP, and password-reset emails are never blocked.)*

### 9. Real Board Export (**PNG / SVG / PDF**)
- Export directly from the whiteboard top-left menu (**`☰` → Export Board**).
- Choose **Entire Board** or **Selected objects only**.
- Optional **transparent background** toggle for PNG and SVG.
- Downloads genuine high-quality files: `mirro-<board-name>.png`, `.svg`, and auto-oriented `.pdf` (`jsPDF`).
- Automatically scales large boards so exports never crash your browser.
- Never exports toolbars, menus, or cursors — only your board content.

### 10. Interactive First-Time User Tours (**11 Tours • 34 Steps**)
- **Welcome Modal (5 steps):** Appears once on a user's first login (*Welcome*, *Workspace*, *First Board*, *Work Together*, *AI Assistant*).
- **Pointed contextual tours on every page:** Dashboard, Workspaces, Boards, Whiteboard Editor (including Export), Shared with Me, Starred, Notifications (including Preferences), Templates, AI Facilitator, and Settings.
- Every tour supports **Next**, **Back**, **Skip**, **Close (`×`)**, **Finish**, progress dots, and keyboard keys (`ArrowLeft`, `ArrowRight`, `Escape`).
- **Saved per user in PostgreSQL** — one user's progress never affects another user, and completed tours never repeat.
- Replay everything anytime from **Help & Support → Take a Tour**.

---

<h2 id="ai-facilitator">
  <img src="./frontend/public/images/mirro-ai-logo.jpg" alt="Mirro AI Facilitator" width="42" align="absmiddle" />
  &nbsp;AI Facilitator
</h2>

<p align="center">
  <img src="./frontend/public/images/mirro-ai-card-banner.jpg" alt="Mirro AI Facilitator Banner" width="520" />
</p>

Mirro includes a **real, background AI worker (`ai-worker/`)** powered by **BullMQ + Redis + Gemini (`gemini-3.5-flash-lite`)** — no fake or hardcoded responses.

| AI Tool | What It Does |
| :--- | :--- |
| **Smart Clustering** | Groups sticky notes (both direct note text and floating text labels) into clean labeled `frame` clusters with preview before applying. |
| **Text-to-Diagram** | Turns plain-English prompts (like *"Food delivery system architecture"*) into real editable shapes and curved, edge-connected arrows placed neatly in open canvas space. |
| **Board Summarization** | Extracts **Overview**, **Main Topics**, **Important Ideas**, **Decisions**, **Action Items**, **Potential Risks**, and **Suggested Next Steps** — with one-click **Copy Summary**. |

- **Safe workflow:** Preview first → **Owner / Editor** clicks **Apply to Board** → syncs live via Yjs and stays undoable (`Ctrl + Z`).
- **Queue controls:** Live progress bar, retry with backoff, duplicate-job protection (`409`), and cancellation.
- **Readable history (`/ai`):** Paginated **Recent AI Sessions** showing clear titles, shape counts, board name, date/time, and direct **Open →** links straight to that job's preview.

---

## Team Roles & Permissions

Mirro enforces **4 roles** on the **server**, **PostgreSQL**, **WebSocket server**, and **AI queue** — never only by hiding buttons:

| Action | Owner | Editor | Commenter | Viewer | Outsider |
| :--- | :---: | :---: | :---: | :---: | :---: |
| View workspaces & boards | Yes | Yes | Yes | Yes | No (`403`) |
| Edit workspace settings & delete workspace | Yes | No | No | No | No |
| Invite members, change roles, transfer ownership | Yes | No | No | No | No |
| Create & edit boards / canvas objects | Yes | Yes | No (`403`) | No (`403`) | No (`403`) |
| Delete a board | Yes | Creator only | No | No | No |
| Run & apply AI Facilitator jobs | Yes | Yes | No (`403`) | No (`403`) | No (`403`) |
| Send chat messages, replies & `@mentions` | Yes | Yes | Yes | No (`403`) | No (`403`) |
| View version history | Yes | Yes | Yes | Yes | No |
| Restore an older version | Yes | No | No | No | No |

### Extra Security Protections
- **SHA-256 hashed invitation tokens** at rest (single-use, 7-day expiry, invited-email match required).
- **Rate limiting (`429`)** on invitation creation, lookup, and accept/reject.
- **Atomic ownership transfer** with PostgreSQL row locks so a workspace can never be left without an Owner.
- **Evaluation hooks safety switch:** `ENABLE_EVAL_HOOKS=false` by default — returns `404` for all automated grading endpoints unless explicitly enabled.
- **Clean Git hygiene:** Root & `backend/.gitignore` protect `.env` secrets and `node_modules/`.

---

## How It Works

```mermaid
flowchart LR
    Browser["Browser\n(React + tldraw + Yjs + y-indexeddb)"]
    API["Backend API\n(Express 5 + JWT + RBAC)"]
    RT["Realtime Server\n(WebSocket :1234)"]
    AI["AI Worker\n(BullMQ + Gemini)"]
    Redis[("Redis\n(Pub/Sub + Job Queue)")]
    DB[("PostgreSQL\n(All Saved Data)")]

    Browser -->|REST / Auth / Tours / Chat| API
    Browser <-->|Live Canvas & Cursors| RT
    API <--> DB
    RT <--> DB
    RT <--> Redis
    API -->|Queue AI Jobs| Redis
    Redis <--> AI
    AI <--> DB
```

### Folder Structure

```text
Mirro/
├── frontend/      # React 19 + Vite + Tailwind + tldraw whiteboard (port 5173)
├── backend/       # Express 5 + TypeScript REST API & PostgreSQL schema (port 5000)
├── realtime/      # Yjs WebSocket server, Redis Pub/Sub & snapshots (port 1234)
├── ai-worker/     # BullMQ background worker calling Gemini/OpenAI API
├── .gitignore     # Protects secrets, node_modules, builds & logs
└── README.md
```

---

## How to Run Locally (Windows)

### 1. Start Redis (Docker Desktop open)
```powershell
docker run -d --name mirro-redis -p 6379:6379 redis:7-alpine
# Next time you restart your PC:
docker start mirro-redis
# Check Redis:
docker exec mirro-redis redis-cli ping   # should print PONG
```

### 2. Start Backend API (Terminal 1 — port `5000`)
```powershell
cd C:\Users\hp\Desktop\Mirro\backend
npm run dev
```
*(Copy `backend/.env.example` → `backend/.env` and fill in `DATABASE_URL`, `JWT_SECRET`, and `SMTP_*`.)*

### 3. Start Realtime Server (Terminal 2 — port `1234`)
```powershell
cd C:\Users\hp\Desktop\Mirro\realtime
npm run dev
```
*(Use the same `DATABASE_URL` and `JWT_SECRET` as `backend/.env`, plus `REDIS_URL=redis://127.0.0.1:6379`.)*

Health check: **`http://localhost:1234/health`** → `"redisConnected": true`.

### 4. Start AI Worker (Terminal 3)
```powershell
cd C:\Users\hp\Desktop\Mirro\ai-worker
npm run dev
```
*(Copy `ai-worker/.env.example` → `ai-worker/.env` and add `LLM_PROVIDER=gemini`, `LLM_MODEL=gemini-3.5-flash-lite`, and your real `LLM_API_KEY`.)*

### 5. Start Frontend (Terminal 4 — port `5173`)
```powershell
cd C:\Users\hp\Desktop\Mirro\frontend
npm run dev
```

Open **`http://localhost:5173`** in Chrome!

---

## All Pages & Routes

| Page | URL | Purpose |
| :--- | :--- | :--- |
| Landing Page | `/` | Overview, previews, features & newsletter signup |
| Login / Register | `/login`, `/register` | Sign in (CAPTCHA) or create account (OTP) |
| OTP Verification | `/verify-otp` | Verify email with 6-digit code |
| Forgot Password | `/forgot-password` | Reset account password safely |
| Dashboard | `/dashboard` | Live stats, workspaces, recent boards, notifications, welcome tour |
| Workspace Details | `/workspaces/:workspaceId` | Boards, member management, roles, invites & transfer ownership |
| Invitation Page | `/invitations/:token` | Accept or decline a workspace invitation |
| Boards | `/boards` | Full board manager (search, filter, grid/list, pagination) |
| Whiteboard Editor | `/boards/:boardId` | Live infinite canvas, AI tab, chat, history, PNG/SVG/PDF export |
| Shared with Me | `/shared` | Workspaces and boards shared by teammates |
| Starred | `/starred` | Favorite boards and workspaces |
| Notifications | `/notifications` | Invites, mentions, replies & account notification preferences |
| Templates | `/templates` | Ready-to-use board starter templates |
| AI Facilitator | `/ai` | Run AI tasks and browse paginated session history |
| Help & Support | `/help` | FAQs, keyboard shortcuts & **Take a Tour** restart |
| Settings | `/settings` | Profile, language, theme, default view & logout |
| Legal Pages | `/terms`, `/privacy`, `/cookies` | Terms of service, privacy & cookie policies |

---

## API Overview

| Group | Key Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` (Backend), `GET /health` (Realtime `:1234`) |
| **Auth** | `POST /api/auth/register`, `verify-otp`, `login`, `forgot-password`, `reset-password`, `GET /api/auth/captcha`, `me` |
| **Workspaces** | `GET/POST /api/workspaces`, `GET/PATCH/DELETE /api/workspaces/:id` |
| **Members & Invites** | `GET/POST /api/workspaces/:id/members`, `PATCH/DELETE .../members/:userId`, `POST .../transfer-ownership`, `GET/POST /api/invitations/...` |
| **Boards** | `GET/POST /api/boards`, `GET/PATCH/DELETE /api/boards/:boardId` |
| **Versions** | `GET/POST /api/boards/:boardId/versions?page=&limit=`, `POST .../versions/:id/restore` |
| **Chat / Comments** | `GET/POST /api/boards/:boardId/comments`, `POST .../replies`, `DELETE .../comments/:id` |
| **Notifications** | `GET /api/notifications?page=&limit=`, `PATCH /:id/read`, `POST /read-all`, `GET/PATCH /api/notifications/preferences` |
| **AI Facilitator** | `GET /api/boards/ai/summary-stats`, `GET/POST /api/boards/:boardId/ai/jobs?page=&limit=`, `GET .../jobs/:jobId`, `POST .../cancel`, `POST .../apply` |
| **Onboarding Tours** | `GET /api/onboarding`, `GET/PUT /api/onboarding/:tutorialId`, `POST .../:tutorialId/reset`, `POST /api/onboarding/reset-all` |
| **Eval Hooks** *(off by default)* | Gated by `ENABLE_EVAL_HOOKS=true`: `POST /api/eval/session`, `GET/POST /api/boards/:boardId/objects`, `PATCH .../:id` |

---

## Database Tables (PostgreSQL)

`users` • `otp_codes` • `subscribers` • `workspaces` • `workspace_members` • `workspace_invitations` • `boards` • `board_stars` • `board_sync_state` • `board_snapshots` (`BYTEA`) • `board_updates` (`BYTEA`) • `comments` • `comment_replies` • `notifications` • `notification_preferences` • `ai_jobs` • `user_onboarding`

---

## Design System

| Token | Value |
| :--- | :--- |
| Warm White | `#FAF8F4` |
| Forest Green | `#1F4D3A` |
| Charcoal | `#222222` |
| Terracotta | `#B5563A` |
| Soft Sage | `#DCE9D9` |
| Light Grey | `#E8E6E0` |
| Global Font | **Inter** (`400`, `500`, `600`, `700`) |

---

## Verified Tests Summary

- **Realtime Collaboration & 10-editor sync:** `17/17` passed (2-instance Redis Pub/Sub verified)
- **Per-user Undo/Redo isolation:** `9/9` passed
- **RBAC Security & Hardening:** `19/19` & `15/15` passed
- **Persistence & 2,000-object benchmark:** `2,000` objects loaded in `19.36ms` (`208 KB`)
- **Live Board Chat & Notifications:** `6/6` passed
- **AI Facilitator (RBAC + live Gemini):** `15/15` passed + live Diagram, Clustering & Summary verified in Chrome
- **Onboarding Tours API & DB:** `9/9` passed
- **Notification Preferences API & enforcement:** `11/11` passed
- **Board Export (PNG / SVG / PDF helpers):** `7/7` passed
- **Evaluation Hooks & live Yjs bridge:** `10/10` passed
- **Static checks:** `backend`, `realtime`, and `ai-worker` `tsc --noEmit` (**0 errors**); `frontend` ESLint (**0 errors**) & Vite production build passing.

---

## Production Deployment Guide ($0/month Cloud Stack)

Mirro is deployed live on a **$0/month cloud stack** using **Vercel**, **Render**, **Neon PostgreSQL**, and **Google Apps Script** for email delivery.

- **Live App:** https://mirroboard.vercel.app

| Service | Host | Plan | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** (`frontend/`) | **Vercel** | Hobby (Free) | React + Vite + tldraw SPA |
| **Backend API** (`backend/`) | **Render Web Service** (Docker) | Free | REST API, JWT auth, RBAC, email webhook |
| **Realtime Server** (`realtime/`) | **Render Web Service** (Docker) | Free | Yjs WebSocket sync, Redis Pub/Sub, snapshots |
| **AI Worker** (`ai-worker/`) | **Render Web Service** (Docker) | Free (`HEALTH_PORT=10000`) | BullMQ worker calling Gemini AI |
| **PostgreSQL** | **Neon** | Free (Never expires) | Serverless database for all saved data |
| **Redis** | **Render Key Value** | Free | Pub/Sub & BullMQ AI job queue |
| **Email Delivery** | **Google Apps Script Web App** | Free (HTTPS port `443`) | Sends OTP, welcome & invite emails to any user |

> **Note:** `docker-compose.yml` is for **local development and integration testing only**. Vercel deploys `frontend/` directly with Vite.

### Step 1: Set Up Database & Redis
1. **Neon PostgreSQL** — Create a free project on [neon.tech](https://neon.tech) in the same region as Render (e.g., `Singapore`).
   - Copy the **PostgreSQL connection string** (`DATABASE_URL`). Production services automatically enable SSL.
2. **Render Key Value (Redis)** — Create a free Key Value instance on [render.com](https://render.com) in the same region.
   - Copy the **Internal Redis URL** (`REDIS_URL`).

### Step 2: Set Up Free Email Webhook (Google Apps Script)
Because Render's free tier blocks outbound SMTP ports (`25`, `465`, `587`), Mirro sends branded HTML emails over **HTTPS (port `443`)** through a free Google Apps Script Web App:
1. Open [script.google.com](https://script.google.com) → **New project**.
2. Paste a `doPost(e)` handler that checks a random `SECRET` and forwards `{ to, subject, html, fromName }` to `MailApp.sendEmail(...)`.
3. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** **`Anyone`** *(required so Render doesn't get `403 Access Denied`)*
4. Authorize access and copy the **Web app URL** (ends with `/exec`).
5. Generate a separate random secret for `GAS_EMAIL_SECRET` (do **not** reuse `JWT_SECRET`):
   ```powershell
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

### Step 3: Deploy Backend API (`mirro-backend` on Render)
- **Service Type:** Web Service (**Docker**)
- **Root Directory:** `backend`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  | Variable | Value |
  | :--- | :--- |
  | `NODE_ENV` | `production` |
  | `DATABASE_URL` | Neon PostgreSQL connection string |
  | `REDIS_URL` | Render Redis **Internal URL** |
  | `JWT_SECRET` | Strong random secret *(must match Realtime)* |
  | `FRONTEND_URL` | `https://mirroboard.vercel.app` *(no trailing `/`)* |
  | `GAS_EMAIL_WEBHOOK_URL` | Google Apps Script `/exec` URL |
  | `GAS_EMAIL_SECRET` | Same secret set in `Code.gs` |
  | `GAS_EMAIL_FROM_NAME` | `Mirro` |
  | `ENABLE_EVAL_HOOKS` | `false` *(keep `false` in production)* |

*(All PostgreSQL tables are created automatically on startup by `initDatabase()` in `backend/src/db.ts`.)*

### Step 4: Deploy Realtime Yjs Server (`mirro-realtime` on Render)
- **Service Type:** Web Service (**Docker**)
- **Root Directory:** `realtime`
- **Health Check Path:** `/health`
- **Environment Variables:**
  | Variable | Value |
  | :--- | :--- |
  | `NODE_ENV` | `production` |
  | `DATABASE_URL` | Same Neon PostgreSQL connection string |
  | `REDIS_URL` | Same Render Redis **Internal URL** |
  | `JWT_SECRET` | Exact same `JWT_SECRET` as Backend |
  | `FRONTEND_URL` | `https://mirroboard.vercel.app` *(no trailing `/`)* |
  | `ENABLE_EVAL_HOOKS` | `false` |

### Step 5: Deploy AI Worker (`mirro-ai-worker` on Render — Free Tier)
Deploy as a **Web Service (Docker)** with `HEALTH_PORT=10000` (instead of a paid `$7/mo` Background Worker):
- **Root Directory:** `ai-worker`
- **Environment Variables:**
  | Variable | Value |
  | :--- | :--- |
  | `NODE_ENV` | `production` |
  | `HEALTH_PORT` | `10000` *(exposes `/health` so Render free tier stays live)* |
  | `DATABASE_URL` | Same Neon PostgreSQL connection string |
  | `REDIS_URL` | Same Render Redis **Internal URL** |
  | `LLM_PROVIDER` | `gemini` *(or `openai`)* |
  | `LLM_MODEL` | `gemini-3.5-flash-lite` |
  | `GEMINI_API_KEY` *(or `LLM_API_KEY`)* | Your real API key *(never expose in Vercel!)* |

### Step 6: Deploy Frontend (Vercel)
1. Import your GitHub repository in **Vercel** (select **Import single project → `frontend (Vite)`**).
2. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Get a free **tldraw SDK license key** from [tldraw.dev/get-a-license/trial](https://tldraw.dev/get-a-license/trial) for your domain (`https://mirroboard.vercel.app`). *(Required by tldraw v5 on non-localhost production domains — without it, the canvas stays blank.)*
4. Add **Environment Variables** (all public **Config** values — **no secrets**):
   - `VITE_API_URL` = `https://<your-backend>.onrender.com/api`
   - `VITE_REALTIME_URL` = `wss://<your-realtime>.onrender.com`
   - `VITE_TLDRAW_LICENSE_KEY` = *(your tldraw license key)*
5. Deploy! (`frontend/vercel.json` ensures refreshing nested routes like `/boards/1` works without 404.)

### Step 7: Connect Services & Verify
1. Confirm `FRONTEND_URL` on **both** `mirro-backend` and `mirro-realtime` matches your exact Vercel URL (`https://mirroboard.vercel.app`, with **no trailing slash**).
2. Check health endpoints:
   - `https://<your-backend>.onrender.com/api/health` → `{"status":"ok","database":"connected","evalHooksEnabled":false}`
   - `https://<your-realtime>.onrender.com/health` → `{"ok":true,"redisConnected":true}`
3. Run a full end-to-end check: Register with **any** email + receive OTP → Login → Create workspace & board → Verify dot-grid, sticky notes & custom cursor render → Open in 2 browsers for live sync & chat → Run AI Facilitator → Test Notification Preferences & PNG/SVG/PDF Export → Confirm `POST /api/eval/session` returns `404`.

### Local Full-Stack Docker Compose (Optional)
```powershell
docker compose up --build
```
Starts **PostgreSQL**, **Redis**, **Backend (`:5000`)**, **Realtime (`:1234`)**, **AI Worker**, and **Frontend (`:5173`)** with persistent volumes and health checks.

### Useful Cloud Notes
- **Render free-tier cold start:** Idle services sleep after 15 minutes and take ~50 seconds to wake up on the first request.
- **Keep secrets safe:** Never put real keys or webhook secrets in `.env.example` or frontend `VITE_` variables. Use `.env` (gitignored) locally and platform Environment settings in production.

---

## What's Next (Optional)
- **Full Playwright E2E Suite:** Automate browser tests across all user journeys.

---

## Contact

- **Author:** Aditya Kumar
- **Support:** `support@mirro.app`
- **Repository:** [github.com/Aditya-kumar2004/mirro-collaborative-whiteboard](https://github.com/Aditya-kumar2004/mirro-collaborative-whiteboard)

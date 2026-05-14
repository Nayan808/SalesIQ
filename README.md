# SalesIQ — Real-Time Sales & Inventory Analytics

A full-stack enterprise analytics dashboard built with **Next.js 14**, streaming live Indian e-commerce data with interactive charts, dual dashboards, JWT authentication, and one-click Vercel deployment.

**Live Demo → [https://large-delta.vercel.app](https://large-delta.vercel.app)**

---

## Requirements

| Tool | Minimum Version | Notes |
|------|----------------|-------|
| **Node.js** | 18.x or higher | 20.x recommended |
| **npm** | 9.x or higher | Comes with Node.js |
| **Git** | Any recent version | For cloning |

> No database required. No external services required. Everything runs locally out of the box.

---

## Quick Start (Local Dev)

### 1. Clone the repository

```bash
git clone https://github.com/Nayan808/SalesIQ.git
cd SalesIQ
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

```env
# Generate a secret key with: openssl rand -base64 32
NEXTAUTH_SECRET="paste-your-generated-secret-here"

# Keep this for local dev
NEXTAUTH_URL="http://localhost:3000"
```

> **Generate secret quickly:**
> ```bash
> openssl rand -base64 32
> ```

### 4. Run the development server

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Default Login Credentials

| Role  | Email                  | Password     |
|-------|------------------------|--------------|
| Admin | `admin@salesiq.com`    | `Admin@1234` |

You can also create a new account at `/register`.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build optimized production bundle |
| `npm start` | Start production server (after build) |
| `npm run lint` | Run ESLint checks |

---

## Project Structure

```
SalesIQ/
├── src/
│   ├── app/
│   │   ├── (auth)/               # Login & Register pages
│   │   ├── api/
│   │   │   ├── auth/             # NextAuth endpoints
│   │   │   ├── seed/             # Bulk historical data (800 rows)
│   │   │   └── stream/           # Live polling endpoint (1 row / 2s)
│   │   └── dashboard/
│   │       ├── page.tsx          # Dashboard 1 — Overview
│   │       └── insights/page.tsx # Dashboard 2 — Deep Insights
│   ├── components/
│   │   ├── auth/                 # LoginForm, RegisterForm
│   │   ├── dashboard/            # All chart components
│   │   ├── providers/            # SocketProvider, AuthProvider
│   │   └── ui/                   # Button, Card, Input, Badge, Label
│   ├── hooks/
│   │   └── useSocket.ts          # Polling hook (seed + live stream)
│   ├── lib/
│   │   ├── auth.ts               # NextAuth config
│   │   ├── data-generator.ts     # Seeded Indian e-commerce data (800 rows)
│   │   ├── forecast.ts           # Linear regression (simple-statistics)
│   │   ├── users-store.ts        # JSON file-based user store
│   │   ├── utils.ts              # formatCurrency (INR ₹), cn()
│   │   └── validations.ts        # Zod schemas
│   └── types/                    # TypeScript interfaces
├── data/
│   └── users.json                # User store (pre-seeded with admin)
├── middleware.ts                  # Protects /dashboard/** routes
├── vercel.json                   # Vercel deployment config
└── .env.example                  # Environment variable template
```

---

## Dashboards

### Overview (`/dashboard`)
- **KPIs** — Total Revenue, Orders, Net Profit, Avg Order Value
- **Sales & Profit Chart** — Area chart over time
- **Customer Segmentation** — VIP / Regular / Occasional pie chart
- **India Regional Heatmap** — 5 zones (North, South, East, West, Central)
- **Sales Forecast** — Linear regression, next 5 days
- **Live Feed Ticker** — Latest transactions with low-stock alerts
- **Revenue by Category** — Grouped bar chart (Electronics, Fashion, etc.)
- **Top Products** — Ranked list by cumulative revenue

### Deep Insights (`/dashboard/insights`)
- **KPIs** — Units Sold, Unique Customers, Profit Margin %, Avg Discount %
- **Revenue vs Profit** — Grouped bar chart by category
- **Segment Revenue Radar** — Individual / Business / Enterprise
- **City Performance** — Top 8 cities by sales
- **Discount Analysis** — Discount tiers vs profit margin

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Auth | NextAuth.js v4 — JWT strategy |
| Password hashing | bcryptjs (12-round salt) |
| Validation | Zod + react-hook-form |
| Charts | Recharts |
| Styling | Tailwind CSS (dark theme) |
| UI Primitives | Radix UI + shadcn-style components |
| Notifications | Sonner (toast alerts) |
| Icons | Lucide React |
| Forecasting | simple-statistics (linear regression) |
| Deployment | Vercel (serverless, no DB needed) |

---

## Deploy to Vercel

### Option A — One-click via GitHub

1. Fork this repo
2. Go to [vercel.com/new](https://vercel.com/new) and import the fork
3. Add environment variables in the Vercel dashboard:

| Variable | Value |
|----------|-------|
| `NEXTAUTH_SECRET` | Output of `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` |

4. Click **Deploy**

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

Then set env vars:

```bash
vercel env add NEXTAUTH_SECRET production
vercel env add NEXTAUTH_URL production
vercel --prod   # redeploy to pick up env vars
```

---

## How the Data Stream Works

No external data source or WebSocket server needed.

1. **On page load** — client fetches `/api/seed` which returns all 800 pre-generated rows instantly. Every chart renders immediately.
2. **Every 2 seconds** — client polls `/api/stream` which returns one new row. Charts update live.
3. **Data generation** — uses a seeded pseudo-random function so every row is deterministic and consistent across serverless instances.

All data is Indian e-commerce themed — Indian names, cities, states, regions, products (Electronics, Fashion, Home & Kitchen, Books, Sports).

---

## Authentication Flow

- Passwords hashed with **bcrypt (12 rounds)** — never stored in plain text
- Sessions use **JWT** stored in an httpOnly cookie
- All `/dashboard/**` routes protected by `middleware.ts` — unauthenticated users redirected to `/login`
- New users can register at `/register` with real-time password strength validation

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXTAUTH_SECRET` | Yes | Random 32-byte string for signing JWT tokens |
| `NEXTAUTH_URL` | Yes | Base URL of the app (`http://localhost:3000` locally) |

---

## Notes for Production (Vercel)

- `data/users.json` is committed intentionally — Vercel's filesystem is read-only, so new registrations persist in server memory per container lifetime (reset on cold start). The admin account always works because it is read from the committed file.
- `NEXTAUTH_SECRET` must be set — without it, login will fail in production.

---

## License

MIT

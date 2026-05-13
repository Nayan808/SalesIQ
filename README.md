# SalesIQ — Real-time Sales & Inventory Analytics

Enterprise-grade dashboard with live data streaming, ML forecasting, auth, and PostgreSQL.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Browser (Next.js 14 App Router)                            │
│  ┌──────────┐ ┌────────────┐ ┌──────────┐ ┌─────────────┐  │
│  │ Auth     │ │ KPI Cards  │ │ Map/Heat │ │ Forecast    │  │
│  │ (JWT)    │ │ Recharts   │ │ react-   │ │ simple-     │  │
│  │          │ │            │ │ simple-  │ │ statistics  │  │
│  │          │ │            │ │ maps     │ │             │  │
│  └──────────┘ └────────────┘ └──────────┘ └─────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │ WebSocket (Socket.io)
┌────────────────────────▼────────────────────────────────────┐
│  Stream Server (Node.js :3001)                              │
│  CSV rows emitted every 2 seconds (producer-consumer)       │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│  data/superstore.csv   ← python3 scripts/fetch_data.py      │
└─────────────────────────────────────────────────────────────┘
```

## Prerequisites

| Tool | Min version |
|------|-------------|
| Node.js | 18 |
| npm | 9 |
| Python | 3.10 |
| PostgreSQL | 14 |

## Quick Start

### 1. Install dependencies

```bash
npm install
cd server && npm install && cd ..
pip install -r scripts/requirements.txt
```

### 2. Set up environment

```bash
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL and a generated NEXTAUTH_SECRET
# Generate secret: openssl rand -base64 32
```

### 3. Set up PostgreSQL

```bash
# Create the database (adjust credentials as needed)
createdb salesdb

# Push the schema
npm run db:generate
npm run db:push
```

### 4. (Optional) Download real Kaggle data

```bash
# Place your kaggle.json at ~/.kaggle/kaggle.json first
python3 scripts/fetch_data.py
# If you don't have Kaggle credentials the server generates synthetic data automatically
```

### 5. Start everything

```bash
# Terminal 1 — Next.js dev server
npm run dev

# Terminal 2 — WebSocket stream server
npm run stream
```

Open http://localhost:3000, register an account, and explore the live dashboard.

## Features

| Feature | Implementation |
|---------|---------------|
| Auth | NextAuth.js + Credentials + bcrypt (12-round salt) + JWT sessions |
| Route protection | `middleware.ts` blocks `/dashboard/**` without a valid token |
| Input validation | Zod schemas on both client (react-hook-form) and server (API routes) |
| Live data feed | Socket.io emits one CSV row every 2 s (configurable via `EMIT_INTERVAL`) |
| Sales chart | Recharts AreaChart — last 30 streaming days |
| Forecast | Linear regression via `simple-statistics` — next 5 days |
| Regional heatmap | `react-simple-maps` US map — states glow on incoming sale |
| Customer segments | VIP (≥$1k) / Regular ($200–$999) / Occasional (<$200) — live PieChart |
| Inventory alerts | Sonner toast when `stockCount < 10` |
| Database | PostgreSQL + Prisma ORM (User + Sale models) |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | 32-byte random string for JWT signing |
| `NEXTAUTH_URL` | Base URL of the Next.js app (e.g. http://localhost:3000) |
| `NEXT_PUBLIC_SOCKET_URL` | WebSocket server URL (e.g. http://localhost:3001) |

## Scripts

```bash
npm run dev          # Next.js dev server (port 3000)
npm run stream       # WebSocket stream server (port 3001)
npm run build        # Production build
npm run db:push      # Sync Prisma schema → database
npm run db:studio    # Open Prisma Studio
python3 scripts/fetch_data.py --list-datasets  # Browse Kaggle datasets
```

## Security Highlights

- Passwords: bcrypt with 12 rounds — never stored in plain text
- Sessions: JWT strategy with `NEXTAUTH_SECRET`
- Route guard: `middleware.ts` → `next-auth/middleware` blocks unauthenticated access to all `/dashboard/**` paths server-side
- Input: Zod validates every registration and login payload before it touches the database
- CORS: Stream server only accepts connections from `CLIENT_URL`

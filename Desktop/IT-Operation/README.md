# IT Operational Intelligence Center

Modern enterprise-grade IT operations platform built with:

- Next.js 16
- Tailwind CSS
- shadcn/ui component architecture
- Supabase PostgreSQL + Auth
- Recharts
- Framer Motion

## Features

- Executive Dashboard
- Ticket Management
- Asset Management
- Employee Lifecycle
- AI Analytics
- Authentication (Supabase)
- Dark/Light mode
- Responsive layout
- Real-time widgets
- SLA charts
- Ticket heatmap
- Asset status tables
- Activity timeline

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Database Setup

Run the SQL in:

- `supabase/schema.sql`

This creates tables, indexes, RLS policies, and seed data.

## SharePoint Ingestion API

Use this endpoint to ingest tickets from SharePoint or Power Automate:

- `POST /api/tickets/sharepoint`
- Header: `Content-Type: application/json`
- Optional security header (recommended): `x-sharepoint-token: <SHAREPOINT_INGEST_TOKEN>`

Required env vars:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SHAREPOINT_INGEST_TOKEN` (optional but recommended)

Accepted payload formats:

- Array: `[{"ticket_no":"INC-1", ...}]`
- Wrapper: `{"items":[...]}` or `{"value":[...]}`

Supported input fields (case-insensitive by mapping):

- Ticket no: `ticket_no`, `ticketNo`, `TicketNo`, `id`
- Title: `title`, `Title`, `subject`
- Priority: `P1/P2/P3/P4` or `High/Medium/Low`
- Status: `Open`, `In Progress`, `Resolved`, `Blocked` (also maps `Closed` -> `Resolved`)
- Team: `team`, `owner` (default `SharePoint`)
- Opened date: `opened_at`, `openedAt`, `OpenedAt`, `created_at`
- Closed date: `closed_at`, `closedAt`, `ClosedAt`

Example:

```bash
curl -X POST http://localhost:3000/api/tickets/sharepoint \
  -H "Content-Type: application/json" \
  -H "x-sharepoint-token: YOUR_SHARED_TOKEN" \
  -d '{
    "items": [
      {
        "ticketNo": "INC-2026-001",
        "title": "VPN auth failures",
        "priority": "High",
        "status": "In Progress",
        "team": "Network Operations",
        "openedAt": "2026-03-12T09:30:00Z"
      }
    ]
  }'
```

## Folder Structure

```text
app/
  api/
    assets/route.ts
    dashboard/route.ts
    employees/route.ts
    insights/route.ts
    realtime/route.ts
    tickets/route.ts
    tickets/sharepoint/route.ts
  auth/
    callback/route.ts
    login/page.tsx
    logout/route.ts
  ops-center/
    ai-analytics/page.tsx
    assets/page.tsx
    employees/page.tsx
    settings/page.tsx
    tickets/page.tsx
    layout.tsx
    page.tsx
  globals.css
  layout.tsx
  page.tsx
components/
  ops-center/
    charts/
    app-shell.tsx
    sidebar.tsx
    topbar.tsx
    kpi-grid.tsx
    ticket-table.tsx
    asset-status-table.tsx
    employee-lifecycle-table.tsx
    ai-insight-cards.tsx
    activity-timeline.tsx
    realtime-widgets.tsx
  providers/
    theme-provider.tsx
  ui/
    avatar.tsx
    badge.tsx
    button.tsx
    card.tsx
    input.tsx
    table.tsx
hooks/
  use-realtime-metrics.ts
lib/
  mock/ops-data.ts
  ops-service.ts
  supabase/
    client.ts
    middleware.ts
    server.ts
  utils.ts
supabase/
  schema.sql
types/
  ops.ts
middleware.ts
```

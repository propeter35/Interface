# Interface — Inspection Management Dashboard

A React-based inspection management screen built for **Gulf Coast Energy Partners**, enabling their safety and compliance teams to view, search, filter, and upload oil & gas inspection records with AI-powered document extraction.

![Dashboard View](docs/dashboard.png)

---

## Context

Gulf Coast Energy Partners sent over a sample of their inspection data spanning multiple facilities across the Gulf region — including offshore platforms (Platform 3, 7, 12), the Fourchon Processing plant, and Morgan City Terminal. The dataset covers a range of inspection types: structural integrity checks, PSM audits, monthly safety walkthroughs, confined space entry audits, fire suppression tests, and incident investigations.

Each record carries a status (pass, fail, or open), an inspector name, and zero or more findings with severity levels and OSHA reference codes. This dashboard provides their team a single pane of glass into all inspection activity, with the ability to upload new inspection documents and have their properties automatically extracted by an LLM.

---

## Features

### 1. Inspection List — Sorted by Date (Newest First)
Inspections render in a card-based list, sorted by date descending. Each card shows a brief summary along with colored severity dots for at-a-glance triage.

### 2. Key Properties on Every Card
Each card surfaces: **inspection type**, **date**, **location**, and **status** (pass/fail/open), plus the assigned inspector and a one-line summary.

### 3. Detail Panel with Findings
Clicking any inspection opens a detail panel — side panel on desktop, bottom sheet on mobile — showing the full record: summary, all findings with severity badges, and clickable OSHA reference links.

![Detail View](docs/detail-view.png)

### 4. Status Filtering
Tab-based filters (All / Failed / Open / Passed) let users isolate inspections by status. Each tab shows a live count.

### 5. Search
A search bar filters inspections in real time by **location**, **inspection type**, or **inspector name**.

### 6. Document Upload
The **Upload Document** button opens a modal with drag-and-drop and file picker support. Accepts `.docx`, `.pdf`, and `.txt` files.

### 7. LLM-Powered Extraction
Uploaded documents are sent to an LLM which extracts structured data — ID, location, type, date, inspector, status, summary, and findings (with severity + OSHA refs) — and adds the new inspection to the dashboard immediately.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router, React 19) |
| Language | TypeScript 5.7 |
| Styling | Tailwind CSS 3.4 + shadcn/ui (Radix primitives) |
| LLM | Anthropic SDK — server-side API route |
| Package Manager | pnpm |

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm

### Installation

```bash
pnpm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
ANTHROPIC_API_KEY=your-api-key
LLM_MODEL=claude-sonnet-4-20250514
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
pnpm build && pnpm start
```

---

## Project Structure

```
app/
  api/extract-inspection/route.ts   Server-side LLM extraction endpoint
  layout.tsx                        Root layout (fonts, metadata)
  page.tsx                          Entry point — renders InspectionDashboard
  globals.css                       Tailwind base + CSS custom properties
components/
  inspection-dashboard.tsx          Main dashboard (stats bar, filters, list, detail)
  inspection-card.tsx               Individual inspection card
  inspection-detail.tsx             Full detail view with findings
  upload-modal.tsx                  Upload modal with drag-and-drop + AI extraction
  ui/                               shadcn/ui component library (Button, Badge, Card, etc.)
lib/
  inspection-data.ts                TypeScript interfaces + Gulf Coast sample data
  format-date.ts                    Timezone-safe date formatting helpers
  utils.ts                          cn() — Tailwind class merge utility
public/
  logo.png                          Interface logo
```

---

## Code Documentation

### `app/page.tsx`

Entry point. Renders the `<InspectionDashboard />` component as the sole page content. Kept intentionally minimal — all logic lives in the component tree.

---

### `app/layout.tsx`

Root layout that configures:
- **Inter** as the sans-serif body font (`--font-inter`)
- **JetBrains Mono** as the monospace font (`--font-mono`) — used for inspection IDs
- HTML metadata (title: "Interface | Inspection Management")

---

### `app/globals.css`

Defines the full design token system as CSS custom properties under `:root` (light) and `.dark` (dark). Tokens include `--background`, `--foreground`, `--card`, `--primary`, `--destructive`, `--muted`, `--accent`, `--border`, `--ring`, and `--chart-*` colors — all in HSL format for Tailwind compatibility.

Base layer applies `border-border` globally and sets `bg-background text-foreground` on `<body>`.

---

### `lib/inspection-data.ts`

Defines the core data model with three TypeScript interfaces:

- **`Finding`** — A single inspection finding with `severity` (critical/high/medium/low), `description`, and optional `osha_ref`.
- **`Inspection`** — A complete inspection record: `id`, `location`, `type`, `date` (YYYY-MM-DD), `inspector`, `status` (pass/fail/open), `summary`, and an array of `Finding`s.
- **`InspectionData`** — Top-level wrapper with `company`, `export_date`, and `inspections[]`.

Also exports `initialInspectionData` — the Gulf Coast sample dataset containing 8 inspections across 5 locations, with findings referencing real OSHA standards (1910.22, 1910.119, 1910.133, 1910.146, 1910.1200).

---

### `lib/format-date.ts`

Two date formatting functions that **parse date strings manually** (splitting on `-`) rather than using `new Date(dateStr)`. This avoids timezone-induced off-by-one errors that cause React hydration mismatches between server and client.

- **`formatDate("2025-01-10")`** → `"Jan 10, 2025"` — used on inspection cards.
- **`formatDateLong("2025-01-10")`** → `"Fri, January 10, 2025"` — used in the detail panel.

---

### `lib/utils.ts`

Exports `cn()` — a utility that merges Tailwind class names using `clsx` (conditional joining) and `tailwind-merge` (deduplication of conflicting utilities like `p-2 p-4`). Used throughout every component.

---

### `components/inspection-dashboard.tsx`

The main dashboard component. Manages all top-level state and orchestrates the UI:

**State:**
| Variable | Type | Purpose |
|----------|------|---------|
| `inspections` | `Inspection[]` | Full list (sample data + any uploaded) |
| `search` | `string` | Current search query |
| `statusFilter` | `"all" \| "pass" \| "fail" \| "open"` | Active status tab |
| `selected` | `Inspection \| null` | Currently selected inspection for detail view |
| `uploadOpen` | `boolean` | Whether the upload modal is visible |

**Filtering logic** (`useMemo`):
1. Filters by status tab (if not "all")
2. Filters by search query — matches against `location`, `type`, `inspector`, and `id` (case-insensitive)
3. Sorts by date descending (newest first)

**Layout sections:**
- **Header** — Logo, company name, Upload button, settings/profile icons. Sticky with backdrop blur.
- **StatsBar** — 6 metric cards (Total, Pass Rate, Passed, Failed, Open, Critical findings). Computed from the full inspection list.
- **Filters** — Tabs component for status filtering (All/Failed/Open/Passed) with live counts. Search input with clear button.
- **Content** — Two-column layout: scrollable card list on the left, sticky detail panel on the right (desktop). Empty state shown when no inspections match filters.
- **Mobile detail sheet** — On screens below `lg`, the detail view renders as a bottom sheet overlay with backdrop blur and slide-in animation.

---

### `components/inspection-card.tsx`

Renders a single inspection as a clickable card. Displays:

- **ID** in monospace font
- **Status badge** — color-coded (green/red/amber) with icon (CheckCircle2/AlertTriangle/Clock)
- **Inspection type** as the card title
- **Metadata row** — location (MapPin), date (Calendar), inspector (User)
- **Severity dots** — unique colored dots for each severity level found in the inspection's findings (red = critical, orange = high, amber = medium, gray = low)
- **Summary** — truncated to 2 lines

Uses a `STATUS` lookup map and `SEVERITY_DOT` color map to keep rendering logic declarative. Highlights with a ring when `isSelected` is true.

---

### `components/inspection-detail.tsx`

Full detail view for a selected inspection. Renders inside the side panel (desktop) or bottom sheet (mobile).

**Header section:**
- Inspection ID, status badge, type (as title)
- Location, long-format date, inspector

**Body (scrollable):**
- **Summary** block
- **Findings** section with severity count dots in the header
- Each finding rendered via `FindingCard`:
  - Severity icon + badge (Critical/High/Medium/Low)
  - Finding description
  - Clickable OSHA reference link (routes to `osha.gov/laws-regs/regulations/standardnumber/...`)
- If no findings: shows a green "No findings recorded" empty state

Uses a `SEVERITY` lookup map for icon, label, color class, and dot color per severity level.

---

### `components/upload-modal.tsx`

Modal dialog for uploading inspection documents. Manages a 4-state flow:

| State | UI |
|-------|-----|
| `idle` | Drag-and-drop zone + file picker. Shows selected file name/size. "Extract with AI" button. |
| `extracting` | Centered spinner with "AI is analyzing your document..." message. |
| `success` | Green confirmation + extracted data preview (type, location, inspector, status, finding severity badges). Two actions: "Upload Another" or "Add to Inspections". |
| `error` | Red error icon + message + "Try Again" button. |

**Upload flow:**
1. User drops or selects a file (`.docx`, `.pdf`, `.txt`)
2. Clicks "Extract with AI"
3. File is sent as `FormData` via `POST /api/extract-inspection`
4. On success, extracted `Inspection` object is previewed
5. User confirms → `onInspectionExtracted` callback adds it to the dashboard list

Supports drag-and-drop with visual feedback (`isDragging` state toggles border/background color).

---

### `app/api/extract-inspection/route.ts`

Server-side Next.js API route (`POST`) that handles the LLM extraction pipeline:

**Flow:**
1. Receives `multipart/form-data` with a `file` field
2. Converts file to base64
3. Builds an LLM message with two content blocks:
   - **Text block**: The extraction prompt — instructs the LLM to return structured JSON with `id`, `location`, `type`, `date`, `inspector`, `status`, `summary`, and `findings[]`
   - **Document block**: The uploaded file as base64 (PDF uses `application/pdf` media type, DOCX uses the Office MIME type, TXT is inlined as text)
4. Sends to the LLM via `client.messages.create()` with the model specified by `process.env.LLM_MODEL`
5. Parses the JSON response (strips markdown code fences if present)
6. Auto-generates an `INS-{year}-{random}` ID if the document didn't contain one
7. Returns `{ inspection: {...} }` as JSON

**Prompt engineering:**
The extraction prompt defines explicit status rules (pass = successful, fail = violations found, open = unresolved) and directs attention to safety violations, missing certifications, structural issues, and handwritten notes. Output schema matches the `Inspection` TypeScript interface exactly.

---

### `components/ui/`

Auto-generated [shadcn/ui](https://ui.shadcn.com/) components built on Radix UI primitives. Used throughout the app:

- **Badge** — Status labels, severity tags
- **Button** — Actions (Upload, Close, Filter clear)
- **Card** — Inspection card wrapper
- **Dialog** — Upload modal
- **Input** — Search field
- **ScrollArea** — Detail panel scrolling
- **Separator** — Section dividers
- **Tabs** — Status filter tabs

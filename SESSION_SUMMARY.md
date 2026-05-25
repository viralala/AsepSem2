# BioAI — Session Summary

## Project Overview

**BioAI** is a full-stack biomedical/genomic data platform.

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Framer Motion, GSAP
- **Backend**: FastAPI (Python), Biopython, Anthropic Claude API
- **Database/Cache**: Supabase (PostgreSQL)
- **Repo**: https://github.com/viralala/AsepSem2
- **Local frontend**: http://localhost:3001
- **Local backend**: http://localhost:8000

---

## Directory Structure

```
D:\Study FY\BioAI\
├── frontend/                  # Next.js 14 app
│   ├── app/
│   │   ├── globals.css        # Glassmorphism, noise texture, glow utilities
│   │   ├── layout.tsx         # Fixed radial glow background + noise overlay
│   │   ├── page.tsx           # Home — GSAP + Framer Motion animations
│   │   ├── search/page.tsx    # Gene search (Suspense-wrapped)
│   │   ├── gene/[id]/page.tsx # Gene detail + protein panel
│   │   ├── organisms/page.tsx # Model organism browser (Suspense-wrapped)
│   │   ├── tools/
│   │   │   ├── translate/page.tsx  # DNA→Protein translator (Suspense-wrapped)
│   │   │   └── risk/page.tsx       # 23andMe SNP risk predictor
│   │   └── about/page.tsx
│   ├── components/
│   │   ├── GeneCard.tsx            # Framer Motion hover lift
│   │   ├── GenomicChatbot.tsx      # FAB + panel, streaming SSE, AnimatePresence
│   │   ├── Navbar.tsx              # Glass bar, layoutId active pill
│   │   ├── OrganismBrowser.tsx
│   │   ├── ProteinPanel.tsx        # UniProt + AlphaFold iframe
│   │   └── SequenceViewer.tsx
│   ├── lib/
│   │   ├── types.ts           # All TypeScript interfaces + ORGANISM_INFO
│   │   ├── ncbi.ts            # Frontend NCBI helpers
│   │   ├── claude.ts          # streamChatMessage / sendChatMessage
│   │   └── utils.ts           # apiFetch, BACKEND_URL, cn()
│   ├── .env.local             # NEXT_PUBLIC_BACKEND_URL (needs filling)
│   ├── next.config.mjs        # CSP for AlphaFold iframe
│   ├── tailwind.config.ts     # safelist: text-bio-{a,t,g,c}
│   └── package.json           # framer-motion, gsap, @gsap/react included
│
├── backend/
│   ├── main.py                # FastAPI app, DynamicCORSMiddleware, lifespan
│   ├── requirements.txt
│   ├── railway.toml           # Railway deployment config
│   ├── .env                   # API keys (needs filling — see below)
│   ├── models/
│   │   └── schemas.py         # All Pydantic v2 models
│   ├── routers/
│   │   ├── genes.py           # /genes/* endpoints
│   │   ├── sequences.py       # /sequences/translate
│   │   ├── predict.py         # /predict/snp-risk (23andMe upload)
│   │   ├── chat.py            # /chat/message + /chat/stream (SSE)
│   │   └── organisms.py
│   └── services/
│       ├── ncbi_service.py    # NCBI E-utilities, Semaphore rate limiting, cache
│       ├── biopython_service.py  # translate_sequence, find_orfs
│       ├── uniprot_service.py    # UniProt REST + AlphaFold
│       └── cache_service.py     # Supabase SHA-256 cache, 24h TTL
│
└── supabase/
    └── schema.sql             # api_cache table DDL — run this in Supabase SQL editor
```

---

## Environment Variables — Still Need Filling

### `backend/.env`
```env
ANTHROPIC_API_KEY=sk-ant-...
NCBI_API_KEY=...                   # optional but recommended (10 req/s vs 3)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### `frontend/.env.local`
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

> For production, set `NEXT_PUBLIC_BACKEND_URL` to your Railway backend URL.

---

## Supabase Setup

Run `supabase/schema.sql` in your Supabase project's SQL editor:

```sql
create table if not exists api_cache (
  id          bigserial primary key,
  cache_key   text not null unique,
  namespace   text not null,
  value       jsonb not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);
create index if not exists api_cache_key_idx on api_cache(cache_key);
create index if not exists api_cache_expires_idx on api_cache(expires_at);
```

---

## Running Locally

```bash
# Backend
cd "D:\Study FY\BioAI\backend"
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend
cd "D:\Study FY\BioAI\frontend"
npm install
npm run dev
# Opens at http://localhost:3001 (3000 may be in use)
```

---

## Features Built

| Feature | Route | Backend Endpoint |
|---|---|---|
| Gene Search (NCBI) | `/search` | `GET /genes/search` |
| Gene Detail + Protein | `/gene/[id]` | `GET /genes/{id}`, `GET /genes/{id}/protein` |
| Model Organism Browser | `/organisms` | `GET /organisms/{name}` |
| DNA→Protein Translator | `/tools/translate` | `POST /sequences/translate` |
| SNP Risk Predictor | `/tools/risk` | `POST /predict/snp-risk` |
| AI Chatbot (streaming) | all pages (FAB) | `POST /chat/stream` (SSE) |

---

## Visual Design System

- **Background**: 5 fixed radial gradient glows (purple, blue, pink, teal, indigo) — never scroll away
- **Noise overlay**: SVG `fractalNoise` at `opacity-[0.028]` + `mix-blend-overlay`
- **Cards**: `glass-card` = `rgba(5,12,42,0.50)` + `backdrop-blur(20px)` + `border: rgba(255,255,255,0.07)`
- **Card hover**: teal border glow + `box-shadow` + slight `translateY`
- **GSAP**: Hero stagger timeline, ScrollTrigger for features + organism grid
- **Framer Motion**: Button `whileHover` scale/lift, card hover lift, `layoutId` nav pill, `AnimatePresence` chatbot panel, pulsing FAB ring

---

## Deployment

### Frontend → Vercel
- Connect `viralala/AsepSem2` repo, set root to `frontend/`
- Add `NEXT_PUBLIC_BACKEND_URL` env var pointing to Railway backend

### Backend → Railway
- Connect repo, set root to `backend/`
- `railway.toml` is already configured
- Add all `backend/.env` vars in Railway dashboard

### CORS
The backend `DynamicCORSMiddleware` accepts:
- `http://localhost:3000`, `http://localhost:3001`
- Any `https://*.vercel.app` preview URL (regex match)
- Your custom production domain (add to `ALLOWED_ORIGINS` list in `main.py`)

---

## Key Technical Notes

- `useSearchParams()` requires Suspense boundary in Next.js 14 — all affected pages are split into `{Name}Content` + `<Suspense>` wrapper
- NCBI rate limit handled via `asyncio.Semaphore(3)` + tenacity retry (exponential backoff)
- Claude model: `claude-sonnet-4-20250514`
- Chat streaming: SSE via `client.messages.stream()`, frontend reads with `ReadableStream`
- 23andMe parser: filters `#` comment lines, extracts `rs`-prefixed rsIDs, queries first 100 against GWAS Catalog

---

## Git Status

- All code pushed to `master` branch of `viralala/AsepSem2`
- Last commit: `feat: radial glow background, glassmorphism cards, GSAP + Framer Motion animations`
- A PR was requested but not completed — to create one, branch off `master` and open a PR against `main` (if it exists) or use GitHub's compare UI

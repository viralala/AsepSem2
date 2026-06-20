# BioAI — Genomic Intelligence Platform

> A unified biomedical and genomic data platform for students, researchers, and laypersons.  
> Queries live data from NCBI, UniProt, GWAS Catalog, and AlphaFold. AI explanations via Anthropic Claude.

---

## Features

| Module | Description |
|---|---|
| **Gene Search** | NCBI E-utilities search across 6 model organisms with disease/protein card display |
| **Gene Detail** | Full gene page with RefSeq IDs, publications, protein panel, and 3D structure |
| **Organism Browser** | Reference genome stats, key genes, and sample sequences for 6 organisms |
| **DNA Translator** | DNA → mRNA → Protein with codon-by-codon animation and FASTA export |
| **SNP Risk Predictor** | Upload 23andMe file → GWAS Catalog lookup → AI-generated risk report |
| **AI Chatbot** | Context-aware Claude assistant on every page, adapts to expertise level |

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 14 (App Router), Tailwind CSS, shadcn/ui, TypeScript |
| **Backend** | FastAPI (Python 3.11+), Biopython, httpx, tenacity |
| **Database / Auth** | Supabase (PostgreSQL) |
| **AI** | Anthropic Claude (`claude-sonnet-4-20250514`) |
| **External APIs** | NCBI E-utilities, UniProt REST, GWAS Catalog, AlphaFold EBI |

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- A [Supabase](https://supabase.com) project
- An [Anthropic API key](https://console.anthropic.com/)
- An [NCBI API key](https://www.ncbi.nlm.nih.gov/account/) *(optional but recommended)*

---

### 1. Clone & Configure

```bash
git clone <repo-url>
cd BioAI
```

**`backend/.env`** (copy from `backend/.env.example`):

```env
ANTHROPIC_API_KEY=sk-ant-...
NCBI_API_KEY=your_ncbi_key
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
FRONTEND_URL=http://localhost:3000
```

**`frontend/.env.local`** (copy from `frontend/.env.local.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

---

### 2. Supabase Setup

1. Create a new Supabase project
2. Open the **SQL Editor**
3. Run `supabase/schema.sql` to create the `api_cache` and `user_favorites` tables

---

### 3. Backend Setup

```bash
cd backend
python -m venv venv

# macOS / Linux
source venv/bin/activate
# Windows
venv\Scripts\activate

pip install -r requirements.txt
cp .env.example .env
# Fill in your API keys

uvicorn main:app --reload --port 8000
# API docs → http://localhost:8000/docs
```

---

### 4. Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Fill in your Supabase credentials

npm run dev
# App → http://localhost:3000
```

---

## Project Structure

```
BioAI/
├── frontend/                        # Next.js 14 App Router
│   ├── app/
│   │   ├── page.tsx                 # Landing — hero search
│   │   ├── search/page.tsx          # Gene search results grid
│   │   ├── gene/[id]/page.tsx       # Gene detail + protein panel
│   │   ├── organisms/page.tsx       # Model organism browser
│   │   ├── tools/
│   │   │   ├── translate/page.tsx   # DNA → Protein tool
│   │   │   └── risk/page.tsx        # SNP risk predictor
│   │   └── about/page.tsx
│   ├── components/
│   │   ├── GeneCard.tsx             # Gene search result card
│   │   ├── GenomicChatbot.tsx       # Floating AI chatbot sidebar
│   │   ├── SequenceViewer.tsx       # Colored sequence display
│   │   ├── OrganismBrowser.tsx      # Tabbed organism explorer
│   │   ├── ProteinPanel.tsx         # UniProt + AlphaFold panel
│   │   └── Navbar.tsx
│   └── lib/
│       ├── types.ts                 # TypeScript interfaces
│       ├── utils.ts                 # apiFetch helper, cn()
│       ├── ncbi.ts                  # NCBI API calls
│       ├── uniprot.ts               # UniProt API calls
│       └── claude.ts                # Streaming chat helpers
│
├── backend/                         # FastAPI
│   ├── main.py                      # App entry, CORS, routers
│   ├── routers/
│   │   ├── genes.py                 # /genes/search, /genes/{id}
│   │   ├── sequences.py             # /sequences/translate, /sequences/fetch
│   │   ├── predict.py               # /predict/snp-risk
│   │   └── chat.py                  # /chat/message, /chat/stream (SSE)
│   ├── services/
│   │   ├── ncbi_service.py          # NCBI E-utils with retry + cache
│   │   ├── biopython_service.py     # DNA translation, ORF finding
│   │   ├── uniprot_service.py       # UniProt + AlphaFold fetch
│   │   └── cache_service.py         # Supabase 24h cache layer
│   └── models/
│       └── schemas.py               # Pydantic models
│
└── supabase/
    └── schema.sql                   # Run in Supabase SQL editor
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/genes/search?q=BRCA1&organism=human` | Search genes |
| `GET` | `/api/v1/genes/{id}` | Gene detail |
| `GET` | `/api/v1/genes/{id}/protein` | UniProt protein data |
| `GET` | `/api/v1/genes/{id}/publications` | PubMed articles |
| `POST` | `/api/v1/sequences/translate` | DNA → Protein translation |
| `GET` | `/api/v1/sequences/fetch/{accession}` | Fetch FASTA by accession |
| `POST` | `/api/v1/predict/snp-risk` | SNP risk report (`multipart/form-data`) |
| `POST` | `/api/v1/chat/message` | Single-turn chat |
| `POST` | `/api/v1/chat/stream` | Streaming SSE chat |

Full interactive docs available at `http://localhost:8000/docs` when the backend is running.

---

## Data Flow

```
User Search  →  FastAPI  →  NCBI E-utilities  →  Supabase cache  →  Gene Cards
Gene Detail  →  FastAPI  →  NCBI + UniProt + AlphaFold           →  Detail page
DNA Input    →  FastAPI  →  Biopython                            →  Codon animation
23andMe file →  FastAPI  →  GWAS Catalog  →  Claude              →  Risk report
Chat message →  FastAPI  →  Claude SSE stream                    →  Streaming UI
```

---

## Rate Limiting & Caching

| Resource | Limit | Notes |
|---|---|---|
| NCBI (no API key) | 3 req/s | Enforced via `asyncio.Semaphore` |
| NCBI (with API key) | 10 req/s | Set `NCBI_API_KEY` in `.env` |
| Response cache | 24h TTL | All NCBI/UniProt responses cached in Supabase |
| Chat streaming | SSE | Server-Sent Events for live token streaming |

---

## Deployment

### Vercel — Frontend

```bash
cd frontend
npx vercel --prod
# Set env vars in the Vercel dashboard
```

### Railway — Backend

1. Connect your repo to Railway
2. Set `ROOT_DIRECTORY` to `backend`
3. Add a `Procfile`:

```
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

4. Add all environment variables in the Railway dashboard

---

## Medical Disclaimer

> **BioAI is for educational and research purposes only.**  
> Nothing on this platform constitutes medical advice. The SNP risk predictor provides statistical associations from population studies and is **not predictive of individual health outcomes**. Always consult a qualified healthcare professional for medical guidance.

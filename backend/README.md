# GST Guardian — Backend

AI-powered multi-agent backend for verifying Indian consumer GST invoices. Built with FastAPI, it takes an uploaded invoice, runs it through a five-agent pipeline (OCR → GST registry check → compliance validation → plain-English explanation → risk scoring), and streams progress back to the frontend in real time.

## Tech Stack

### Core Framework
- **FastAPI** — REST API framework
- **Uvicorn** (standard) — ASGI server
- **python-multipart** — file upload handling
- **python-dotenv** — environment variable management

### AI & Machine Learning
- **Google Generative AI (Gemini)** — vision-based invoice OCR, data extraction, and plain-language explanation generation
- **Sentence-Transformers** — semantic similarity matching (used for HSN code matching)
- **RapidFuzz** — fuzzy string matching
- **scikit-learn** — supporting ML utilities

### Image & Data Processing
- **OpenCV** (headless) — image preprocessing
- **Pillow** — image handling
- **NumPy** — numerical operations
- **Pandas** — data manipulation
- **openpyxl** — reading/writing Excel (HSN dataset)

### Database
- **SQLite** — two databases: `GST_DB_NAME` (invoice history / trust scores) and `HSN_DB_NAME` (HSN code reference data)

## Architecture — Multi-Agent Pipeline

Each uploaded invoice passes sequentially through five agents:

| Agent | Module | Role |
|---|---|---|
| Agent 1 | `agents/agent1_ocr.py` | Document intelligence — Gemini Vision OCR & structured data extraction |
| Agent 2 | `agents/agent2_registry.py` | GST registry & identity verification (GSTIN status, business name match) |
| Agent 3 | `agents/agent3_validator.py` | Compliance validation — tax calculation checks, HSN validation |
| Agent 4 | `agents/agent4_explainer.py` | Plain-English explanation generation for the consumer |
| Agent 5 | `agents/agent5_meta.py` | Risk/fraud scoring — combines prior agent outputs into a final weighted trust score |

Results from each agent are streamed to the frontend via **Server-Sent Events (SSE)** as they complete, rather than waiting for the full pipeline to finish.

## API Endpoints

### Auth
| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/v1/auth/login` | Currently returns a mock user + mock token (not yet backed by real auth/DB lookup) |
| POST | `/api/v1/auth/signup` | Currently returns a mock user + mock token |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/dashboard/stats` | Aggregate stats: invoices processed, flags, average trust score |
| GET | `/api/v1/dashboard/charts` | Trend data for dashboard charts (currently static placeholder data) |
| GET | `/api/v1/dashboard/recent-activity` | Last 5 processed invoices |

### Invoice History
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/history` | Paginated, filterable list of past invoice checks (search, status, riskLevel, page, limit) |
| GET | `/api/v1/results/{invoice_id}` | Full stored report for a single invoice |
| DELETE | `/api/v1/history/{invoice_id}` | Deletes a history record |

### Upload & Verification Pipeline
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/upload` | Uploads an invoice file, returns a `task_id` |
| GET | `/api/v1/upload/stream/{task_id}` | SSE stream — runs Agents 1–5 against the uploaded file and streams live progress + final report |

## Setup

```bash
# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
echo "GEMINI_API_KEY=your_key_here" > .env

# Run the server
uvicorn main:app --reload
```

Server runs by default at `http://localhost:8000`.

## Frontend ↔ Backend Integration

The frontend is a separate **React + Vite** app that talks to this backend over HTTP/SSE.

**CORS:** the backend currently allows all origins, methods, and headers (`allow_origins=["*"]`), so the frontend can call it from any dev port without extra config. Tighten this to your actual frontend origin before deploying to production.

**Typical request flow:**
1. **Upload** — frontend `POST`s the invoice file to `/api/v1/upload` → backend saves it and returns a `task_id`.
2. **Stream** — frontend opens an `EventSource` connection to `/api/v1/upload/stream/{task_id}` (optionally passing a `weights` query param for custom scoring weights from a UI slider).
3. **Live updates** — backend pushes one SSE event per agent as it completes (`agentIndex`, `status`, `confidence`, `logs`), so the frontend can render each agent's progress in real time instead of a single loading spinner.
4. **Final report** — the last SSE event includes `complete: true` and a full `report` object (per-agent payloads + overall trust score), which the frontend renders as the verification result. The same report is persisted to SQLite and retrievable later via `/api/v1/results/{invoice_id}`.

**Example frontend SSE consumption:**
```javascript
const uploadRes = await fetch("http://localhost:8000/api/v1/upload", {
  method: "POST",
  body: formData, // FormData with the invoice file
});
const { task_id } = await uploadRes.json();

const source = new EventSource(
  `http://localhost:8000/api/v1/upload/stream/${task_id}`
);
source.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // data.agentIndex, data.status, data.confidence, data.logs, data.complete, data.report
  if (data.complete) source.close();
};
```

## Known Gaps / Notes
- Auth endpoints (`/api/v1/auth/login`, `/api/v1/auth/signup`) currently return mock tokens/users — no real authentication or password storage yet.
- Dashboard chart data (`/api/v1/dashboard/charts`) is currently static placeholder data, not derived from live DB queries.
- CORS is wide open (`*`) — restrict before production deployment.
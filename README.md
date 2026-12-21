# PaperTrail

### Every decision leaves a trail.

An AI-powered documentation intelligence system that transforms meeting conversations into traceable, version-controlled documentation updates and actionable compliance insights.

![Status](https://img.shields.io/badge/Status-In_Development-orange)
![Version](https://img.shields.io/badge/Version-0.1.0-blue)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![CUDA](https://img.shields.io/badge/CUDA-GPU_Detected-76B900?logo=nvidia&logoColor=white)
![Tests](https://img.shields.io/badge/Backend_Tests-6_Passed-brightgreen)

---

## Overview

Organizations make important decisions during meetings, but their documentation often fails to keep up. Technical specifications become outdated, decisions are lost in recordings, and policy violations can go unnoticed.

PaperTrail aims to bridge the gap between spoken decisions and organizational knowledge by combining automatic speech recognition (ASR), large language models (LLMs), retrieval-augmented generation (RAG), and intelligent document management.

The system is designed around two complementary engines:

- **Self-Updating Documentation Engine**
- **Intelligent Compliance Monitoring Engine**

## Core Features

### Self-Updating Documentation

- Automatic transcription of meeting recordings.
- Speaker diarization and timestamped evidence.
- Extraction of decisions, requirements, and action items.
- Semantic retrieval of relevant document sections.
- Detection of outdated or contradictory information.
- Context-aware document update proposals.
- Human-in-the-loop review and approval.
- Immutable document version history.
- Document rollback through version restoration.

### Intelligent Compliance Monitoring

- Retrieval of relevant organizational policies.
- Detection of potential policy violations.
- Evidence-backed compliance findings.
- Traceable audit logs.
- Human review of compliance alerts.

> These features are being implemented incrementally. The full-stack application foundation is operational, while the AI pipelines remain under development.

## Proposed System Architecture

```mermaid
flowchart TD
    A[Meeting Audio] --> B[Audio Preprocessing]
    B --> C[ASR - Faster Whisper]
    C --> D[Speaker Diarization]
    D --> E[LLM Decision Extraction]

    F[Existing Documents] --> G[Document Parsing]
    G --> H[Chunking and Embeddings]
    H --> I[Vector Database]

    E --> J[Semantic Retrieval]
    I --> J
    J --> K[Change and Conflict Detection]

    K --> L[Document Update Proposal]
    K --> M[Compliance Monitoring]

    L --> N[Human Review and Approval]
    N --> O[Version-Controlled Documents]

    M --> P[Compliance Findings]
    O --> Q[Audit Trail]
    P --> Q
```

## Application Architecture

```mermaid
flowchart TD
    A[Next.js Web Application]
    B[FastAPI REST API]
    C[PostgreSQL Database]
    D[AI Processing Services]
    E[Qdrant Vector Database]
    F[Local File Storage]

    A <-->|REST API| B
    B <--> C
    B <--> D
    B <--> F
    D <--> E
    D <--> F
```

The AI processing services and vector database are planned components.

## Technology Stack

| Component | Technology | Status |
|---|---|---|
| Frontend | Next.js, React, TypeScript | Implemented |
| Styling | Tailwind CSS | Implemented |
| UI Icons | Lucide React | Implemented |
| Server State Management | TanStack Query | Configured |
| Backend | FastAPI, Python | Implemented |
| API Documentation | Swagger / OpenAPI | Operational |
| Database | PostgreSQL, SQLAlchemy | Operational |
| Speech Recognition | Faster-Whisper | Installed |
| Inference Engine | CTranslate2 | GPU detected |
| Audio Processing | FFmpeg | Installed |
| Speaker Diarization | Pyannote | Planned |
| Document Parsing | Docling | Planned |
| Embeddings | BGE-M3 | Planned |
| Vector Database | Qdrant | Planned |
| LLM Orchestration | Structured Outputs, LangGraph | Planned |
| Containerization | Docker Compose | Configured |
| Backend Testing | PyTest | 6 tests passed |
| Backend Code Quality | Ruff | Configured |
| Frontend Code Quality | ESLint, TypeScript | Configured |

## Web Application

PaperTrail provides a centralized workspace for managing organizational knowledge and reviewing AI-generated documentation updates.

### Application Modules

| Module | Purpose | Status |
|---|---|---|
| Overview | Workspace statistics and system health | Under development |
| Documents | Document upload, management and editing | Planned |
| Meetings | Audio uploads and meeting transcripts | Planned |
| Proposed Changes | Review AI-generated document updates | Planned |
| Version History | Inspect and restore document versions | Planned |
| Compliance | Review potential policy violations | Planned |
| Settings | Workspace and application configuration | Planned |

### Design System

- Midnight navy sidebar.
- Teal primary accent.
- Minimal, professional workspace layout.
- Reusable interface components.
- Consistent typography and spacing.

## Project Structure

```text
PaperTrail/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── asr/
│   │   │   ├── diarization/
│   │   │   ├── documents/
│   │   │   ├── embeddings/
│   │   │   ├── retrieval/
│   │   │   ├── decisions/
│   │   │   ├── versioning/
│   │   │   └── compliance/
│   │   └── main.py
│   ├── tests/
│   ├── .env.example
│   ├── pytest.ini
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── documents/
│   │   │   ├── meetings/
│   │   │   ├── changes/
│   │   │   ├── history/
│   │   │   ├── compliance/
│   │   │   ├── settings/
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   └── ui/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── providers/
│   │   └── types/
│   ├── .env.example
│   ├── next.config.ts
│   ├── postcss.config.mjs
│   ├── package.json
│   └── package-lock.json
│
├── storage/
├── datasets/
├── experiments/
├── docker-compose.yml
├── .gitignore
└── README.md
```

Local storage, datasets, model weights, environment secrets and generated dependencies are excluded from version control.

## Getting Started

### Prerequisites

- Python 3.11
- Node.js compatible with Next.js 16
- npm
- Docker and Docker Compose
- FFmpeg
- Git
- NVIDIA GPU and compatible CUDA libraries for GPU inference

### 1. Clone the Repository

```bash
git clone https://github.com/nilabjasanyal/PaperTrail.git
cd PaperTrail
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

Verify the database container:

```bash
docker compose ps
```

The development database is exposed on localhost port `5433`.

### 3. Configure the Backend

Create and activate the Python environment on Windows:

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install -r requirements.txt

Copy-Item .env.example .env
```

Configure the environment variables in the local `.env` file.

Start the FastAPI development server:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 4. Configure the Frontend

Open a separate terminal from the project root:

```powershell
cd frontend

npm ci

Copy-Item .env.example .env.local

npm run dev
```

### 5. Access the Application

| Service | URL |
|---|---|
| PaperTrail Web Application | http://localhost:3000 |
| FastAPI Backend | http://127.0.0.1:8000 |
| Swagger Documentation | http://127.0.0.1:8000/docs |
| OpenAPI Schema | http://127.0.0.1:8000/openapi.json |
| Backend Health | http://127.0.0.1:8000/api/v1/health |
| Database Health | http://127.0.0.1:8000/api/v1/health/database |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Application information |
| GET | `/api/v1/health` | Backend health status |
| GET | `/api/v1/health/database` | PostgreSQL connectivity |
| GET | `/docs` | Interactive API documentation |
| GET | `/openapi.json` | OpenAPI specification |

Additional endpoints will be introduced as application modules are implemented.

## Testing and Code Quality

### Backend

From the `backend` directory:

```powershell
python -m pytest -v
```

The initial backend test suite covers:

- Root endpoint.
- Application health.
- Database connectivity.
- Database connection failure handling.
- OpenAPI schema.
- Invalid endpoint handling.

Run linting and formatting checks:

```powershell
python -m ruff check app tests

python -m ruff format --check app tests
```

### Frontend

From the `frontend` directory:

```powershell
npx tsc --noEmit

npx eslint src
```

## Development Roadmap

### Phase 1 — Development Infrastructure

- [x] Project initialization
- [x] GitHub repository setup
- [x] Python environment setup
- [x] Docker and PostgreSQL configuration
- [x] Database connectivity verification
- [x] CTranslate2 GPU detection
- [x] Backend configuration management
- [x] FastAPI application
- [x] Health endpoints
- [x] Automated backend testing
- [x] Ruff linting and formatting

### Phase 2 — Web Application

- [x] Next.js initialization
- [x] TypeScript and Tailwind CSS configuration
- [x] Application design system
- [x] Persistent desktop sidebar
- [x] Application navigation
- [x] Centralized API client
- [x] TanStack Query configuration
- [x] System health hook
- [ ] Dashboard implementation
- [ ] Live frontend-backend integration testing
- [ ] Responsive mobile navigation

### Phase 3 — Document Management

- [ ] Database models and migrations
- [ ] Document upload and storage
- [ ] Document listing and viewing
- [ ] Document editing
- [ ] Immutable document versions
- [ ] Version comparison
- [ ] Version restoration

### Phase 4 — Speech Intelligence

- [ ] Audio upload interface
- [ ] Audio preprocessing
- [ ] Faster-Whisper integration
- [ ] GPU inference verification
- [ ] Timestamped transcription
- [ ] Speaker diarization
- [ ] Transcript viewer
- [ ] Audio and transcript synchronization

### Phase 5 — Document Intelligence

- [ ] Document parsing
- [ ] Semantic chunking
- [ ] Embedding generation
- [ ] Qdrant integration
- [ ] Retrieval-augmented generation
- [ ] LLM-based decision extraction
- [ ] Semantic change detection

### Phase 6 — Self-Updating Documentation

- [ ] Document update proposal generation
- [ ] Evidence-backed change suggestions
- [ ] Side-by-side document comparison
- [ ] Human approval workflow
- [ ] Automatic version creation
- [ ] Audit trail generation

### Phase 7 — Evaluation and Optimization

- [ ] ASR benchmarking
- [ ] Quantized inference benchmarking
- [ ] Speaker diarization evaluation
- [ ] Retrieval evaluation
- [ ] Decision extraction evaluation
- [ ] Document patch accuracy evaluation
- [ ] End-to-end performance testing

### Phase 8 — Intelligent Compliance Monitoring

- [ ] Policy document ingestion
- [ ] Policy retrieval
- [ ] Semantic compliance checking
- [ ] Potential violation detection
- [ ] Evidence-backed compliance findings
- [ ] Compliance review dashboard

## Evaluation Strategy

| Component | Planned Metrics |
|---|---|
| Speech Recognition | WER, CER |
| Inference Performance | Latency, real-time factor, VRAM usage |
| Noise Robustness | WER across different SNR levels |
| Speaker Diarization | Diarization Error Rate |
| Decision Extraction | Precision, recall, F1-score |
| Document Retrieval | Recall@K, MRR |
| Change Detection | Precision, recall, F1-score |
| Document Updates | Patch correctness, evidence accuracy |
| Compliance Monitoring | Precision, recall, F1-score |
| End-to-End Pipeline | Processing time, reliability |

## Design Principles

- **Evidence-backed AI:** Every proposed change should be traceable to its source.
- **Human-in-the-loop:** AI-generated updates require human review before acceptance.
- **Immutable history:** Previous document versions remain preserved.
- **Traceability:** Decisions, document updates and compliance findings maintain an audit trail.
- **Privacy:** Meeting recordings and organizational documents require appropriate access controls and consent.
- **Modularity:** Individual AI components can be evaluated, replaced and optimized independently.
- **Reproducibility:** Development environments and evaluation procedures should be reproducible.

## Project Status

PaperTrail is currently under active development.

The development infrastructure, PostgreSQL database, FastAPI backend, automated backend tests and Next.js application shell have been implemented.

Current development is focused on the dashboard, frontend-backend integration and preparation for document management and version control.

The speech recognition, retrieval, LLM and compliance pipelines are upcoming milestones.

## Author

**Nilabja Sanyal**

M.Sc. Information Engineering  
Technical University of Munich

[GitHub](https://github.com/nilabjasanyal)

---

**PaperTrail — Every decision leaves a trail.**

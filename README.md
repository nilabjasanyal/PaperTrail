\# PaperTrail



\### Every decision leaves a trail.



An AI-powered documentation intelligence system that transforms meeting conversations into traceable, version-controlled documentation updates and actionable compliance insights.



!\[Status](https://img.shields.io/badge/Status-In\_Development-orange)

!\[Version](https://img.shields.io/badge/Version-0.1.0-blue)

!\[Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python\&logoColor=white)

!\[FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi\&logoColor=white)

!\[PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql\&logoColor=white)

!\[Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker\&logoColor=white)

!\[CUDA](https://img.shields.io/badge/CUDA-Enabled-76B900?logo=nvidia\&logoColor=white)



\## Overview



Organizations make important decisions during meetings, but their documentation often fails to keep up. Technical specifications become outdated, decisions are lost in recordings, and policy violations can go unnoticed.



PaperTrail aims to bridge the gap between spoken decisions and organizational knowledge by combining automatic speech recognition (ASR), large language models (LLMs), retrieval-augmented generation (RAG), and intelligent document management.



\## Core Features



\### Self-Updating Documentation



\- Automatic transcription of meeting recordings.

\- Speaker diarization and timestamped evidence.

\- Extraction of decisions, requirements, and action items.

\- Semantic retrieval of relevant document sections.

\- Detection of outdated or contradictory information.

\- Context-aware document update proposals.

\- Human-in-the-loop review and approval.

\- Immutable document version history and rollback.



\### Intelligent Compliance Monitoring



\- Retrieval of relevant organizational policies.

\- Detection of potential policy violations.

\- Evidence-backed compliance findings.

\- Traceable audit logs.

\- Human review of compliance alerts.



These features are planned and are being implemented incrementally.



\## Proposed System Architecture



```mermaid

flowchart TD

&#x20;   A\[Meeting Audio] --> B\[Audio Preprocessing]

&#x20;   B --> C\[ASR - Faster Whisper]

&#x20;   C --> D\[Speaker Diarization]

&#x20;   D --> E\[LLM Decision Extraction]



&#x20;   F\[Existing Documents] --> G\[Document Parsing]

&#x20;   G --> H\[Chunking and Embeddings]

&#x20;   H --> I\[Vector Database]



&#x20;   E --> J\[Semantic Retrieval]

&#x20;   I --> J

&#x20;   J --> K\[Change and Conflict Detection]



&#x20;   K --> L\[Document Update Proposal]

&#x20;   K --> M\[Compliance Monitoring]



&#x20;   L --> N\[Human Review and Approval]

&#x20;   N --> O\[Version-Controlled Documents]



&#x20;   M --> P\[Compliance Findings]

&#x20;   O --> Q\[Audit Trail]

&#x20;   P --> Q

```



\## Technology Stack



| Component | Technology | Status |

|---|---|---|

| Frontend | Next.js, TypeScript | Planned |

| Backend | FastAPI, Python | Environment ready |

| Database | PostgreSQL, SQLAlchemy | Configured |

| Speech Recognition | Faster-Whisper | Installed |

| Inference Engine | CTranslate2 | GPU detected |

| Audio Processing | FFmpeg | Installed |

| Speaker Diarization | Pyannote | Planned |

| Document Parsing | Docling | Planned |

| Embeddings | BGE-M3 | Planned |

| Vector Database | Qdrant | Planned |

| LLM Orchestration | Structured outputs, LangGraph | Planned |

| Containerization | Docker Compose | Configured |

| Testing | PyTest | Planned |



\## Project Structure



```text

PaperTrail/

├── backend/

│   ├── app/

│   │   ├── api/

│   │   ├── core/

│   │   ├── database/

│   │   ├── models/

│   │   ├── schemas/

│   │   └── services/

│   │       ├── asr/

│   │       ├── diarization/

│   │       ├── documents/

│   │       ├── embeddings/

│   │       ├── retrieval/

│   │       ├── decisions/

│   │       ├── versioning/

│   │       └── compliance/

│   ├── tests/

│   └── requirements.txt

├── frontend/

├── storage/

├── datasets/

├── experiments/

├── docker-compose.yml

├── .gitignore

└── README.md

```



Local storage and datasets are excluded from version control.



\## Getting Started



\### Prerequisites



\- Python 3.11

\- Docker and Docker Compose

\- FFmpeg

\- NVIDIA GPU and compatible CUDA libraries (for GPU inference)

\- Node.js (for the planned frontend)



\### Installation



Clone the repository:



```bash

git clone https://github.com/YOUR\_USERNAME/papertrail-ai.git

cd papertrail-ai

```



Start PostgreSQL:



```bash

docker compose up -d

```



Create and activate the Python environment on Windows:



```powershell

cd backend

python -m venv .venv

.\\.venv\\Scripts\\Activate.ps1

python -m pip install -r requirements.txt

Copy-Item .env.example .env

```



Configure the environment variables in the local .env file.



The development database is exposed on localhost port 5433.



\## Development Roadmap



\- \[x] Project initialization

\- \[x] Python environment setup

\- \[x] Docker and PostgreSQL configuration

\- \[x] Database connectivity verification

\- \[x] CTranslate2 GPU detection

\- \[x] Backend configuration management

\- \[ ] FastAPI application and health endpoints

\- \[ ] Next.js web interface

\- \[ ] Document management and version control

\- \[ ] ASR pipeline and GPU inference verification

\- \[ ] Speaker diarization

\- \[ ] Document parsing and semantic retrieval

\- \[ ] LLM-based decision extraction

\- \[ ] Automated document update proposals

\- \[ ] Human approval workflow

\- \[ ] Performance evaluation and benchmarking

\- \[ ] Intelligent compliance monitoring



\## Evaluation Strategy



| Component | Planned Metrics |

|---|---|

| Speech recognition | WER, CER |

| Inference performance | Latency, real-time factor, VRAM usage |

| Speaker diarization | Diarization error rate |

| Decision extraction | Precision, recall, F1-score |

| Document retrieval | Recall@K, MRR |

| Change detection | Precision, recall, F1-score |

| Document updates | Patch correctness, evidence accuracy |

| End-to-end pipeline | Processing time, reliability |



\## Design Principles



\- Evidence-backed AI outputs

\- Human-in-the-loop decision making

\- Immutable document version history

\- Traceability and reproducibility

\- Privacy-conscious handling of meeting recordings

\- Modular and extensible architecture



\## Project Status



PaperTrail is currently under active development. The foundational environment and database infrastructure have been configured. The application and AI pipelines are being implemented incrementally.



\## Author



\*\*Nilabja Sanyal\*\*



M.Sc. Information Engineering  

Technical University of Munich



\---



\*Every decision leaves a trail.\*


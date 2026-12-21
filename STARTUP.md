# PaperTrail — Local Startup Guide

> Every decision leaves a trail.

This guide assumes the initial installation and environment configuration are complete. Commands are for Windows PowerShell. Use three separate VS Code terminals.

## 1. Start Docker and PostgreSQL

**Terminal 1 — Infrastructure**

Open Docker Desktop and wait for its engine to start.

```powershell
cd "C:\Users\Nilabja Sanyal\Desktop\PaperTrail"
git pull --ff-only origin main
docker compose up -d
docker compose ps
```

Pull only with a clean working tree; if Git reports divergence, inspect it before proceeding. PostgreSQL should be running on `127.0.0.1:5433` (container port 5432).

## 2. Start the backend

**Terminal 2 — FastAPI**

```powershell
cd "C:\Users\Nilabja Sanyal\Desktop\PaperTrail\backend"
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Keep this terminal running. The backend reads `backend/.env`.

## 3. Start the frontend

**Terminal 3 — Next.js**

```powershell
cd "C:\Users\Nilabja Sanyal\Desktop\PaperTrail\frontend"
npm run dev
```

Keep this terminal running. The frontend reads `frontend/.env.local`.

## 4. Open PaperTrail

| Service | Address |
|---|---|
| Web application | http://localhost:3000 |
| Backend API | http://127.0.0.1:8000 |
| Swagger API documentation | http://127.0.0.1:8000/docs |
| Backend health | http://127.0.0.1:8000/api/v1/health |
| Database health | http://127.0.0.1:8000/api/v1/health/database |
| PostgreSQL | 127.0.0.1:5433 |

The dashboard should report both Backend API and PostgreSQL as **Operational**.

## 5. Shut down safely

1. Press `Ctrl+C` in the frontend terminal.
2. Press `Ctrl+C` in the backend terminal.
3. In the infrastructure terminal, run:

```powershell
cd "C:\Users\Nilabja Sanyal\Desktop\PaperTrail"
docker compose stop
```

The PostgreSQL volume and its data are preserved. Never run `docker compose down -v` unless you deliberately intend to delete the database volume.

## Troubleshooting

| Problem | Action |
|---|---|
| Docker engine unavailable | Start Docker Desktop and retry. |
| Database unavailable | Run `docker compose ps` and `docker compose logs --tail 50 postgres` from the root. |
| Python activation blocked | Run the process-scoped execution policy command in Step 2. |
| Backend unavailable | Check the FastAPI terminal and verify port 8000. |
| Frontend unavailable | Check the Next.js terminal and verify port 3000. |
| Stale Next.js build or styling | Stop Next.js, run `Remove-Item -Recurse -Force .next` from `frontend` if the folder exists, then run `npm run dev`. |

## Optional: dependency refresh

Only needed after dependency changes or a fresh installation. From `backend`, with the virtual environment active:

```powershell
python -m pip install -r requirements.txt
```

From `frontend`, with the dev server stopped:

```powershell
npm ci
```

If local environment files are missing, copy `.env.example` to `.env` in `backend`, and `.env.example` to `.env.local` in `frontend`. Review the settings before starting. Never commit actual environment secrets.

## Optional: development checks

From `backend`, with PostgreSQL running and the virtual environment active:

```powershell
python -m pytest -v
python -m ruff check app tests
python -m ruff format --check app tests
```

From `frontend`:

```powershell
npx tsc --noEmit
npx eslint src
```

## Future services

Update this guide when adding Qdrant, ASR workers, LLM services or other runtime dependencies. They are not required for the current application foundation.

# Avalanche Risk Intelligence

A research dashboard for exploring mountain locations, weather inputs, terrain and avalanche-risk model outputs. It includes a React/Vite frontend, a FastAPI backend, and a sample CSV with 65 mountain locations.

The sample CSV contains prediction inputs, not verified current observations. Model outputs are research estimates, not operational avalanche warnings. Coverage and performance are limited; consult the relevant local avalanche authority for decisions in the field.

## Requirements

- Node.js 20.19+ or 22.12+ and npm
- Python 3.10+ and pip

## Run locally

In one terminal, start the backend:

```powershell
cd avalanche-prediction
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn api.main:app --host 127.0.0.1 --port 8001
```

The API documentation is at http://127.0.0.1:8001/docs. On macOS or Linux, activate the environment with `source .venv/bin/activate` instead.

In a second terminal, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open the address printed by Vite, normally http://localhost:5173. The frontend defaults to `http://127.0.0.1:8001` for the API. If the backend uses another port or host, set `VITE_API_URL` before starting Vite, for example:

```powershell
$env:VITE_API_URL = 'http://127.0.0.1:8003'
npm run dev
```

The dashboard opens directly. Use **Sign in / Sign up** in the header to open the account form. The video plays in the dashboard background.

## Data and predictions

Use **Your data** to load or paste a CSV, inspect results, and select a location. The included `global_avalanche_mountains_master.csv` is a sample dataset: its weather and terrain values should not be assumed to describe current conditions. The repository contains Colorado and Himalayan model artifacts; inclusion of a location in the CSV does not establish that a model is suitable or validated for that region. Missing inputs and service failures can affect results.

The current account and telemetry stores use local SQLite files. Accounts created locally do not automatically transfer to a hosted deployment. Weather-provider features require their own backend configuration and may be unavailable when credentials or the service are unavailable.

## Tests

```powershell
cd frontend
npm test
```

Backend tests can be run from `avalanche-prediction` with `python -m pytest` after installing the requirements.

## Hosting

A Vercel frontend build alone does not host the Python API. For a public deployment, host the backend separately, configure the frontend's `VITE_API_URL`, configure allowed origins and secure sessions, and provide persistent storage. The Supabase migration and hosted backend are not complete; the existing Vercel preview should not be considered a complete production deployment.

## Project layout

- `frontend/` — React dashboard and CSV tools
- `avalanche-prediction/api/` — FastAPI routes and schemas
- `avalanche-prediction/ml/` and `models/` — inference code and model artifacts
- `avalanche-prediction/data/` — local datasets and application data
- `global_avalanche_mountains_master.csv` — sample mountain dataset

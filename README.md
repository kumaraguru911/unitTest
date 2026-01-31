# PyPoint — Unit Testing Dashboard

A modern unit testing dashboard that runs your Python tests and streams results in real time. Connect a **FastAPI backend** (test runner) with a **React + Vite frontend** via WebSocket.

## Architecture

```
┌─────────────────────┐     WebSocket      ┌──────────────────────┐
│  pypoint-test-hub   │ ◄────────────────► │  backend (FastAPI)   │
│  React + Vite:8080  │   /ws/run-tests    │  uvicorn:8000        │
└─────────────────────┘                    └──────────────────────┘
         │                                           │
         │  Enter test dir or file path              │  Runs test_*.py files
         │  Shows error if path invalid              │  Imports app under test
         ▼                                           ▼
```

## Quick Start

### 1. Backend (Python)

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### 2. Frontend (React)

```bash
cd pypoint-test-hub
npm install
npm run dev
```

### 3. Run tests

1. Open http://localhost:8080
2. Enter test directory or file (e.g. `mock_repo/tests`)
3. Click **Run Suite**

- **Path doesn't exist** → Clear error message
- **Path exists, has tests** → Live test results stream in

## Demo: mock_repo

`backend/mock_repo` has an **app under test** and **unit tests**:

```
mock_repo/
├── app/                 # Application under test
│   ├── calculator.py
│   └── greeter.py
└── tests/               # Unit tests
    ├── test_calculator.py
    └── test_greeter.py
```

Use path `mock_repo/tests` when running the backend from the `backend` directory.

## Tech Stack

- **Backend**: FastAPI, WebSocket, dynamic Python test discovery
- **Frontend**: React 18, TypeScript, Vite, Tailwind, shadcn/ui, Framer Motion, Recharts

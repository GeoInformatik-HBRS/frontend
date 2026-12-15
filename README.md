# GeoInformatik Frontend

Minimal React + Vite application (JavaScript) for the GeoInformatik project.
The backend lives in its own repository, `GeoInformatik-HBRS/backend`.

## Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (includes `npm`)
- `make` (optional; the npm commands below do the same)

Check your versions:

```bash
node -v
npm -v
```

## Setup and run

```bash
git clone git@github.com:GeoInformatik-HBRS/frontend.git
cd frontend
make local-setup   # same as: npm install
make local-run     # same as: npm run dev
```

Then open **http://localhost:5173** in your browser. Stop the server with `Ctrl+C`.

| Make target        | npm command     | What it does                                  |
|--------------------|-----------------|-----------------------------------------------|
| `make local-setup` | `npm install`   | Installs dependencies from `package-lock.json` |
| `make local-run`   | `npm run dev`   | Starts the dev server on port 5173            |
| –                  | `npm run build` | Builds the production version into `dist/`    |
| –                  | `npm run preview` | Serves the built `dist/` on port 5173       |

The dev server always uses port **5173** (`strictPort`). If that port is busy,
Vite stops with an error instead of switching to another port. Stop the other
process, or start on another allowed port (5170–5180), for example
`npm run dev -- --port 5174`.

## Backend connection

The form sends reports to the backend (`GeoInformatik-HBRS/backend`) with
`POST /reports`; the "Backend prüfen" button calls `GET /health`. Both use
`http://127.0.0.1:8000` by default. To use another backend address, set
`VITE_API_BASE_URL` when starting or building, for example:

```bash
VITE_API_BASE_URL=http://127.0.0.1:8001 npm run dev
```

The backend accepts browser requests only from the origins in its
`CORS_ORIGINS` setting (default `http://localhost:5173` and
`http://127.0.0.1:5173`). If you start the frontend on another port, add that
origin there, for example `CORS_ORIGINS=http://localhost:5174 make local-run`
in the backend repository.

## Submitting a report

- Category, description and a location in Sankt Augustin (map click or
  "Meinen Standort verwenden") are required. Photos are kept only in the
  browser and are not sent.
- While the report is being sent, the form is locked and cannot be sent twice.
- After a successful send (HTTP 204) a confirmation appears; "Neue Meldung
  erstellen" starts an empty form.
- If sending fails, all input stays and the report can be sent again with
  "Erneut senden". The message names the problem: invalid input (422),
  unsupported category or location outside Sankt Augustin (400), forwarding
  failure (503), server error, or no answer from the server. Without an answer
  the delivery cannot be confirmed either way.
- "Formular zurücksetzen" clears all input, the marker, the map view and the
  selected photos.
- The browser console logs only HTTP status and network errors, never report
  content or coordinates.

## Repository structure

```text
.
├── index.html          # HTML entry page; loads src/main.jsx
├── src/
│   ├── main.jsx        # Mounts the React app into #root
│   ├── App.jsx         # Starter page component
│   └── index.css       # Minimal global styles
├── vite.config.js      # Vite config (React plugin, port 5173)
├── package.json        # Scripts and dependencies
├── package-lock.json   # Exact dependency versions (commit it)
└── Makefile            # local-setup and local-run shortcuts
```

`node_modules/` and `dist/` are generated locally and are not committed.

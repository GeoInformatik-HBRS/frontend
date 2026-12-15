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

The browser always calls the backend on its own origin under `/api`
(`src/config/settings.js`): the form sends `POST /api/reports`, the "Backend
prüfen" button calls `GET /api/health`. A proxy forwards them to the backend
(`GeoInformatik-HBRS/backend`) as `POST /reports` and `GET /health`:

- **Development** (`npm run dev`, `npm run preview`): the Vite server proxies to
  `BACKEND_URL`, default `http://127.0.0.1:8000`. Set it in `.env` (copy
  `.env.example`) or in the environment; the environment wins:

  ```bash
  BACKEND_URL=http://127.0.0.1:8001 npm run dev
  ```

- **Container**: Nginx proxies to the `BACKEND_URL` given when the container
  starts (see below). The address is not built into the JavaScript, so the
  same image works with any backend.

`BACKEND_URL` must have the form `http(s)://host[:port]`, without path or
trailing slash; otherwise Vite and the container stop with an error. Because
the browser only talks to the frontend origin, the backend needs no CORS entry
for it. The former build-time variable `VITE_API_BASE_URL` is no longer used.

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

## Container image and deployment

The backend has its own image, Makefile and manifests in
`GeoInformatik-HBRS/backend`; each service is built and deployed from its own
repository.

| | |
|---|---|
| Image | `registry.monstrino.com/geoinformatik/frontend:<tag>` |
| Tag | first 10 characters of this repository's commit (`git rev-parse --short=10 HEAD`) |
| Platform | `linux/amd64` |
| Test namespace | `h-brs-geoinf-test` (`k8s/test/frontend/`) |
| Production namespace | `h-brs-geoinf-prod` (`k8s/prod/frontend/`) |

The image builds the app with Node (`npm ci`, `npm run build`) and serves it
with Nginx on port 80 (`nginx/default.conf.template`): `/api/reports` and
`/api/health` go to `BACKEND_URL`, every other path is the app (unknown paths
fall back to `index.html`). `BACKEND_URL` is required at container start and
its host must resolve then, for example:

```bash
docker run --rm -p 127.0.0.1:8080:80 -e BACKEND_URL=http://backend:8000 registry.monstrino.com/geoinformatik/frontend:<tag>
```

Commit first: the tag names the commit, not uncommitted changes.

```bash
make build                 # docker build . -> image:<tag>
make push-service          # build, log in (see below), docker push image:<tag>
make deploy-frontend-test  # push, then apply Deployment and Service in h-brs-geoinf-test
make deploy-frontend-prod  # the same for h-brs-geoinf-prod
```

The deploy targets use your **current kubectl context**; they never switch
context. Check it first with `kubectl config current-context`. The namespaces,
the backend and Mailpit are deployed from the backend repository first. The
targets replace the `GIT_SHA1` placeholder in `02-deployment.yaml` with the
current tag before `kubectl apply`, then wait for the rollout. In both
namespaces the frontend uses `BACKEND_URL=http://backend:8000`, the backend
Service of the same namespace.

**Registry credentials** (`REG_USER`, `REG_PASS`) come from the environment
or from the ignored `.env` (see `.env.example`); exported variables win. The
password is passed with `docker login --password-stdin` and never printed.
Without them, `push-service` uses an existing `docker login` for
`registry.monstrino.com`.

The frontend Service is ClusterIP only. Browsers reach it through a separately
managed tunnel, which is not part of this repository. To try it without one:

```bash
kubectl port-forward -n h-brs-geoinf-test svc/frontend 8080:80   # then http://127.0.0.1:8080
```

## Repository structure

```text
.
├── index.html          # HTML entry page; loads src/main.jsx
├── src/
│   ├── main.jsx        # Mounts the React app into #root
│   ├── App.jsx         # Starter page component
│   ├── config/settings.js # API base path (/api)
│   └── index.css       # Minimal global styles
├── nginx/              # Nginx site template and BACKEND_URL check (image)
├── k8s/                # test and prod Deployment and Service
├── vite.config.js      # Vite config (React plugin, port 5173, /api proxy)
├── Dockerfile          # Node build stage + Nginx runtime
├── .env.example        # BACKEND_URL and registry credentials; copy to .env
├── package.json        # Scripts and dependencies
├── package-lock.json   # Exact dependency versions (commit it)
└── Makefile            # local, build, push and deploy targets
```

`node_modules/` and `dist/` are generated locally and are not committed.

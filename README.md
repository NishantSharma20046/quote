# Request a Quote

A single-page app where a visitor submits a service request (title, category, budget in AED, city) and browses all requests with their vendor quote counts, filtered by category. It has no authentication or user accounts.

## Live demo

- App: https://request-a-quote-web.vercel.app
- API: https://request-a-quote-api-steel.vercel.app/api/requests

## Tech stack

| Part | Technologies |
| --- | --- |
| `backend` | Node.js, TypeScript, Express 5, Zod 4, Prisma 7 (`@prisma/adapter-pg`), PostgreSQL |
| `frontend` | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| 3D scene | Three.js, React Three Fiber, drei |
| Tests | Vitest, Supertest |

## Prerequisites

- Node.js 22.12+ (22.x) or 24+, with npm
- A running PostgreSQL server

## Setup

Run each block from the project root.

### 1. Create the databases

The tests delete all rows, so the test database must be separate from the development database.

```sh
psql -U postgres -h localhost -c "CREATE DATABASE request_a_quote;"
psql -U postgres -h localhost -c "CREATE DATABASE request_a_quote_test;"
```

If `psql` is not on your `PATH` (common on Windows), run the two SQL statements in pgAdmin.

### 2. Create the environment files

Windows (PowerShell):

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

macOS/Linux:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` so that both connection strings match your PostgreSQL user, password, and port.

| Variable | File | Default in the example |
| --- | --- | --- |
| `DATABASE_URL` | `backend/.env` | database `request_a_quote` |
| `TEST_DATABASE_URL` | `backend/.env` | database `request_a_quote_test` |
| `FRONTEND_URL` | `backend/.env` | `http://localhost:3000` (allowed CORS origin) |
| `PORT` | `backend/.env` | `4000` |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | `http://localhost:4000` |

### 3. Set up and run the backend

```sh
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

The API listens on `http://localhost:4000`.

In Prisma 7, `migrate dev` does not run `generate` or the seed, so run all three commands. The seed adds four sample requests with quotes and skips any title that already exists. It gives them explicit `createdAt` times so that the list shows AC maintenance, catering, website, then relocation. Rows created by an earlier version of the seed keep their old order until you reset the development database (`npx prisma migrate reset`, which deletes all its data, then `npx prisma db seed`).

### 4. Run the frontend

In a second terminal, from the project root:

```sh
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Tests

After backend setup:

```sh
cd backend
npm test
```

The tests use `TEST_DATABASE_URL` and apply migrations to it automatically. They refuse to run if it is unset or names the same database as `DATABASE_URL`. A different `?schema=` value does not count as a different database.

## Other checks

Backend:

```sh
cd backend
npm run typecheck
npm run build
```

Frontend:

```sh
cd frontend
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```

On a fresh clone, run `npx next typegen` (or `npm run build`) before `tsc`, because Next.js has to generate its type files first.

**Windows:** if Vitest fails unexpectedly, check the drive letter in your terminal's current path. A lowercase letter (`c:\...`) can break it. Change to the folder again with an uppercase letter (`C:\...`).

## API

### `GET /api/requests`

Returns `200` with an array of requests, newest first.

The optional `category` query parameter accepts `Home Services`, `Events`, `IT & Tech`, `Logistics`, or `All` (same as omitting it). Any other value returns `[]`. URL-encode the value, for example `?category=IT%20%26%20Tech`.

```json
[
  {
    "id": 2,
    "title": "Corporate Event Catering",
    "category": "Events",
    "budget": 15000,
    "city": "Abu Dhabi",
    "quoteCount": 8,
    "createdAt": "2026-01-15T09:30:00.000Z"
  }
]
```

### `POST /api/requests`

Send `Content-Type: application/json`:

```json
{
  "title": "Office AC Maintenance",
  "category": "Home Services",
  "budget": 1500,
  "city": "Dubai"
}
```

| Field | Rule |
| --- | --- |
| `title` | String, 3 to 120 characters after trimming |
| `category` | `Home Services`, `Events`, `IT & Tech`, or `Logistics` |
| `budget` | Whole JSON number from 1 to 10000000 (`"1500"` is rejected) |
| `city` | String, 2 to 60 characters after trimming (the web form offers UAE cities) |

Returns `201` with the created request:

```json
{
  "id": 5,
  "title": "Office AC Maintenance",
  "category": "Home Services",
  "budget": 1500,
  "city": "Dubai",
  "quoteCount": 0,
  "createdAt": "2026-01-15T10:00:00.000Z"
}
```

An invalid or missing field returns `400`, and nothing is saved. `details` lists only the failing fields:

```json
{
  "error": "Validation failed",
  "details": {
    "title": "Title must be 3 to 120 characters.",
    "budget": "Budget must be a whole number from 1 to 10,000,000."
  }
}
```

### Other errors

Each has the shape `{ "error": "..." }`.

| Status | `error` | Cause |
| --- | --- | --- |
| `400` | `Invalid JSON` | The body is not valid JSON |
| `413` | `Request body too large` | The body exceeds the size limit |
| `4xx` | `Bad request` | Another client error, such as an unsupported charset |
| `500` | `Internal server error` | Unexpected server error (logged by the API) |

## 3D models

The five models are in `frontend/public/models/`:

- `handyman-mascot.glb`
- `aed-coin.glb` (used for both coins)
- `quote-bubble-blue.glb`
- `quote-bubble-coral.glb`
- `clipboard.glb`

They are Draco-compressed, Y-up, face +Z, and use solid PBR colours without textures. The Draco decoder is served from `frontend/public/draco/` (copied from `three/examples/jsm/libs/draco/gltf/`), so the scene makes no CDN requests. Copy it again after upgrading `three`.

To regenerate the models, run this from the project root with Blender 5.2 (the coin lettering uses the Windows Arial Bold font):

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --factory-startup --python assets/blender/build_assets.py
```

`assets/blender/inspect_assets.py` prints triangle counts and bounds and renders previews into a folder of your choice:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --factory-startup --python assets/blender/inspect_assets.py -- "$env:TEMP\model-previews"
```

The scene appears only in windows at least 1024px wide with WebGL 2; narrower windows do not download it. A missing model hides only that prop, and the rest of the app keeps working.

## Layout

From 1024px up the card takes 70% of the window width (less on very short windows), with the 3D props beside it. Larger screens also enlarge text and controls (up to 1.8x, see `--ui-scale` in `frontend/src/app/globals.css`). Below 1024px the columns stack. Controls are at least 44px tall at every width.

The page uses the Inter font through `next/font`, which downloads it from Google Fonts during `npm run dev` or `npm run build` and serves it from the app.

## AI Tools Used

- **Kiro (AI assistant):** make design ,  and this README from the author's written brief.
- **UI design direction:** the colors and layout were specified in the author's brief and a reference mockup.
- **3D assets:** Kiro wrote the Blender Python scripts in `assets/blender/` and ran them headlessly in Blender 5.2 to generate the `.glb` files. Blender MCP was **not** used, although the brief calls for it.

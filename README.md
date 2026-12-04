# CivicProof AI

CivicProof AI is a civic reporting and accountability prototype set in Moodabidri, Karnataka. The Next.js application uses a separate Express API and MongoDB backend for complaint data. The interface remains a demonstration; role switching is not authentication.

## Run locally

Install dependencies. Copy the example environment file only if no `.env` exists, then configure MongoDB:

```bash
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Start MongoDB, then run the frontend and backend in separate terminals:

```bash
npm run dev
npm run api:dev
```

The API listens on port `4000` by default. `npm run api:start` runs it without file watching. Configure `MONGODB_URI`, `PORT`, `CLIENT_ORIGIN`, `UPLOAD_DIR`, and `MAX_FILE_SIZE` in `.env`. `NEXT_PUBLIC_API_BASE_URL` points the browser to the API. Never put MongoDB credentials in a `NEXT_PUBLIC_*` variable.

## Backend API

All API responses use `{ "data": ... }`; errors use `{ "error": { "code", "message", "details?" }, "requestId" }`. Complaint and analysis response fields mirror `src/types/` and `src/services/contracts.ts`. The frontend's demo service contract is not wired to HTTP.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and MongoDB connection status; returns `503` while disconnected |
| GET, POST | `/api/complaints` | List/filter complaints or create a complaint and rule-based analysis |
| GET, PATCH | `/api/complaints/:id` | Read a complaint or update officer status/assignment |
| GET | `/api/complaints/reference/:referenceId` | Find a complaint by its reference |
| POST | `/api/complaints/:id/analyze` | Return the stored text-only rule-based demo analysis |
| PATCH | `/api/complaints/:id/review` | Record officer category/priority review |
| PATCH | `/api/complaints/:id/status` | Apply an allowed status transition |
| POST | `/api/complaints/:id/remarks` | Add an officer timeline remark |
| GET | `/api/complaints/:id/timeline` | Read complaint timeline |
| GET | `/api/complaints/:id/analysis` | Read the complaint's advisory analysis |
| PATCH | `/api/analyses/:analysisId/review` | Record an officer review and optional category override |
| GET, POST | `/api/complaints/:id/resolution` | Get or submit resolution evidence |
| POST | `/api/complaints/:id/verify` | Citizen confirms the latest resolution |
| POST | `/api/complaints/:id/dispute` | Citizen disputes the latest resolution |
| GET | `/api/notifications` | List persisted notifications |
| GET | `/api/analytics/summary`, `/categories`, `/trends`, `/wards`, `/map` | Filterable database-derived aggregates |
| POST | `/api/uploads` | Multipart image upload (`file`, JPEG/PNG/WebP; 5 MiB default) |

Complaint list filters include `status`, `categoryId`, `severity`, `wardNumber`, `search`, `limit` (maximum 200), and `skip`. Upload URLs are served under `/uploads/`. Resolution submissions are made through JSON using the uploaded photo URL. Use an authenticated API client before exposing this prototype beyond a trusted local environment.

## Backend structure

- `backend/src/models/` defines persisted complaint, analysis, resolution, and notification records.
- `backend/src/routes/`, `controllers/`, and `validators/` implement the REST API and input checks.
- `backend/src/services/` contains persistence workflows, contract response mapping, deterministic rule-based analysis, resolution evidence checks, and analytics.
- `backend/src/middleware/` provides uploads and a consistent error envelope.
- `backend/test/` holds Node's built-in test-runner unit and HTTP tests.

Analysis is deterministic and advisory: it never calls an AI provider or inspects image contents. Suggestions require municipal officer review. Resolution checks flag missing/uncertain evidence and do not establish that work was performed. Ward/locality data are historical references; current boundaries and municipal jurisdiction are not verified.

## Frontend integration

The UI uses `src/services/apiClient.ts` and `src/services/demoStore.tsx` to load and update backend records. Uploaded images use the local API upload route. The top banner's refresh action reloads backend data and does not delete database records.

1. Visit **My Complaints** to submit a synthetic report to MongoDB.
2. Visit **Officer Workbench** to review and update backend complaints.
3. Submit resolution evidence and use the complaint tracking page to confirm or dispute it.
4. Visit **CivicPulse** for backend-derived complaint data.

Role switching only previews the user interface. It is not authentication or authorization.

## Validation

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

API tests do not require MongoDB and do not verify database persistence. A successful `/api/health` response with `database: "connected"` indicates a live Mongoose connection, but does not replace deployment or persistence testing.

To run the MongoDB lifecycle test against a disposable local MongoDB server, set `MONGODB_TEST_URI` to its server URI and run `npm test`. The test creates a uniquely named `civicproof_backend_test_*` database and drops it when complete; do not point this test at a production cluster.

Uploads are stored on local disk for this demonstration. Production deployment should use object storage and authenticated/authorized API access.

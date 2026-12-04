# CivicProof AI

CivicProof AI is a civic reporting and accountability prototype set in Moodabidri, Karnataka. The Next.js application uses a separate Express API and MongoDB backend for complaint data. Local development keeps role previews for the demonstration; production mode uses self-hosted citizen and officer accounts.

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

The API listens on port `4000` by default. `npm run api:start` runs it without file watching. Configure `MONGODB_URI`, `PORT`, `CLIENT_ORIGIN`, `UPLOAD_DIR`, and `MAX_FILE_SIZE` in `.env`. Keep `NEXT_PUBLIC_API_BASE_URL=/api` and set `CIVICPROOF_API_ORIGIN` to the backend origin so the Next.js server proxies API and image requests on the frontend origin. Never put MongoDB credentials in a `NEXT_PUBLIC_*` variable.

Outside production mode, authentication and role checks are intentionally bypassed for the local synthetic-data demonstration. In production mode, citizens can register through `/auth/register`; registrations always create Citizen accounts. Create an Officer account from the backend environment with `OFFICER_EMAIL` and `OFFICER_PASSWORD`, then run `npm run api:create-officer`. The script reports success or failure but never prints the supplied password.

Passwords are hashed with Node.js `scrypt`; sessions use random opaque tokens in HttpOnly, SameSite=Strict cookies, while only token hashes are persisted in MongoDB. Sessions expire after eight hours. Citizen complaint reads are restricted to complaints owned by their account; officer workflow operations and analytics require an Officer account. Upload ownership is enforced, and resolution photographs are shared with the owning citizen. Set `CLIENT_ORIGIN` to the exact frontend origin in production; wildcard CORS is rejected there.

## Backend API

All API responses use `{ "data": ... }`; errors use `{ "error": { "code", "message", "details?" }, "requestId" }`. Complaint and analysis response fields mirror `src/types/` and `src/services/contracts.ts`. The frontend client reads and updates backend analysis records.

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
| PATCH | `/api/analyses/:analysisId/review` | Record officer review and optional category/severity overrides |
| GET, POST | `/api/complaints/:id/resolution` | Get or submit resolution evidence |
| POST | `/api/complaints/:id/verify` | Citizen confirms the latest resolution |
| POST | `/api/complaints/:id/dispute` | Citizen disputes the latest resolution |
| GET | `/api/notifications` | List persisted notifications |
| GET | `/api/analytics/summary`, `/categories`, `/trends`, `/wards`, `/map` | Filterable database-derived aggregates |
| POST | `/api/uploads` | Multipart image upload (`file`, JPEG/PNG/WebP; 5 MiB default) |

Complaint list filters include `status`, `categoryId`, `severity`, `wardNumber`, `search`, `limit` (maximum 200), and `skip`. Upload URLs are served under `/uploads/`. Resolution submissions are made through JSON using a photo URL returned by this API's upload endpoint. Resolution records preserve every original photo reference, archive earlier resolution submissions, and append timestamped officer/citizen actions; duplicate citizen responses are rejected atomically. Evidence references are checked against files stored by this API. Use an authenticated API client before exposing this prototype beyond a trusted local environment.

## Backend structure

- `backend/src/models/` defines persisted complaint, analysis, resolution, and notification records.
- `backend/src/routes/`, `controllers/`, and `validators/` implement the REST API and input checks.
- `backend/src/services/` contains persistence workflows, contract response mapping, deterministic rule-based analysis, resolution evidence checks, and analytics.
- `backend/src/middleware/` provides uploads and a consistent error envelope.
- `backend/test/` holds Node's built-in test-runner unit and HTTP tests.

Analysis is deterministic and advisory: it never calls an AI provider or inspects image contents. Suggestions require municipal officer review. Resolution checks flag missing/uncertain evidence and do not establish that work was performed. Ward/locality data are historical references; current boundaries and municipal jurisdiction are not verified.

In authenticated production-mode workflows, complaint timeline and resolution audit events record the account ID and email of the acting user. Local demo events remain explicitly unverified. Evidence files use unique upload names and are referenced in MongoDB, but there is no cryptographic signature, content hash, or tamper-proof storage. The database audit history is an application record, not proof against privileged modification.

This authentication is a foundational self-hosted implementation, not a production security certification. Email addresses are not verified; password reset, MFA, account recovery/disablement, distributed rate limiting, and transactional multi-document workflows are not implemented. Rate limiting is in-memory and per backend process. Review operational controls, backups, TLS termination, secret management, and account lifecycle procedures before handling real civic records.

### Complaint analysis demo

The backend `analysisService` is the single source of analysis. It uses deterministic keyword and text-overlap rules; it is not a trained model, and no LLM provider is configured. Category matching considers the title, description, location text, and supplied photo alternative text. The citizen-selected category is only a tie-breaker. Supported categories include an `Other civic issues` fallback.

`GET /api/complaints/:id/analysis` and `POST /api/complaints/:id/analyze` keep the existing response fields and add `categoryConfidenceScore`, `alternativeCategoryId`, `alternativeCategoryConfidenceScore`, `severityConfidenceScore`, `urgencyIndicators`, `severityDimensions`, `missingInformation`, `clarificationQuestions`, `relatedComplaints`, and `explainability`. Scores are bounded rule indicators—not calibrated probabilities. Severity rules can highlight explicit safety, disruption, environmental, and time-sensitive wording, but cannot verify that a reported condition exists or estimate affected people unless the citizen states a number. The analysis review endpoint accepts separate `officerCategoryOverrideId` and `officerSeverityOverride` values without modifying the original suggestions.

Related-complaint matching compares text, category, and location wording across up to the 100 most recent stored complaints and returns at most three matches above the heuristic threshold. Similarity is not proof of duplication; the system never merges complaints. Image pixels are not analyzed. Officers can save category and severity overrides separately; the original suggestions remain stored unchanged.

### CivicPulse geographic analytics

CivicPulse derives its location summaries from complaint records returned by the backend. It groups records only by an explicitly supplied historical locality reference, planning-area settlement identifier, or reported locality label; these groups do not create official locality assignments. Complaint records without valid supplied latitude/longitude remain in locality totals but are excluded from the map and spatial clustering.

Potential hotspot groups use a simple 250 m proximity rule around an actual supplied complaint coordinate, require at least two records, and are visualized as count halos. The anchor is one of the source records, not a calculated coordinate; the grouping is a demonstration heuristic, not an official hotspot, geofence, or boundary. The map uses no ward polygons and does not infer a TMC or Local Planning Area assignment from coordinates. Stored jurisdiction statuses are shown as cautions; historical TMC references do not establish current ward boundaries, and a wider Local Planning Area settlement is not treated as inside Moodabidri TMC.

## Frontend integration

The UI uses `src/services/apiClient.ts` and `src/services/demoStore.tsx` to load and update backend records. Uploaded images use the local API upload route. The top banner's refresh action reloads backend data and does not delete database records.

1. Visit **My Complaints** to submit a synthetic report to MongoDB.
2. Visit **Officer Workbench** to review and update backend complaints.
3. Submit resolution evidence and use the complaint tracking page to confirm or dispute it.
4. Visit **CivicPulse** for backend-derived complaint data.

In local development, role switching only previews the interface and is not authentication or authorization. In production mode, role previews are hidden; authenticated identity and server-side authorization determine access.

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

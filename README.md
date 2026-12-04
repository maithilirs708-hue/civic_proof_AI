# CivicProof AI

CivicProof AI is a frontend-only civic reporting and accountability prototype set in Moodabidri, Karnataka. The application demonstrates a citizen complaint workflow, an officer workbench, resolution evidence review, and CivicPulse summaries using synthetic records.

## Run locally

```bash
npm ci
npm run dev
```

Open the local URL printed by Next.js. The project also provides:

```bash
npm run typecheck
npm run lint
npm run build
```

## Demo walkthrough

1. Use **Reset demo data** in the demonstration banner to restore the initial synthetic records.
2. Visit **My Complaints** or submit a new report. The generated `DEMO-MDB` reference and report appear in the centralized browser demo store.
3. Open **Officer Workbench**. Search and filter records, review the advisory category suggestion, assign a functional service group, set an officer operational priority, and advance the workflow.
4. For an in-progress complaint, submit a resolution photo, work summary, and optional location details.
5. Open that complaint's tracking page to compare the submitted and resolution evidence. The citizen can confirm the resolution or request reopening with an explanation.
6. Visit **CivicPulse** to view metrics and charts derived from the same current demo records.
7. Reset demo data to restore the repeatable starting state.

Role switching only previews the user interface. It is not authentication or authorization.

## Architecture

- `src/types/` defines complaint, analysis, jurisdiction, and resolution evidence models.
- `src/data/mock/seedComplaints.ts` contains clearly labeled synthetic starting records.
- `src/services/demoStore.tsx` is the centralized client-side store. It persists demo state in browser `localStorage` under `civicproof_synthetic_demo_state_v1`.
- `src/services/demoAnalysisService.ts` provides deterministic rule-based suggestions from complaint text and metadata.
- `src/services/resolutionIntegrityService.ts` checks evidence completeness and raises items for human review; it does not determine whether work is genuine or complete.
- `src/app/officer/page.tsx`, `src/app/complaints/[id]/page.tsx`, and `src/app/pulse/page.tsx` present the officer workflow, citizen tracking, and store-derived analytics.

## Important limitations

- All application records and roles are synthetic. Data saved in `localStorage` is local to this browser profile and is not shared with a municipality or another user.
- There is no production authentication, backend, database, notification service, municipal integration, or live AI model/API in this prototype.
- Complaint analysis is a deterministic demonstration simulation. Suggestions are advisory; confidence scores and image-content analysis are not provided.
- Officer priority is a human-entered demo workflow value. It is separate from citizen-reported severity and any analysis suggestion.
- Resolution checks identify missing or uncertain evidence metadata and request human review. Photos and text do not prove that work was performed.
- Service groups and SLA targets are configurable demonstration values, not verified municipal departments or service guarantees.
- Ward numbers and locality names are historical references. Current ward boundaries and Moodabidri TMC jurisdiction have not been verified. The wider Moodabidri Local Planning Area is not treated as the TMC.
- CivicPulse charts use current synthetic browser records. Map points are supplied complaint coordinates only; the map draws no official boundary, ward polygon, or inferred hotspot.
- OpenStreetMap tiles require an internet connection and are subject to the tile provider's terms and availability.

Use the **Reset demo data** control to clear locally created demo records and restore the synthetic seed data.

# Bucks portfolio context: implementation design

Status: implementation in review on `feat/bucks-context-chat`. The branch adds an invitation-gated, server-assembled JSON context, deterministic portfolio observations, private conversation history, and a responsive chat screen. It does not yet add client document upload, vision extraction, or advisor review workflow. The branch must remain out of production until the Stride Supabase migration and Edge Function are deployed and tested together.

The new portfolio answers currently use deterministic, evidence-limited rules; they are not a general language model. The Stride UI no longer calls the legacy one-shot Gemini path, which remains in the Edge Function for compatibility until old callers are audited. Real client documents must not be submitted to an unpaid Gemini tier. A trusted document extraction path and a privacy-appropriate conversational model are separate release gates.

## Product contract

For each question, Bucks explains a versioned, confirmed view of the client's goals, habits, financial foundation, holdings, calculated observations, and relevant conversation history. Bucks may ask for missing facts or offer a human review. Server-side calculations produce portfolio facts; the model explains them and does not write holdings, execute transactions, or silently change goals.

The existing Stride implementation has separate goals/habits tables, a manual holdings table, and a one-shot guide that reads saved onboarding answers. These must be joined through a context assembler before portfolio chat can be trusted. The existing `/api/guide` route is retired; the live guide uses an authenticated Supabase Edge Function.

## Ingestion and context flow

```mermaid
flowchart LR
  A[Client adds manual rows or files] --> B[Extract candidate rows]
  B --> C[Validate names, identifiers, amounts, dates and duplicates]
  C --> D[Client corrects and confirms]
  D --> E[Versioned portfolio snapshot]
  E --> F[Deterministic observations]
  F --> G[Server assembles question context]
  G --> H[Bucks explains and cites observations]
  H --> I[Client requests advisor review]
```

### Extraction adapter

1. Accept multiple JPG/PNG screenshots and CAS PDF files from an authenticated, invited client. Check file type by bytes, size, page count and duplication hash. Store uploads in a private bucket with owner-only access and a defined retention policy. Never use public object URLs.
2. For a free service, extract PDF text and screenshot text on the client's device. Run OCR only after the user chooses a file; load it lazily on mobile. Preserve the original page and row location for correction. If extraction is weak, offer manual entry. This is a design choice to validate on real devices, not a claim that browser OCR will read every CAS.
3. An optional server-side Gemini Vision adapter can use image input plus a JSON schema when the project has a service tier appropriate for confidential client documents. Do not send real client screenshots, CAS or personal portfolio context to Gemini's unpaid tier. Google's current terms say not to submit sensitive, confidential or personal information to unpaid services. Free Gemini may be used with synthetic sample statements during development.
4. Treat model output as untrusted candidate data. Validate every numeric field, currency, date, instrument identity, unit and total. Preserve unknown as null, never zero. Detect repeated screenshots and duplicate holdings. Show each candidate beside its source crop/page before the client confirms it.
5. Save a new immutable portfolio snapshot only after client confirmation. Keep prior versions and corrections for audit; analysis always names the version and statement date it used.

Candidate extraction shape:

```json
{
  "schema_version": 1,
  "document_id": "document-reference",
  "document_type": "cas_or_screenshot",
  "statement_date": "2026-12-28",
  "rows": [{
    "row_id": "candidate-reference",
    "instrument_type": "mutual_fund_or_stock_or_unknown",
    "name_as_printed": "Example Fund Direct Growth",
    "isin": null,
    "units": 12.5,
    "market_value_inr": 1500.0,
    "source_page": 1,
    "source_region": [0.1, 0.2, 0.8, 0.3],
    "needs_review": ["identifier_missing"]
  }]
}
```

The example is synthetic. A model's self-reported confidence must not be treated as a calibrated accuracy score.

## Bucks context contract

The server authenticates the caller, checks client entitlement, loads the latest confirmed portfolio snapshot and relevant goals/habits, computes observations, then builds a bounded JSON context for the current turn. The browser cannot supply trusted holdings or advisor notes in the chat request. Prior turns are retrieved by thread ID and owner, with a short factual summary plus recent messages. Each answer records the context version used so it remains explainable after a client edits holdings.

```json
{
  "schema_version": 1,
  "context_version": "portfolio-v3:goals-v7",
  "question": "How concentrated am I?",
  "as_of_date": "2026-12-28",
  "profile": {"time_horizon_years": 8, "liquid_buffer_months": null},
  "goals": [{"id": "goal-reference", "label": "Home deposit", "target_date": "2032-01-01", "status": "active"}],
  "habits": [{"id": "habit-reference", "label": "Monthly review", "last_check_in": "2026-12-01"}],
  "portfolio": {"snapshot_id": "confirmed-snapshot-reference", "statement_date": "2026-12-24", "holdings_count": 4},
  "observations": [{"id": "obs-1", "kind": "concentration", "value_pct": 38.2, "method": "largest_holding_value / total_known_value", "source_row_ids": ["holding-1", "holding-2"], "limitations": []}],
  "conversation": {"summary": "Client asked about overlap; no action was agreed.", "recent_turns": []},
  "missing_information": ["Current value of one holding is unknown"]
}
```

The example is synthetic. Real context should include only the fields needed for the question, with identifiers substituted for personal details. Instrument rows are fetched only when relevant. Calculations are implemented and tested outside the language model. Do not send raw uploaded images, PAN, folio/account numbers, phone, email or unrestricted advisor notes with each Bucks turn.

The response schema should include `answer`, `observation_ids`, `limitations`, `follow_up_questions`, and `advisor_handoff_suggested`. The server verifies every cited ID belongs to the assembled context before displaying the answer. If a claim has no matching observation, suppress it or mark it unsupported. A stale or missing portfolio triggers a clarification, not a confident portfolio conclusion.

## Data and access boundaries

- Reuse the existing Supabase user identity. Add a server-checked invitation/entitlement record for private portfolio review. Owner and authorised advisor roles require separate row-level policies and tests with two accounts.
- Keep document metadata, candidate rows, confirmed holdings, portfolio snapshot versions, observations, Bucks threads/messages, review requests and advisor responses in separate tables. Never overwrite a confirmed snapshot with an extraction draft.
- On every chat request, assemble fresh context from the current confirmed version. Store a compact turn audit containing context version, model version, cited observation IDs and a request ID. Avoid storing repeated full financial JSON in every message.
- Separate provider adapters from the product flow so local extraction and approved vision processing produce the same candidate schema. Keep API keys server-side and apply per-client page, file and request limits.
- Preserve existing manual holdings and goals. Import them into the unified view with their self-reported provenance and without silently changing their values. Hide social/posting navigation only after old route and data compatibility checks.

## Release sequence and proof

1. Build the canonical portfolio schema, adapter contract, entitlement check and privacy tests. Use synthetic fixtures.
2. Build multi-file intake and correction UI. Test blurred, cropped, duplicated, password-protected and conflicting statements on desktop and actual mobile devices. No analysis until confirmation.
3. Add deterministic portfolio observations and the Bucks context assembler. Test stale/missing data, changed goals, edited holdings, cross-user isolation, long chat history and model outage.
4. Add conversational UI and advisor review handoff. Verify each answer cites current observations and that old answers remain tagged with their original context version.
5. Run invited-client acceptance on the complete path: invitation, upload, correction, review, follow-up question, advisor request and agreed next step. Launch remains early access until this path and its recovery cases pass.

## Source constraints checked on 28 December 2026

- Gemini image input: https://aistudio.google.com/docs/image-understanding
- Gemini structured JSON output: https://aistudio.google.com/docs/structured-output
- Gemini pricing and free-tier data use: https://aistudio.google.com/docs/pricing
- Gemini API terms, including the unpaid-service restriction on sensitive information: https://aistudio.google.com/docs/terms

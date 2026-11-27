# Avalanche RAG implementation plan

## Goal and boundaries

Add evidence-backed explanations to the existing research dashboard. The existing model and safety policy remain responsible for scores. Retrieved evidence and generated text must never modify predictions or claim that general research proves a particular model feature caused a prediction. Himalayan results remain research-only. Do not represent this system as an official forecast or operational authorization.

## Data flow

1. An administrator ingests authorized PDF, text, or Markdown documents. Extract text per page, record source and version, hash each document, chunk text, and store embeddings in a persistent local FAISS index with metadata in SQLite.
2. The user asks a question or selects an existing prediction. The server retrieves relevant chunks, filters by region and category where appropriate, and checks whether sufficient evidence exists.
3. A configurable LLM receives only permitted prediction context and retrieved passages. Validate the structured answer and verify that cited source IDs and pages exist in the retrieved set. Return an explicit insufficient-evidence result when appropriate.
4. The dashboard displays the original prediction separately from explanations, citations, source timestamps, and limitations. WeatherAPI current conditions are separate from model inputs until their semantics and suitability have been validated.

## Work in phases

Each phase ends with tests, a demonstration, an explanation, and user approval before the next phase.

1. **Foundation:** add a `rag/` package, configuration, curated source manifest, PDF/TXT/Markdown loading, page-aware chunks, hashes, and ingestion tests. Begin with small, legitimately accessible documents and record licensing. No new model or provider key is needed yet.
2. **Index:** add configurable sentence-transformer embeddings, a persistent FAISS index, SQLite metadata, incremental ingestion and versioned rebuilds. Test index/metadata consistency, duplicates, empty indexes and recovery. Check Windows package compatibility before selecting versions.
3. **Retrieval:** establish semantic-search baseline and a manually reviewed evaluation set with answerable and unanswerable questions. Add metadata filtering and retrieval thresholds. Measure Recall@K and citation correctness before adding BM25; add reranking only if evidence supports it. Evaluate Hindi queries separately because the proposed English MiniLM model may not retrieve them reliably.
4. **Generation:** add a configurable provider adapter (Groq is a candidate), bounded history, timeouts, structured output, source validation, prompt-injection defenses and abstention. A private provider key and approved data-sharing policy are needed for live hosted generation; use a mock for tests.
5. **Prediction integration:** use server-owned persisted prediction records when available, or create a validated server-side snapshot. Preserve domain, model version, timestamps, data provenance, quality, actual features and policy reasons. Explicitly distinguish defaults, fallbacks, forecasts and observations. Do not use unverified client-submitted scores as authoritative. Add attribution only after validating it for the model.
6. **API and UI:** introduce intelligence ask/explain/report/sources/health routes, independent of existing prediction availability. Add a chat/evidence panel and Explain Risk action with links and page numbers. Handle offline provider, empty evidence and stale prediction context gracefully.
7. **Evaluation and deployment:** run backend and frontend regression tests, assess retrieval and claim support with domain experts, measure unsupported claims and appropriate abstention, document deployment, access controls, backup, retention and operational limitations.

## Integration locations

- `avalanche-prediction/api/main.py`: register an independent intelligence router.
- `avalanche-prediction/api/schemas.py` or a dedicated schema module: validated requests, evidence and response contracts.
- `avalanche-prediction/api/services/`: prediction-context adapter and RAG orchestration; leave existing inference and risk policy unchanged.
- `avalanche-prediction/rag/` and an ingestion script: loaders, chunks, indexing, retrieval, prompts, provider adapter and evaluation.
- `frontend/src/services/api.ts`, `frontend/src/App.tsx`, and new assistant components: integrate with selected location and existing prediction state.
- Add dedicated backend/frontend tests and documentation; preserve existing user changes.

## Decisions and prerequisites

- Local FAISS plus SQLite avoids a hosted vector database initially; index and metadata need atomic versioning and backups.
- Curate public, permitted sources with organization, title, date, URL, version, region, hash, and page. Confirm availability and rights individually; do not invent citations.
- The first model download and provider access require internet. Hosted LLM use requires a user-owned key and may transmit context to the provider. Never send credentials, restricted documents or sensitive locations.
- Existing point predictions do not necessarily have durable identifiers; choose a server-side snapshot design before implementing explanations.
- Resolve the current scikit-learn artifact/version mismatch and validate model behavior independently. RAG evaluation does not establish avalanche model accuracy.
- Review default/fallback values and telemetry freshness before presenting any data as live or verified. Never treat weather forecasts as measured snowpack or terrain.

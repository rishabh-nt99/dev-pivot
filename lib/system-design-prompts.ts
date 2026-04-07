import type { SystemDesignPrompt } from "@/lib/types";

export const SYSTEM_DESIGN_PROMPTS: SystemDesignPrompt[] = [
  {
    id: "prompt-url-shortener",
    title: "Design a URL shortener",
    track: "generic",
    summary:
      "Focus on read/write ratios, unique ID generation, custom aliases, TTL links, abuse prevention, and redirect latency.",
    deepDiveChecklist: [
      "- Clarify QPS, write/read ratio, retention policy, and custom alias constraints.",
      "- Capacity math: link creation throughput, storage growth, and cache hit-rate assumptions.",
      "- Key strategy: random token vs Snowflake/base62 counter and collision handling.",
      "- Redirect path: cache + DB fallback, hot-link protection, and rate limiting.",
      "- Failure handling: cache miss storms, DB failover, and replay-safe retries.",
    ].join("\n"),
    rubric: [
      "- **Scope clarity (0-2):** states assumptions and constraints early.",
      "- **Scalability (0-2):** explains partitioning, caching, and bottlenecks.",
      "- **Reliability (0-2):** covers failover and degraded modes.",
      "- **Tradeoff depth (0-2):** compares at least two key design choices.",
      "- **Communication (0-2):** structured, interviewer-friendly flow.",
    ].join("\n"),
  },
  {
    id: "prompt-notifications",
    title: "Design a notification platform",
    track: "generic",
    summary:
      "Design multi-channel delivery (email/SMS/push) with retries, dedupe, user preferences, and campaign bursts.",
    deepDiveChecklist: [
      "- Define channels, throughput spikes, quiet hours, and per-tenant limits.",
      "- Event ingestion + queue topology: ordering keys and DLQ strategy.",
      "- Idempotency and dedupe keys for retries and duplicate events.",
      "- Provider abstraction and fallback routing on provider outages.",
      "- SLOs: delivery latency, success rates, and actionable alerts.",
    ].join("\n"),
    rubric: [
      "- **Architecture completeness (0-2).**",
      "- **Async processing correctness (0-2).**",
      "- **Operations readiness (0-2).**",
      "- **Security/privacy handling (0-2).**",
      "- **Tradeoff articulation (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-chat",
    title: "Design a chat system",
    track: "generic",
    summary:
      "Cover real-time fanout, presence, offline sync, message ordering, and media attachment architecture.",
    deepDiveChecklist: [
      "- Clarify 1:1 vs group chat, online/offline behavior, and message durability.",
      "- WebSocket gateway scaling, sticky routing, and service discovery.",
      "- Ordering model: per-conversation sequence numbers and idempotent writes.",
      "- Storage choices for hot vs cold history and pagination semantics.",
      "- Abuse controls: rate limiting, spam throttling, and moderation hooks.",
    ].join("\n"),
    rubric: [
      "- **Realtime architecture (0-2).**",
      "- **Data consistency model (0-2).**",
      "- **Scale and fanout strategy (0-2).**",
      "- **Failure recovery coverage (0-2).**",
      "- **Interview communication quality (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-feed",
    title: "Design a news feed / timeline",
    track: "generic",
    summary:
      "Discuss fanout-on-write vs fanout-on-read, ranking, cache invalidation, and write amplification control.",
    deepDiveChecklist: [
      "- Clarify freshness expectations, ranking complexity, and celebrity-account behavior.",
      "- Feed generation model: write fanout vs read merge with hybrid fallback.",
      "- Data partitioning and hot-key handling for high-follower users.",
      "- Cache strategy and staleness policies under high churn.",
      "- Backfill, re-ranking, and observability of timeline quality metrics.",
    ].join("\n"),
    rubric: [
      "- **Model choice justification (0-2).**",
      "- **Hotspot mitigation (0-2).**",
      "- **Latency/cost tradeoffs (0-2).**",
      "- **Resilience thinking (0-2).**",
      "- **Answer structure (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-analytics-pipeline",
    title: "Design an analytics data pipeline",
    track: "generic",
    summary:
      "Build ingestion-to-warehouse flow with late events, schema evolution, backfills, and data quality controls.",
    deepDiveChecklist: [
      "- Clarify event cardinality, freshness target, and correctness guarantees.",
      "- Streaming + batch architecture and exactly-once-effect strategy.",
      "- Schema registry/versioning and backward compatibility.",
      "- Partitioning and storage lifecycle for cost vs performance.",
      "- Replay/backfill strategy and guardrails against double counting.",
    ].join("\n"),
    rubric: [
      "- **Data correctness focus (0-2).**",
      "- **Scalability and cost awareness (0-2).**",
      "- **Operational robustness (0-2).**",
      "- **Schema governance depth (0-2).**",
      "- **Tradeoff clarity (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-market-data",
    title: "Design market data fanout",
    track: "banking",
    summary:
      "Distribute high-volume, low-latency market updates to many consumers with controlled backpressure and sequence guarantees.",
    deepDiveChecklist: [
      "- Clarify update rates, symbol universe, and latency budget by consumer type.",
      "- Topic/key strategy for ordering, replay, and partition parallelism.",
      "- Snapshot + incremental update model and sequence-gap recovery.",
      "- Slow consumer handling: backpressure, drop policy, and catch-up paths.",
      "- Multi-region and disaster strategy with deterministic failover behavior.",
    ].join("\n"),
    rubric: [
      "- **Latency-path design (0-2).**",
      "- **Ordering and replay correctness (0-2).**",
      "- **Failure-mode handling (0-2).**",
      "- **Operational metrics/SLOs (0-2).**",
      "- **Domain realism (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-order-gateway",
    title: "Design a low-latency order gateway",
    track: "banking",
    summary:
      "Cover pre-trade validation, idempotent order intake, deterministic routing, and audit-safe event flows.",
    deepDiveChecklist: [
      "- Clarify venue connectivity, p99 latency target, and throughput burst profile.",
      "- Request path: auth, risk gates, dedupe/idempotency, routing decision.",
      "- FIX/session reliability, sequence numbers, and resend workflows.",
      "- Stateful vs stateless gateway design and recovery semantics.",
      "- Audit/event sourcing and post-trade reconciliation hooks.",
    ].join("\n"),
    rubric: [
      "- **Critical-path reasoning (0-2).**",
      "- **Risk/compliance integration (0-2).**",
      "- **Reliability under failure (0-2).**",
      "- **Latency vs safety tradeoffs (0-2).**",
      "- **Communication quality (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-risk-pipeline",
    title: "Design a real-time risk pipeline",
    track: "banking",
    summary:
      "Build pre/post-trade risk evaluation with strict correctness, bounded latency, and explainability.",
    deepDiveChecklist: [
      "- Clarify risk checks (position/notional/exposure) and hard-stop policies.",
      "- Data freshness model for positions, limits, and reference data.",
      "- Stateful computations and consistency guarantees by check type.",
      "- Degraded mode policy when dependencies are stale/unavailable.",
      "- Auditability: decision trace, replay, and investigation tooling.",
    ].join("\n"),
    rubric: [
      "- **Correctness focus (0-2).**",
      "- **Latency + throughput design (0-2).**",
      "- **Failure/degradation policy (0-2).**",
      "- **Audit/replay readiness (0-2).**",
      "- **Tradeoff articulation (0-2).**",
    ].join("\n"),
  },
  {
    id: "prompt-trade-ledger-recon",
    title: "Design trade ledger + reconciliation",
    track: "banking",
    summary:
      "Design immutable trade/event storage, reconciliation workflows, and exception handling for control and reporting.",
    deepDiveChecklist: [
      "- Clarify source-of-truth boundary and event immutability requirements.",
      "- Event schema and versioning with backward-compatible consumers.",
      "- Reconciliation cadence: intraday + EOD, matching logic, break handling.",
      "- Data correction model: amendments, cancels/corrects, and lineage.",
      "- Reporting and retention constraints with audit query performance.",
    ].join("\n"),
    rubric: [
      "- **Data-model rigor (0-2).**",
      "- **Operational workflow realism (0-2).**",
      "- **Control/compliance depth (0-2).**",
      "- **Scalability and retention strategy (0-2).**",
      "- **End-to-end clarity (0-2).**",
    ].join("\n"),
  },
];

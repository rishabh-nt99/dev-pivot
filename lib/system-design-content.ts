import type { SeniorSystemDesignTopic } from "@/lib/types";

export const SENIOR_SYSTEM_DESIGN_TOPICS: SeniorSystemDesignTopic[] = [
  {
    id: "sd-kafka",
    title: "Apache Kafka: Pub/Sub, Partitions, Consumer Groups",
    summary:
      "Kafka is a distributed commit log: producers append records to topic partitions for parallelism and ordering guarantees per key. Consumer groups divide partition assignment so each partition is processed by at most one consumer in the group, enabling horizontal scale while preserving per-partition order.",
    tags: ["messaging", "streaming", "ordering"],
    whatToStudy: [
      "- **Core model:** append-only log, topic → partitions, offsets, consumer groups, replication (ISR).",
      "- **Ordering:** per-partition total order; same key → same partition (when keyed) for related events.",
      "- **Delivery semantics:** at-most-once, at-least-once, exactly-once (transactions / idempotent producer) — know the cost of each.",
      "- **Ops:** retention, compaction topics, rebalancing, lag monitoring, broker failure behavior.",
    ].join("\n"),
    tradeoffs: [
      "- **Partitions vs ordering:** more partitions → throughput; ordering only *within* a partition.",
      "- **Retention vs cost:** disk and replay window; compaction vs log size for changelog use cases.",
      "- **Consumer lag:** slow consumers → backlog; scale consumers up to group size ≤ partition count for parallelism.",
    ].join("\n"),
    interviewAngles: [
      "- Design an **event pipeline** or **audit log**: why Kafka vs DB vs queue.",
      "- **Hot keys:** one key → one partition → hotspot; mitigation (salting, splitting, batching).",
      "- **Failure:** broker loss, min ISR, unclean leader election (know what you’d allow in production).",
    ].join("\n"),
    pitfalls: [
      "- Assuming **global ordering** across a topic (false unless one partition).",
      "- Treating Kafka as a **job queue** (poor fit; visibility timeouts differ from SQS).",
      "- Ignoring **rebalance storms** during deploys — use cooperative rebalancing and right-sized sessions.",
    ].join("\n"),
  },
  {
    id: "sd-redis",
    title: "Redis: Caching Strategies & Eviction Policies",
    summary:
      "Common patterns include cache-aside (lazy population), read-through/write-through, and write-behind for latency tradeoffs. Eviction policies decide what to drop under memory pressure; watch hot-key skew and stampede effects at scale.",
    tags: ["cache", "memory"],
    whatToStudy: [
      "- **Patterns:** cache-aside, read-through / write-through, write-behind (buffered writes).",
      "- **Eviction:** `allkeys-lru` vs `volatile-lru`, LFU, TTL behavior, `noeviction` for safety.",
      "- **Data structures:** strings, hashes, sorted sets — pick for access patterns and memory.",
      "- **Single-threaded model:** latency spikes from big keys, `KEYS`, unbounded scans.",
    ].join("\n"),
    tradeoffs: [
      "- **Consistency:** stale reads after DB update unless invalidation or short TTL + write-through.",
      "- **Durability:** RDB vs AOF; Redis as *cache* vs *system of record*.",
      "- **Memory:** compression, smaller values, sharding Redis itself for huge datasets.",
    ].join("\n"),
    interviewAngles: [
      "- **Cache stampede / thundering herd:** locking, early expiration jitter, request coalescing.",
      "- **Hot keys:** same key → single shard; use local cache, subkey sharding, or read replicas.",
      "- **Session store vs cache:** eviction impact on user sessions.",
    ].join("\n"),
    pitfalls: [
      "- **Cache-aside** race: read DB then cache stale value after concurrent update — know patterns to mitigate.",
      "- Using Redis **Pub/Sub** for critical delivery (no persistence of messages).",
      "- Unbounded **TTL-less** keys filling memory with no eviction policy aligned to product risk.",
    ].join("\n"),
  },
  {
    id: "sd-lb",
    title: "Load Balancing",
    summary:
      "Layer 4 vs L7 balancers differ in connection vs request awareness. Algorithms range from round-robin and least connections to consistent hashing. Health checks and connection draining reduce failed requests during deploys.",
    tags: ["availability", "routing"],
    whatToStudy: [
      "- **L4 vs L7:** TCP/UDP vs HTTP routing, TLS termination, cookie/header based affinity.",
      "- **Algorithms:** round-robin, weighted, least connections, least time, consistent hashing.",
      "- **Health checks:** passive vs active, thresholds, outlier detection.",
      "- **Draining:** stop new connections, finish in-flight, then remove from pool.",
    ].join("\n"),
    tradeoffs: [
      "- **Sticky sessions:** simpler app state vs uneven load and failover complexity.",
      "- **L7 cost:** more CPU per request vs dumb L4 passthrough.",
      "- **Cross-zone latency vs fault isolation:** routing policies and data locality.",
    ].join("\n"),
    interviewAngles: [
      "- **Design API gateway** or global load tier for multi-region.",
      "- **Why consistent hashing** for caches vs simple RR for stateless APIs.",
      "- **Cascading failure:** retry storms, circuit breaking relation to LB health.",
    ].join("\n"),
    pitfalls: [
      "- Health checks that only verify TCP **port open** but app is wedged.",
      "- **Retry amplification** without jitter when backends flap.",
      "- Ignoring **connection pool** limits between services behind same LB.",
    ].join("\n"),
  },
  {
    id: "sd-shard",
    title: "Database Sharding",
    summary:
      "Sharding splits data by a shard key to scale writes beyond a single primary. Range vs hash trade hot spots vs query patterns; resharding and scatter-gather are core interview themes.",
    tags: ["sql", "scale"],
    whatToStudy: [
      "- **Shard key choice:** tenant id, user id, geo — drives even spread vs query locality.",
      "- **Strategies:** range, hash, directory-based lookup, composite keys.",
      "- **Rebalancing:** add shards without full downtime; consistent hashing rings in some stacks.",
      "- **Global uniqueness:** sequences per shard or external ID service.",
    ].join("\n"),
    tradeoffs: [
      "- **Joins across shards:** expensive or avoided via denormalization / CQRS.",
      "- **Transactions:** single-shard ACID vs sagas across shards.",
      "- **Resharding complexity** vs upfront over-provisioning.",
    ].join("\n"),
    interviewAngles: [
      "- **Design Instagram / Twitter feed** storage — fan-out on write vs read.",
      "- **How to migrate** from single DB to sharded without downtime.",
      "- **Hot tenant** on one shard — detection and mitigation.",
    ].join("\n"),
    pitfalls: [
      "- **Monotonic shard key** (e.g. time-only) creating write hotspots.",
      "- **Scatter-gather** queries on every request — latency explosion.",
      "- Underestimating **schema migration** across many shards.",
    ].join("\n"),
  },
  {
    id: "sd-cap",
    title: "CAP, Consistency Models, and Tradeoffs",
    summary:
      "CAP clarifies partition behavior: CP vs AP. Real systems expose tunable consistency levels per operation. Map guarantees to product invariants.",
    tags: ["theory", "distributed"],
    whatToStudy: [
      "- **CAP:** consistency, availability, partition tolerance — what fails during a network partition.",
      "- **Models:** linearizable, sequential, causal, eventual; session guarantees (read-your-writes, monotonic reads).",
      "- **PACELC:** latency vs consistency in normal operation.",
      "- **Quorum:** R+W > N for tunable read/write tradeoffs in replicated stores.",
    ].join("\n"),
    tradeoffs: [
      "- **Strong consistency:** higher latency, lower availability under partitions.",
      "- **Eventual consistency:** better availability, harder application reasoning.",
      "- **Geo-replication:** CAP + latency — leader regions vs multi-leader conflict cost.",
    ].join("\n"),
    interviewAngles: [
      "- **Why not always strong consistency?** tie to latency SLO and availability.",
      "- Compare **Spanner-like** vs **Dynamo-like** designs for a given product.",
      "- **Clocks:** TrueTime vs wall clock in ordering — mention bounded uncertainty.",
    ].join("\n"),
    pitfalls: [
      "- **Mis-stating CAP** as “pick two” in steady state without partitions.",
      "- Conflating **ACID** with linearizability.",
      "- Ignoring **client session** semantics when claiming “strong” reads.",
    ].join("\n"),
  },
  {
    id: "sd-saga",
    title: "Distributed Transactions, Idempotency, and Sagas",
    summary:
      "2PC vs sagas; compensating actions; idempotency keys and outbox for reliable messaging across unreliable networks.",
    tags: ["reliability", "workflows"],
    whatToStudy: [
      "- **2PC / Percolator-style:** blocking risks, coordinator failure modes.",
      "- **Sagas:** choreography vs orchestration; compensating transactions.",
      "- **Idempotency keys** and dedupe stores for exactly-once *effect*.",
      "- **Outbox / inbox:** atomic local commit + publish; consumer dedupe.",
    ].join("\n"),
    tradeoffs: [
      "- **Saga complexity** vs **2PC** availability and lock hold time.",
      "- **Orchestrator** single point vs **choreography** visibility and debugging.",
      "- **At-least-once delivery** + idempotent handlers vs expensive exactly-once infra.",
    ].join("\n"),
    interviewAngles: [
      "- **Payment flow** across ledger + fulfillment — saga steps and failure points.",
      "- **Duplicate webhook delivery** handling.",
      "- **Ordering:** when saga steps must be strictly ordered vs parallel with barriers.",
    ].join("\n"),
    pitfalls: [
      "- **Compensating actions** that can’t fully undo (side effects, emails sent).",
      "- **Lost idempotency key** storage — replays create duplicates.",
      "- Ignoring **clock skew** in timeout-based saga recovery.",
    ].join("\n"),
  },
  {
    id: "sd-cdn",
    title: "CDN, Edge Caching, and DNS",
    summary:
      "CDNs cache closer to users; DNS steers traffic to healthy regions. Cache keys and TTLs balance freshness vs hit rate.",
    tags: ["latency", "network"],
    whatToStudy: [
      "- **Caching layers:** browser, CDN, reverse proxy, app — what invalidates what.",
      "- **Cache keys:** URL, query params, Vary header, device/geo variants.",
      "- **DNS:** TTLs, GeoDNS, health checks, failover to secondary region.",
      "- **Purging vs TTL** for emergency content removal.",
    ].join("\n"),
    tradeoffs: [
      "- **Stale content** vs **origin load** — `stale-while-revalidate`, soft TTLs.",
      "- **Dynamic personalization** at edge vs origin rendering.",
      "- **SSL at edge** — cert lifecycle, key management, connection reuse to origin.",
    ].join("\n"),
    interviewAngles: [
      "- **Design global static asset delivery** with versioning (`/v123/app.js`).",
      "- **DDoS** absorption at edge vs origin.",
      "- **Multi-region active-active** DNS + health check pitfalls.",
    ].join("\n"),
    pitfalls: [
      "- **Long DNS TTL** during failover — users stuck on dead region.",
      "- **Cache poisoning** via unvalidated Host headers (historical class of bugs).",
      "- Personalized HTML **cached publicly** — privacy disaster.",
    ].join("\n"),
  },
  {
    id: "sd-rate",
    title: "Rate Limiting & Throttling",
    summary:
      "Token bucket, leaky bucket, sliding windows; distributed counters and clock skew. Fairness vs simplicity.",
    tags: ["protection", "apis"],
    whatToStudy: [
      "- **Algorithms:** token bucket (allows bursts), leaky bucket (smoother), fixed vs sliding window.",
      "- **Scopes:** per user, per IP, per API key, global vs regional.",
      "- **Response:** HTTP 429, `Retry-After`, graceful degradation.",
      "- **Distributed:** Redis INCR + TTL, approximate windows, coordination cost.",
    ].join("\n"),
    tradeoffs: [
      "- **Centralized limiter** accuracy vs **local** approximate fairness.",
      "- **Strict limits** vs **soft quotas** with overage billing.",
      "- **Burst allowance** improving UX vs protecting backend.",
    ].join("\n"),
    interviewAngles: [
      "- **API gateway** design with tiered plans (free vs pro limits).",
      "- **DDoS vs legit burst** — challenge flows, CAPTCHA, anomaly detection.",
      "- **Coordination:** Redis down — fail open vs fail closed tradeoff.",
    ].join("\n"),
    pitfalls: [
      "- **Fixed window** double traffic at window boundaries.",
      "- **Shared NAT** users blocked by per-IP limits.",
      "- No **global coordination** allowing over-limit across regions.",
    ].join("\n"),
  },
  {
    id: "sd-observe",
    title: "Observability: Metrics, Logs, Traces",
    summary:
      "Metrics for alerting, logs for events, traces for causality. RED/USE, SLOs, sampling, and cost control.",
    tags: ["operations", "reliability"],
    whatToStudy: [
      "- **Pillars:** metrics, logs, traces — when each answers “what broke”.",
      "- **RED:** rate, errors, duration for services; **USE** for resources.",
      "- **Trace context** propagation (W3C traceparent) across async boundaries.",
      "- **Structured logging** + correlation IDs linking to traces.",
    ].join("\n"),
    tradeoffs: [
      "- **Cardinality explosion** in metrics vs usefulness (per-user labels).",
      "- **Trace sampling:** 100% in dev, head-based vs tail-based in prod.",
      "- **Log volume cost** vs retention for compliance.",
    ].join("\n"),
    interviewAngles: [
      "- **SLO definition** for a critical API; error budget policy.",
      "- **Debugging p99 latency** with traces vs averages only.",
      "- **Alert fatigue** — SLO-based alerting vs noisy thresholds.",
    ].join("\n"),
    pitfalls: [
      "- **Missing trace context** across message queues or thread pools.",
      "- Dashboards with **averages** hiding tail latency.",
      "- **PII in logs** — compliance and redaction.",
    ].join("\n"),
  },
  {
    id: "sd-eventual",
    title: "Eventual Consistency & Conflict Resolution",
    summary:
      "CRDTs, LWW, merges; session guarantees for better UX without full linearizability.",
    tags: ["consistency", "data"],
    whatToStudy: [
      "- **Eventual consistency:** convergence when updates stop; monotonicity variants.",
      "- **CRDTs** for commutative data types; op-based vs state-based.",
      "- **LWW:** clock requirements and lost updates.",
      "- **Session models:** read-your-writes, monotonic reads/writes, causal+.",
    ].join("\n"),
    tradeoffs: [
      "- **CRDT memory** and complexity vs **OT** for collaborative editing.",
      "- **LWW simplicity** vs **application merge** correctness.",
      "- **Availability** of writes during partition vs conflict rate on heal.",
    ].join("\n"),
    interviewAngles: [
      "- **Collaborative doc** or **shopping cart** merge strategies.",
      "- **Vector clocks** vs **logical clocks** for ordering awareness.",
      "- **Read repair** and anti-entropy in Dynamo-style stores.",
    ].join("\n"),
    pitfalls: [
      "- **LWW** with bad clocks wiping newer user data.",
      "- Assuming **CRDT** fits all data types (they don’t).",
      "- Exposing **inconsistent reads** without clear product messaging.",
    ].join("\n"),
  },
  {
    id: "sd-framework",
    title: "Interview Execution Framework (60-Minute Structure)",
    summary:
      "A repeatable structure improves signal: scope first, then sizing, architecture, critical deep dives, and explicit tradeoffs.",
    tags: ["interview", "framework"],
    whatToStudy: [
      "- **Minute 0-5:** clarify functional and non-functional requirements.",
      "- **Minute 5-10:** rough capacity estimates (QPS, storage, bandwidth).",
      "- **Minute 10-20:** high-level architecture and data flow.",
      "- **Minute 20-40:** deep dive on bottlenecks (storage, consistency, caching, queues).",
      "- **Minute 40-55:** failure modes, reliability posture, and security/compliance.",
      "- **Minute 55-60:** alternatives and why your final tradeoff is best for stated goals.",
    ].join("\n"),
    tradeoffs: [
      "- **Too broad:** risks shallow answer with no technical depth.",
      "- **Too deep too early:** misses requirement alignment and interviewer buy-in.",
      "- **Capacity precision:** rough orders of magnitude are enough; avoid fake exactness.",
    ].join("\n"),
    interviewAngles: [
      "- Ask what **must** be strongly consistent vs eventually consistent.",
      "- Ask interviewer to prioritize **latency / availability / correctness / cost**.",
      "- Call out what you would postpone for v2 to keep MVP realistic.",
    ].join("\n"),
    pitfalls: [
      "- Starting with components before clarifying requirements.",
      "- Never stating assumptions or writing them down.",
      "- No explicit fallback plan when dependencies fail.",
    ].join("\n"),
  },
  {
    id: "sd-api-versioning",
    title: "API Design, Versioning, and Idempotency",
    summary:
      "Strong API contracts and idempotent writes prevent operational pain as systems evolve and retries happen.",
    tags: ["api", "contracts"],
    whatToStudy: [
      "- **Resource modeling:** stable identifiers, pagination, filtering, and sort semantics.",
      "- **Versioning:** URI vs header, additive changes, and deprecation timelines.",
      "- **Idempotency keys:** dedupe stores, expiry windows, and request fingerprinting.",
      "- **Error model:** machine-readable error codes and retry-safe responses.",
    ].join("\n"),
    tradeoffs: [
      "- **Strict backward compatibility** slows iteration but avoids client breakage.",
      "- **Central API gateway transforms** can hide service complexity but add coupling.",
      "- **Strong idempotency guarantees** improve safety but cost extra storage/lookup.",
    ].join("\n"),
    interviewAngles: [
      "- Explain how `POST /payments` avoids duplicate charge on retries.",
      "- Describe versioning strategy for mobile clients with long upgrade tails.",
      "- Show where optimistic locking or ETags help prevent lost updates.",
    ].join("\n"),
    pitfalls: [
      "- Treating retries as edge cases instead of default behavior.",
      "- Using offset pagination for huge mutable datasets without caveats.",
      "- Breaking contracts silently via field semantic changes.",
    ].join("\n"),
  },
  {
    id: "sd-id-generation",
    title: "Unique ID Generation at Scale",
    summary:
      "ID strategy impacts write scalability, ordering semantics, and operational independence across regions.",
    tags: ["data", "ids"],
    whatToStudy: [
      "- **Options:** DB sequence, UUIDv4, UUIDv7/ULID, Snowflake-style time+worker IDs.",
      "- **Ordering properties:** lexicographic sortability and hotspot impact.",
      "- **Clock dependency:** monotonicity under skew and NTP drift handling.",
      "- **Collision guarantees:** probabilistic vs deterministic and blast radius.",
    ].join("\n"),
    tradeoffs: [
      "- **Central sequence** is simple but can bottleneck and fail closed.",
      "- **Random UUIDs** scale writes but hurt index locality.",
      "- **Time-ordered IDs** improve locality but depend on clock health.",
    ].join("\n"),
    interviewAngles: [
      "- Pick ID strategy for high-write logs vs user-facing entities.",
      "- Explain duplicate prevention in multi-region isolated writes.",
      "- Discuss migration from int PK to globally unique IDs.",
    ].join("\n"),
    pitfalls: [
      "- Assuming local clock is always reliable.",
      "- Ignoring index bloat and page split behavior.",
      "- Mixing ID semantics (ordering + secrecy) without explicit goals.",
    ].join("\n"),
  },
  {
    id: "sd-service-discovery",
    title: "Service Discovery and Configuration Management",
    summary:
      "Service meshes and discovery systems route traffic to healthy instances, while config systems prevent risky manual drift.",
    tags: ["platform", "ops"],
    whatToStudy: [
      "- **Discovery modes:** client-side vs server-side discovery and registry health.",
      "- **Config rollout:** staged release, validation, and runtime reload behavior.",
      "- **Feature flags:** kill switches and blast-radius containment.",
      "- **Dependency isolation:** timeouts, retries, and circuit breakers by default.",
    ].join("\n"),
    tradeoffs: [
      "- **Service mesh** adds rich controls but operational overhead.",
      "- **Central config** improves governance but becomes critical dependency.",
      "- **Aggressive retries** improve success rate but can amplify incidents.",
    ].join("\n"),
    interviewAngles: [
      "- Describe safe config rollout for payment/risk services.",
      "- Explain how discovery handles node flaps and stale endpoints.",
      "- Show fallback behavior when registry/config service is down.",
    ].join("\n"),
    pitfalls: [
      "- No TTL or heartbeat policy for endpoint liveness.",
      "- Dynamic config without schema validation and rollback path.",
      "- Global flags changed instantly across all regions with no canary.",
    ].join("\n"),
  },
  {
    id: "sd-queue-semantics",
    title: "Queue Processing Semantics: Retries, DLQ, Ordering",
    summary:
      "Reliable async systems require explicit handling of retries, poison messages, ordering keys, and idempotent consumers.",
    tags: ["messaging", "reliability"],
    whatToStudy: [
      "- **Delivery semantics:** at-least-once and idempotent side effects.",
      "- **Retry policy:** exponential backoff, jitter, max attempts.",
      "- **Dead-letter queues:** quarantine and re-drive playbooks.",
      "- **Ordering keys:** when ordering is required and partitioning strategy.",
    ].join("\n"),
    tradeoffs: [
      "- **Strict ordering** lowers parallelism and throughput.",
      "- **Long retry windows** improve eventual success but delay alerting.",
      "- **Global dedupe** improves correctness but increases storage and lookup latency.",
    ].join("\n"),
    interviewAngles: [
      "- Design worker pipeline that avoids duplicate billing/shipping.",
      "- Explain how to replay safely after bug fixes.",
      "- Define DLQ triage ownership and SLOs.",
    ].join("\n"),
    pitfalls: [
      "- Infinite retries on non-retriable validation errors.",
      "- No idempotency key in consumer side effects.",
      "- Poison messages blocking partitions indefinitely.",
    ].join("\n"),
  },
  {
    id: "sd-multi-region",
    title: "Multi-Region Architecture, RPO/RTO, and Failover",
    summary:
      "Global systems must choose active-active vs active-passive based on data consistency, latency targets, and recovery objectives.",
    tags: ["availability", "disaster-recovery"],
    whatToStudy: [
      "- **RPO/RTO:** define acceptable data loss and recovery time.",
      "- **Topologies:** active-active, active-passive, and pilot-light patterns.",
      "- **Data replication:** async vs sync and conflict strategy.",
      "- **Failover drills:** automation, game days, and rollback criteria.",
    ].join("\n"),
    tradeoffs: [
      "- **Active-active** improves latency/resilience but raises conflict complexity.",
      "- **Sync replication** increases correctness but hurts tail latency.",
      "- **Automated failover** is fast but risky without robust guardrails.",
    ].join("\n"),
    interviewAngles: [
      "- Justify regional topology for payments/trading control plane.",
      "- Explain DNS and traffic manager behavior during failover.",
      "- Describe how clients recover from stale session affinity.",
    ].join("\n"),
    pitfalls: [
      "- Untested DR runbooks that fail during real incidents.",
      "- Long DNS TTLs delaying failover effectiveness.",
      "- No data reconciliation plan after split-brain events.",
    ].join("\n"),
  },
  {
    id: "sd-schema-migrations",
    title: "Schema Evolution and Zero-Downtime Migrations",
    summary:
      "Large systems evolve schemas incrementally with dual-write/read compatibility and guarded backfills.",
    tags: ["data", "migrations"],
    whatToStudy: [
      "- **Expand-contract strategy:** additive first, destructive later.",
      "- **Dual-read/dual-write:** migration window patterns and cutover checks.",
      "- **Backfills:** chunking, throttling, and consistency verification.",
      "- **Rollbacks:** safe downgrade requirements and compatibility matrix.",
    ].join("\n"),
    tradeoffs: [
      "- **Long compatibility windows** reduce risk but add code complexity.",
      "- **Fast cutover** minimizes duplicated logic but increases incident risk.",
      "- **Online migrations** protect uptime but can pressure production systems.",
    ].join("\n"),
    interviewAngles: [
      "- Migrate from monolith DB schema to sharded service-owned schema.",
      "- Show safe field rename across producers/consumers.",
      "- Explain validation strategy for backfill correctness.",
    ].join("\n"),
    pitfalls: [
      "- Deploy order assumptions not documented between services.",
      "- Bulk backfill saturating primary database.",
      "- Dropping old columns before all clients stop writing to them.",
    ].join("\n"),
  },
  {
    id: "sd-security-arch",
    title: "Security Architecture for Distributed Systems",
    summary:
      "Interview-ready security design includes authn/authz boundaries, key management, data protection, and auditability.",
    tags: ["security", "compliance"],
    whatToStudy: [
      "- **Identity:** service-to-service auth, mTLS, token validation.",
      "- **Authorization:** RBAC/ABAC and policy decision points.",
      "- **Data protection:** encryption in transit/at rest and key rotation.",
      "- **Auditability:** immutable audit logs and access traceability.",
    ].join("\n"),
    tradeoffs: [
      "- **Fine-grained authz** improves control but adds latency/complexity.",
      "- **Central policy engine** standardizes rules but adds dependency risk.",
      "- **Aggressive key rotation** improves posture but complicates operations.",
    ].join("\n"),
    interviewAngles: [
      "- Threat-model API gateway and internal service mesh boundaries.",
      "- Explain secrets bootstrap for new service instances.",
      "- Show compliance-friendly audit/event retention strategy.",
    ].join("\n"),
    pitfalls: [
      "- Hardcoding credentials or long-lived static secrets.",
      "- Treating internal network as trusted zone.",
      "- Logging sensitive payloads without redaction policy.",
    ].join("\n"),
  },
  {
    id: "sd-slo-error-budgets",
    title: "SLO/SLI and Error-Budget Driven Operations",
    summary:
      "SLOs convert reliability into concrete engineering decisions; error budgets balance feature velocity and stability.",
    tags: ["sre", "reliability"],
    whatToStudy: [
      "- **SLI design:** user-meaningful availability and latency indicators.",
      "- **SLO targets:** measurement windows and burn-rate alerting.",
      "- **Error budgets:** release gating and incident response policy.",
      "- **Dashboards:** RED/USE mapping and actionable ownership.",
    ].join("\n"),
    tradeoffs: [
      "- **High SLO target** improves UX but raises infra and ops costs.",
      "- **Many SLIs** improve observability but create alert fatigue.",
      "- **Strict release gates** protect reliability but slow delivery.",
    ].join("\n"),
    interviewAngles: [
      "- Define SLO for critical order-placement API.",
      "- Describe error-budget policy for launch freeze decisions.",
      "- Show burn-rate based paging to reduce noise.",
    ].join("\n"),
    pitfalls: [
      "- SLOs that measure internals instead of user experience.",
      "- Alerting on averages instead of p95/p99 tails.",
      "- Treating SLO dashboards as reporting only, not decision tools.",
    ].join("\n"),
  },
  {
    id: "sd-consensus-coordination",
    title: "Consensus and Coordination Services (Raft/ZooKeeper/etcd)",
    summary:
      "Consensus systems provide linearizable metadata operations for leader election, locks, and configuration state.",
    tags: ["consensus", "coordination"],
    whatToStudy: [
      "- **When needed:** leader election, distributed locks, config metadata.",
      "- **Consensus basics:** quorum, log replication, leader terms.",
      "- **Operational limits:** write throughput and failure behavior.",
      "- **Client patterns:** session leases, fencing tokens, and watch streams.",
    ].join("\n"),
    tradeoffs: [
      "- **Strong consistency** provides correctness but increases write latency.",
      "- **Overuse for hot-path data** causes unnecessary bottlenecks.",
      "- **External coordinator** simplifies apps but adds critical dependency.",
    ].join("\n"),
    interviewAngles: [
      "- Explain safe leader election for job scheduler.",
      "- Discuss lock service pitfalls and fencing-token necessity.",
      "- Compare consensus store vs database transaction for coordination.",
    ].join("\n"),
    pitfalls: [
      "- Using distributed locks without expiry/ownership checks.",
      "- Assuming coordination cluster can handle unbounded high-QPS writes.",
      "- Ignoring split-brain prevention in failover automation.",
    ].join("\n"),
  },
  {
    id: "sd-oms-ems",
    title: "OMS/EMS Architecture and Order Lifecycle",
    summary:
      "Trading stacks split concerns: OMS owns intent/state; EMS optimizes routing/execution while preserving strict audit trails.",
    tags: ["banking", "trading"],
    whatToStudy: [
      "- **Lifecycle:** create, validate, route, acknowledge, fill, amend, cancel, reconcile.",
      "- **Boundaries:** OMS state machine vs EMS routing logic.",
      "- **Pre-trade checks:** limits, entitlements, fat-finger controls.",
      "- **Event model:** immutable state transitions with replay support.",
    ].join("\n"),
    tradeoffs: [
      "- **Single order state authority** simplifies correctness but can bottleneck.",
      "- **Aggressive parallel routing** lowers latency but complicates determinism.",
      "- **Rich audit events** improve control but increase storage overhead.",
    ].join("\n"),
    interviewAngles: [
      "- Draw end-to-end order lifecycle and identify latency-critical steps.",
      "- Explain where idempotency is required in amend/cancel flows.",
      "- Show rollback/recovery when downstream venue rejects late.",
    ].join("\n"),
    pitfalls: [
      "- Weak order-state transition validation causing impossible states.",
      "- Missing lineage between client and street order identifiers.",
      "- No deterministic replay path for post-incident analysis.",
    ].join("\n"),
  },
  {
    id: "sd-fix-workflow",
    title: "FIX Workflow and Order State Transitions",
    summary:
      "FIX sessions require strict sequencing and robust handling of ExecutionReport state transitions under retries and reconnects.",
    tags: ["banking", "protocol"],
    whatToStudy: [
      "- **Core messages:** NewOrderSingle, ExecutionReport, Cancel, Cancel/Replace.",
      "- **Identifiers:** ClOrdID, OrigClOrdID, ExecID lineage.",
      "- **State semantics:** OrdStatus and ExecType combinations.",
      "- **Session reliability:** sequence resets, resend requests, heartbeats.",
    ].join("\n"),
    tradeoffs: [
      "- **Strict validation** reduces bad flow but may increase reject rates.",
      "- **Auto-recovery** speeds uptime but can hide semantic mismatches.",
      "- **Rich normalization layer** improves app ergonomics at translation cost.",
    ].join("\n"),
    interviewAngles: [
      "- Model state machine for partial fills and replace chains.",
      "- Explain dedupe and idempotency across reconnect/replay scenarios.",
      "- Discuss handling of out-of-order execution reports.",
    ].join("\n"),
    pitfalls: [
      "- Treating transport-level retry as business-level dedupe.",
      "- Losing order lineage during cancel/replace chains.",
      "- Incomplete handling of bust/correct scenarios.",
    ].join("\n"),
  },
  {
    id: "sd-market-data-fanout",
    title: "Market Data Fanout: Throughput, Ordering, Backpressure",
    summary:
      "Market data systems must preserve sequence correctness while serving heterogeneous consumers with very different latency budgets.",
    tags: ["banking", "streaming"],
    whatToStudy: [
      "- **Snapshot + incremental updates** and sequence-gap detection.",
      "- **Symbol partitioning** and hot-instrument mitigation.",
      "- **Backpressure policies:** bounded queues, drop, and catch-up modes.",
      "- **Replay and recovery** for downstream consumer restarts.",
    ].join("\n"),
    tradeoffs: [
      "- **Strict ordering** improves correctness but limits parallelism.",
      "- **Lossless fanout** can increase end-to-end latency under pressure.",
      "- **Per-consumer buffers** improve isolation but increase memory cost.",
    ].join("\n"),
    interviewAngles: [
      "- Design for bursts around macro events/open auctions.",
      "- Explain slow-consumer policy by consumer tier.",
      "- Describe metrics to detect sequence anomalies quickly.",
    ].join("\n"),
    pitfalls: [
      "- Unbounded buffers causing cascading memory failures.",
      "- No sequence-number validation in consumer applications.",
      "- Fanout design that couples all consumers to slowest subscriber.",
    ].join("\n"),
  },
  {
    id: "sd-risk-controls",
    title: "Risk Controls in Trade Path (Pre/Post Trade)",
    summary:
      "Risk engines enforce hard controls under tight latency constraints while preserving explainability for rejected decisions.",
    tags: ["banking", "risk"],
    whatToStudy: [
      "- **Pre-trade controls:** position, notional, concentration, and kill-switch checks.",
      "- **Post-trade controls:** exposure drift, surveillance, and reconciliation hooks.",
      "- **Data freshness:** reference data and limits cache invalidation.",
      "- **Decision logs:** explainable allow/deny rationale with timestamps.",
    ].join("\n"),
    tradeoffs: [
      "- **Freshness guarantees** improve correctness but raise tail latency.",
      "- **Centralized risk service** simplifies policy but can be bottleneck.",
      "- **Fail-closed** protects firm but risks business continuity during outages.",
    ].join("\n"),
    interviewAngles: [
      "- Define behavior when risk dependency is stale/unavailable.",
      "- Explain tiered controls by account/product/routing venue.",
      "- Discuss testing strategy for policy regressions.",
    ].join("\n"),
    pitfalls: [
      "- Non-deterministic checks producing inconsistent decisions.",
      "- Risk bypass paths without strong auditability.",
      "- Missing policy versioning for historical incident analysis.",
    ].join("\n"),
  },
  {
    id: "sd-reconciliation-audit",
    title: "Reconciliation, Event Sourcing, and Auditability",
    summary:
      "Financial systems need reproducible ledgers and reconciliation workflows that detect and explain data divergence quickly.",
    tags: ["banking", "controls"],
    whatToStudy: [
      "- **Event-sourced ledger:** immutable append and deterministic replay.",
      "- **Reconciliation flows:** intraday and EOD matching with break triage.",
      "- **Data lineage:** source-system provenance and correction handling.",
      "- **Retention:** storage tiers and regulatory retrieval SLAs.",
    ].join("\n"),
    tradeoffs: [
      "- **High-fidelity event history** improves controls but increases costs.",
      "- **Near-real-time recon** improves detection but raises compute spend.",
      "- **Strict correction workflows** reduce risk but add operational friction.",
    ].join("\n"),
    interviewAngles: [
      "- Design break lifecycle from detection to resolution.",
      "- Explain idempotent replay strategy after schema changes.",
      "- Show audit query patterns and performance controls.",
    ].join("\n"),
    pitfalls: [
      "- Mutable ledger rows without historical trail.",
      "- Missing correlation IDs across upstream/downstream systems.",
      "- Manual recon workflows without ownership and SLA tracking.",
    ].join("\n"),
  },
  {
    id: "sd-batch-vs-realtime",
    title: "Batch vs Real-Time Processing in Banking Workflows",
    summary:
      "A robust architecture combines low-latency paths for trading controls with batch/EOD workflows for accounting and reconciliation.",
    tags: ["banking", "data-pipeline"],
    whatToStudy: [
      "- **Real-time path:** order/risk controls with strict latency SLOs.",
      "- **Batch path:** EOD aggregations, statements, and reconciliation jobs.",
      "- **Replay strategy:** deterministic recomputation and backfills.",
      "- **Cutoff semantics:** day boundaries, holidays, and timezone effects.",
    ].join("\n"),
    tradeoffs: [
      "- **Real-time everything** is expensive and operationally hard.",
      "- **Batch-heavy architecture** reduces cost but delays risk visibility.",
      "- **Dual-path systems** improve flexibility but require strong consistency controls.",
    ].join("\n"),
    interviewAngles: [
      "- Split responsibilities between streaming and batch tiers.",
      "- Explain EOD failure recovery and partial rerun safety.",
      "- Discuss where eventual consistency is acceptable vs not.",
    ].join("\n"),
    pitfalls: [
      "- Reusing real-time stores for heavy analytical batch jobs.",
      "- No idempotency for replayed batch windows.",
      "- Ignoring timezone/calendar complexity in financial closes.",
    ].join("\n"),
  },
  {
    id: "sd-latency-budgeting",
    title: "Latency Budgeting and Determinism in Trade Flows",
    summary:
      "Breaking end-to-end latency into budgets per component improves design decisions and makes performance regressions actionable.",
    tags: ["banking", "performance"],
    whatToStudy: [
      "- **Budget decomposition:** network, serialization, risk checks, persistence.",
      "- **Tail-latency controls:** queue bounds, admission control, and precomputation.",
      "- **Determinism:** stable ordering and reproducible decision outcomes.",
      "- **Profiling:** p99 hotspots, GC impact, and lock contention.",
    ].join("\n"),
    tradeoffs: [
      "- **Aggressive optimization** can reduce maintainability and safety.",
      "- **Relaxed determinism** may improve throughput but complicate controls.",
      "- **Inline risk checks** improve safety but consume latency budget.",
    ].join("\n"),
    interviewAngles: [
      "- Walk through p99 budget for order ingress -> ack path.",
      "- Explain what to shed first under overload while staying safe.",
      "- Describe telemetry needed to enforce latency SLOs by stage.",
    ].join("\n"),
    pitfalls: [
      "- Optimizing average latency while ignoring p99/p999.",
      "- No explicit budget ownership per team/component.",
      "- Treating benchmark numbers as static despite workload drift.",
    ].join("\n"),
  },
];

export const SYSTEM_DESIGN_INTERVIEW_TEMPLATE = {
  clarifyingQuestions: [
    "- Users and clients: who calls this system and via what interfaces?",
    "- Target scale: QPS, payload size, retention, peak factors.",
    "- Non-functional priorities: latency, availability, consistency, cost, compliance.",
    "- Scope boundaries: must-have now vs explicitly out of scope.",
  ].join("\n"),
  capacityTemplate: [
    "- **Requests/sec:** baseline and peak multiplier.",
    "- **Read/write split:** informs cache and storage design.",
    "- **Storage growth:** daily ingest x retention window.",
    "- **Bandwidth:** request + response size x QPS.",
  ].join("\n"),
  tradeoffChecklist: [
    "- Strong consistency vs availability under partition.",
    "- Latency vs durability on critical write paths.",
    "- Simplicity vs flexibility for initial version.",
    "- Build vs buy for infra components.",
  ].join("\n"),
  failureModeChecklist: [
    "- Dependency outage and timeout budget behavior.",
    "- Retry storms, backpressure, and load-shedding policy.",
    "- Data corruption/duplication recovery plan.",
    "- Region-level failure and failover runbook assumptions.",
  ].join("\n"),
};

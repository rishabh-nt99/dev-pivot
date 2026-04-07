export type SdCoverageArea = {
  id: string;
  area: string;
  status: "covered" | "partial" | "missing";
  notes: string;
};

export const SYSTEM_DESIGN_COVERAGE_AREAS: SdCoverageArea[] = [
  {
    id: "cov-distributed-core",
    area: "Distributed systems fundamentals (partitioning, consistency, messaging, caching)",
    status: "covered",
    notes: "Well represented across Kafka, Redis, CAP, sharding, eventual consistency.",
  },
  {
    id: "cov-interview-framework",
    area: "Interview execution framework (requirements -> capacity -> deep dive -> tradeoffs)",
    status: "partial",
    notes: "Topic cards have depth but no explicit reusable interview template.",
  },
  {
    id: "cov-api-data-modeling",
    area: "API/schema design depth (versioning, compatibility, id generation)",
    status: "missing",
    notes: "Needs dedicated topics and concrete rehearsal checklists.",
  },
  {
    id: "cov-reliability-ops",
    area: "Reliability operations (SLO/SLI, error budgets, canary, rollback)",
    status: "partial",
    notes: "Observability exists, but SLO-led operations and release safety are missing.",
  },
  {
    id: "cov-security-compliance",
    area: "Security and compliance architecture",
    status: "missing",
    notes: "No dedicated module on authn/z, secrets, encryption, audit controls.",
  },
  {
    id: "cov-multiregion-recovery",
    area: "Multi-region, RPO/RTO, disaster recovery",
    status: "missing",
    notes: "Only indirectly discussed in CDN/LB; needs explicit architecture card.",
  },
  {
    id: "cov-banking-domain",
    area: "Investment-banking domain systems (OMS/FIX/market data/risk/recon)",
    status: "missing",
    notes: "Critical for target interviews; absent in current system-design library.",
  },
];

import type { Source } from "../services";

export const policyLibrary: Source[] = [
  {
    id: "CMS-MCD",
    kind: "policy",
    title: "Medicare Coverage Database",
    section: "NCD, LCD, and billing article search",
    passage:
      "Authoritative CMS search entry point for national and local Medicare coverage documents. Coverage must be matched to jurisdiction, effective date, and service.",
    relevance: 1,
    strength: "high",
    url: "https://www.cms.gov/medicare-coverage-database/search.aspx",
    retrievedAt: "2026-08-29",
  },
  {
    id: "CMS-IOM-100-04-29",
    kind: "policy",
    title: "Medicare Claims Processing Manual, Chapter 29",
    section: "Appeals of Claims Decisions",
    passage:
      "CMS manual covering appeal eligibility, filing locations, time limits, good-cause extensions, and the Medicare claims appeal process.",
    relevance: 1,
    strength: "high",
    url: "https://www.cms.gov/regulations-and-guidance/guidance/manuals/downloads/clm104c29.pdf",
    retrievedAt: "2026-08-29",
  },
  {
    id: "UHC-COMMERCIAL-POLICIES",
    kind: "policy",
    title: "UnitedHealthcare Commercial Medical & Drug Policies",
    section: "Official provider policy catalog",
    passage:
      "Official catalog of current UnitedHealthcare commercial medical policies, drug policies, and update bulletins. Plan benefits remain controlling.",
    relevance: 1,
    strength: "high",
    url: "https://ams-gateway.uhcprovider.com/en/policies-protocols/commercial-policies/commercial-medical-drug-policies.html",
    retrievedAt: "2026-08-29",
  },
  {
    id: "ANTHEM-MEDICAL-POLICIES",
    kind: "policy",
    title: "Anthem Medical Policies & Clinical UM Guidelines",
    section: "Official provider policy catalog",
    passage:
      "Official Anthem search for medical policies and utilization-management guidelines. Coverage depends on benefit terms, jurisdiction, and effective date.",
    relevance: 1,
    strength: "high",
    url: "https://www.anthem.com/provider/policies/clinical-guidelines/",
    retrievedAt: "2026-08-29",
  },
];

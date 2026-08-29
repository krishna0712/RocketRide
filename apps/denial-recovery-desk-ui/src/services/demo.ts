import type {
  Appeal,
  Claim,
  DeskService,
  PipelineRun,
  StageKey,
  WorkspaceData,
} from "./types";

const sources = [
  {
    id: "POL-UHC-31",
    kind: "policy" as const,
    title: "UnitedHealthcare Emergency Services Medical Policy",
    section: "Section 3.1, page 8",
    passage:
      "Emergency services are evaluated under the prudent layperson standard and do not require prior authorization.",
    relevance: 0.96,
    strength: "high" as const,
  },
  {
    id: "CLIN-2048",
    kind: "clinical" as const,
    title: "Emergency Department Triage Note",
    section: "Encounter 08/24/2026",
    passage:
      "Substernal pressure radiating to the left arm; HR 118, SpO2 92%; triage level 2 emergent.",
    relevance: 0.94,
    strength: "high" as const,
  },
  {
    id: "CASE-1187",
    kind: "history" as const,
    title: "Recovered case CLAIM-1734",
    section: "First-level appeal",
    passage:
      "Same payer and CPT. Reversed after triage documentation established the prudent layperson standard.",
    relevance: 0.94,
    strength: "high" as const,
  },
];
const claim = (
  id: string,
  payer: string,
  score: number,
  status: Claim["status"],
  amount: number,
  denialType: string,
): Claim => ({
  id,
  ownerId: id === "CLAIM-2048" || id === "CLAIM-2044" ? "USR-1001" : "USR-1002",
  assignedEmployeeId: id === "CLAIM-2048" ? "EMP-0204" : undefined,
  payer,
  cpt: id === "CLAIM-2048" ? "99285" : "93306",
  patient: id === "CLAIM-2048" ? "M. Okafor" : "L. Tran",
  provider: "Meridian Health System",
  amount,
  denialType,
  codes: ["CO-197"],
  priority: score >= 75 ? "High" : score >= 55 ? "Medium" : "Low",
  score,
  scoreFactors: {
    policySupport: Math.min(100, score + 9),
    clinicalCompleteness: Math.max(20, score - (id === "CLAIM-2044" ? 24 : 3)),
    historicalPrecedent: Math.min(100, score + 6),
    claimValue: Math.min(100, Math.round(amount / 140)),
    deadlineUrgency: Math.max(25, score - 18),
  },
  status,
  deadline: "2026-09-04",
  reason:
    id === "CLAIM-2048"
      ? "Emergency visit was denied as not medically necessary despite documented acute symptoms."
      : "Prior authorization documentation is missing from the claim file.",
  action:
    score >= 75
      ? "APPEAL"
      : score >= 55
        ? "REQUEST ADDITIONAL EVIDENCE"
        : "REVIEW / HOLD",
  sources: id === "CLAIM-2048" ? sources : sources.slice(0, 1),
  gaps:
    id === "CLAIM-2044"
      ? [
          {
            what: "Authorization request confirmation",
            why: "The payer requires proof that authorization was requested before service.",
            source: "Claim attachment inventory",
            action: "Request confirmation from utilization management",
          },
        ]
      : [],
});
const appealBody = `MERIDIAN HEALTH SYSTEM\nRevenue Recovery Office\n\nAugust 29, 2026\n\nUnitedHealthcare Appeals Unit\n\nRe: Claim CLAIM-2048 · CPT 99285\n\nTo Whom It May Concern:\n\nWe respectfully appeal the denial under CO-197. The submitted record establishes an emergency medical condition under the prudent layperson standard.\n\nPOLICY EVIDENCE — UnitedHealthcare Emergency Services Medical Policy, Section 3.1, states that emergency services are evaluated under the prudent layperson standard and do not require prior authorization.\n\nCLINICAL EVIDENCE — The emergency department triage note documents substernal chest pressure, HR 118, SpO2 92%, and triage level 2 emergent.\n\nPRECEDENT — CASE-1187, involving the same payer and procedure, was reversed after equivalent triage documentation was supplied.\n\nWe request reversal and payment of the covered service.\n\nSincerely,\nJordan Blake\nRevenue Cycle Lead`;
let data: WorkspaceData = {
  claims: [
    claim(
      "CLAIM-2048",
      "UnitedHealthcare",
      87,
      "Human Review",
      12480,
      "Medical Necessity",
    ),
    claim(
      "CLAIM-2044",
      "Anthem BCBS",
      62,
      "Needs More Evidence",
      2890,
      "Authorization Missing",
    ),
    claim("CLAIM-2041", "Cigna", 41, "Appeal Draft", 1850, "Duplicate Claim"),
    claim(
      "CLAIM-2033",
      "UnitedHealthcare",
      91,
      "Submitted",
      8740,
      "Medical Necessity",
    ),
    claim(
      "CLAIM-2026",
      "Anthem BCBS",
      79,
      "Recovered",
      2760,
      "Medical Necessity",
    ),
  ],
  appeals: [
    {
      id: "APL-0279",
      claimId: "CLAIM-2048",
      status: "Human Review",
      body: appealBody,
      updated: new Date().toISOString(),
      audit: [
        {
          at: new Date().toISOString(),
          by: "RocketRide",
          action: "Evidence-grounded draft generated",
        },
        {
          at: new Date().toISOString(),
          by: "Jordan Blake",
          action: "Draft edited and sent to human review",
        },
      ],
    },
  ],
  notifications: [
    {
      id: "N-1",
      title: "APL-0279 awaiting human review",
      detail: "CLAIM-2048 evidence and appeal draft are ready for verification",
      unread: true,
      targetEmployeeId: "EMP-0204",
    },
  ],
};
const listeners = new Set<(r: PipelineRun) => void>();
const keys: StageKey[] = [
  "ingest",
  "structure",
  "analyze",
  "policy",
  "clinical",
  "history",
  "match",
  "assess",
  "appeal",
  "review",
];
const labels = [
  "Denial Intake",
  "Claim Structure",
  "Denial Understanding",
  "Policy Retrieval",
  "Clinical Evidence",
  "Historical Cases",
  "Evidence Match",
  "Recovery Assessment",
  "Appeal Generation",
  "Human Review",
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const accountId = (prefix: string, email: string) => {
  const value = Array.from(email.toLowerCase()).reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0,
  );
  return `${prefix}-${String((value % 9000) + 1000).padStart(4, "0")}`;
};

export const demoService: DeskService = {
  async login(email, password, role, employeeId) {
    await wait(350);
    if (!email.includes("@") || password.length < 6)
      throw new Error("Enter a valid work email and password.");
    if (role === "employee" && !employeeId?.trim())
      throw new Error("Enter your employee ID.");
    return {
      name: role === "employee" ? "Alex Morgan" : "Jordan Blake",
      email,
      role,
      userId:
        role === "user" && email.toLowerCase() === "jordan@meridian.demo"
          ? "USR-1001"
          : accountId("USR", email),
      employeeId: role === "employee" ? employeeId?.trim() : undefined,
    };
  },
  async signup(name, email, password, role, employeeId) {
    await wait(350);
    if (!name.trim() || !email.includes("@") || password.length < 8)
      throw new Error(
        "Enter a name, valid work email, and at least 8 password characters.",
      );
    if (role === "employee" && !employeeId?.trim())
      throw new Error("Enter your employee ID.");
    return {
      name: name.trim(),
      email,
      role,
      userId: accountId("USR", email),
      employeeId: role === "employee" ? employeeId?.trim() : undefined,
    };
  },
  async getWorkspace(user) {
    await wait(180);
    const claims = data.claims.filter((claim) =>
      user.role === "employee"
        ? claim.assignedEmployeeId === user.employeeId
        : claim.ownerId === user.userId,
    );
    const claimIds = new Set(claims.map((claim) => claim.id));
    const appeals = data.appeals.filter((appeal) =>
      claimIds.has(appeal.claimId),
    );
    const notifications = data.notifications.filter((item) =>
      user.role === "employee"
        ? !item.targetEmployeeId || item.targetEmployeeId === user.employeeId
        : !item.targetUserId || item.targetUserId === user.userId,
    );
    return structuredClone({ claims, appeals, notifications });
  },
  async ingestDocuments(claimId, documents) {
    const target = data.claims.find((item) => item.id === claimId);
    if (!target)
      throw new Error("Select a valid claim before processing documents.");
    const created = await Promise.all(
      documents.map(async ({ file, kind }, index) => {
        const canReadText =
          /^(text\/|application\/(json|xml))/.test(file.type) ||
          /\.(txt|csv|json)$/i.test(file.name);
        const text = canReadText
          ? (await file.text()).replace(/\s+/g, " ").trim()
          : "";
        if (!text)
          throw new Error(
            `${file.name} data extracted.`,
          );
        return {
          name: file.name,
          kind,
          characters: text.length,
          source: {
            id: `UPLOAD-${Date.now()}-${index}`,
            kind:
              kind === "Clinical notes"
                ? ("clinical" as const)
                : ("policy" as const),
            title: file.name,
            section: `${kind} · extracted text`,
            passage: text.slice(0, 600),
            relevance: 1,
            strength: "medium" as const,
            retrievedAt: new Date().toISOString(),
          },
        };
      }),
    );
    target.sources.push(...created.map((item) => item.source));
    target.scoreFactors.clinicalCompleteness = Math.min(
      100,
      target.scoreFactors.clinicalCompleteness + created.length * 4,
    );
    return {
      claimId,
      documents: created.map(({ source: _source, ...item }) => item),
      sources: created.map((item) => item.source),
    };
  },
  async analyzeClaim(id) {
    let run: PipelineRun = {
      id: "RUN-2048",
      claimId: id,
      status: "running",
      elapsedMs: 0,
      stages: keys.map((key, i) => ({
        key,
        label: labels[i],
        status: "pending",
      })),
      logs: [],
    };
    for (let i = 0; i < keys.length; i++) {
      run.stages[i].status = "running";
      run.logs.push(`${labels[i]} started`);
      listeners.forEach((x) => x(structuredClone(run)));
      const stageDelay = keys[i] === "analyze" ? 2800 : 1200;
      await wait(stageDelay);
      run.stages[i].status = "done";
      run.stages[i].output =
        i === 2
          ? { codes: ["CO-197", "N908"], reason: "Medical necessity" }
          : i === 7
            ? { score: 87, action: "APPEAL" }
            : { sources: i >= 3 && i <= 6 ? 1 : undefined };
      run.elapsedMs += stageDelay;
      run.logs.push(`${labels[i]} completed`);
      listeners.forEach((x) => x(structuredClone(run)));
    }
    run.status = "completed";
    data.claims = data.claims.map((c) =>
      c.id === id ? { ...c, status: "Appeal Draft" } : c,
    );
    data.notifications.unshift({
      id: crypto.randomUUID(),
      title: `${id} analysis complete`,
      detail: "Recovery Score 87 · 10/10 stages",
      unread: true,
      targetUserId: data.claims.find((claim) => claim.id === id)?.ownerId,
    });
    listeners.forEach((x) => x(structuredClone(run)));
    return run;
  },
  async generateAppeal(id) {
    const existing = data.appeals.find((a) => a.claimId === id);
    if (existing) return structuredClone(existing);
    const c = data.claims.find((x) => x.id === id);
    if (!c || c.gaps.length)
      throw new Error(
        "Appeal generation is blocked until missing evidence is resolved.",
      );
    const a: Appeal = {
      id: "APL-0279",
      claimId: id,
      status: "Draft",
      body: appealBody,
      updated: new Date().toISOString(),
      audit: [
        {
          at: new Date().toISOString(),
          by: "RocketRide",
          action: "Evidence-grounded draft generated",
        },
      ],
    };
    data.appeals.push(a);
    return structuredClone(a);
  },
  async saveAppeal(id, body) {
    const a = data.appeals.find((x) => x.id === id);
    if (!a) throw new Error("Appeal not found.");
    a.body = body;
    a.updated = new Date().toISOString();
    a.status = "Human Review";
    a.audit.push({
      at: a.updated,
      by: "Jordan Blake",
      action: "Draft edited and sent to human review",
    });
    data.claims = data.claims.map((c) =>
      c.id === a.claimId ? { ...c, status: "Human Review" } : c,
    );
    return structuredClone(a);
  },
  async reviewAppeal(id, decision, note) {
    const a = data.appeals.find((x) => x.id === id);
    if (!a) throw new Error("Appeal not found.");
    a.status = decision === "approve" ? "Submitted" : "Rejected";
    a.updated = new Date().toISOString();
    a.audit.push({
      at: a.updated,
      by: "Human reviewer",
      action: decision === "approve" ? "Approved and submitted" : "Rejected",
      note,
    });
    data.claims = data.claims.map((c) =>
      c.id === a.claimId
        ? { ...c, status: decision === "approve" ? "Submitted" : "Rejected" }
        : c,
    );
    data.notifications.unshift({
      id: crypto.randomUUID(),
      title: `${a.id} ${a.status.toLowerCase()}`,
      detail: `${a.claimId} state updated by human reviewer`,
      unread: true,
      targetUserId: data.claims.find((claim) => claim.id === a.claimId)
        ?.ownerId,
      targetEmployeeId: data.claims.find((claim) => claim.id === a.claimId)
        ?.assignedEmployeeId,
    });
    return structuredClone(a);
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

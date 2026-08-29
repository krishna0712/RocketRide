import { z } from "zod";

export const deskUserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["user", "employee"]),
  userId: z.string(),
  employeeId: z.string().optional(),
});

const source = z.object({
  id: z.string(),
  kind: z.enum(["policy", "clinical", "history"]),
  title: z.string(),
  section: z.string(),
  passage: z.string(),
  relevance: z.number(),
  strength: z.enum(["high", "medium", "low"]),
  url: z.string().url().optional(),
  retrievedAt: z.string().optional(),
});
const gap = z.object({
  what: z.string(),
  why: z.string(),
  source: z.string(),
  action: z.string(),
});
export const claimSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  assignedEmployeeId: z.string().optional(),
  payer: z.string(),
  cpt: z.string(),
  patient: z.string(),
  provider: z.string(),
  amount: z.number(),
  denialType: z.string(),
  codes: z.array(z.string()),
  priority: z.enum(["High", "Medium", "Low"]),
  score: z.number().min(0).max(100),
  scoreFactors: z.object({
    policySupport: z.number().min(0).max(100),
    clinicalCompleteness: z.number().min(0).max(100),
    historicalPrecedent: z.number().min(0).max(100),
    claimValue: z.number().min(0).max(100),
    deadlineUrgency: z.number().min(0).max(100),
  }),
  status: z.enum([
    "AI Analysis",
    "Needs More Evidence",
    "Appeal Draft",
    "Human Review",
    "Submitted",
    "Recovered",
    "Rejected",
  ]),
  deadline: z.string(),
  reason: z.string(),
  action: z.enum(["APPEAL", "REQUEST ADDITIONAL EVIDENCE", "REVIEW / HOLD"]),
  sources: z.array(source),
  gaps: z.array(gap),
});
export const appealSchema = z.object({
  id: z.string(),
  claimId: z.string(),
  status: z.enum([
    "Draft",
    "Human Review",
    "Approved",
    "Rejected",
    "Submitted",
  ]),
  body: z.string(),
  updated: z.string(),
  audit: z.array(
    z.object({
      at: z.string(),
      by: z.string(),
      action: z.string(),
      note: z.string().optional(),
    }),
  ),
});
export const workspaceSchema = z.object({
  claims: z.array(claimSchema),
  appeals: z.array(appealSchema),
  notifications: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      detail: z.string(),
      unread: z.boolean(),
      targetUserId: z.string().optional(),
      targetEmployeeId: z.string().optional(),
    }),
  ),
});
export const pipelineSchema = z.object({
  id: z.string(),
  claimId: z.string(),
  status: z.enum(["running", "completed", "failed"]),
  elapsedMs: z.number(),
  stages: z.array(
    z.object({
      key: z.enum([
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
      ]),
      label: z.string(),
      status: z.enum(["pending", "running", "done", "failed"]),
      output: z.unknown().optional(),
    }),
  ),
  logs: z.array(z.string()),
});

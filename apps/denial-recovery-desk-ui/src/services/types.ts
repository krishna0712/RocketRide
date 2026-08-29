export type Priority = "High" | "Medium" | "Low";
export type ClaimStatus =
  | "AI Analysis"
  | "Needs More Evidence"
  | "Appeal Draft"
  | "Human Review"
  | "Submitted"
  | "Recovered"
  | "Rejected";
export type StageKey =
  | "ingest"
  | "structure"
  | "analyze"
  | "policy"
  | "clinical"
  | "history"
  | "match"
  | "assess"
  | "appeal"
  | "review";

export interface Source {
  id: string;
  kind: "policy" | "clinical" | "history";
  title: string;
  section: string;
  passage: string;
  relevance: number;
  strength: "high" | "medium" | "low";
  url?: string;
  retrievedAt?: string;
}
export interface ScoreFactors {
  policySupport: number;
  clinicalCompleteness: number;
  historicalPrecedent: number;
  claimValue: number;
  deadlineUrgency: number;
}
export interface Gap {
  what: string;
  why: string;
  source: string;
  action: string;
}
export interface Claim {
  id: string;
  ownerId: string;
  assignedEmployeeId?: string;
  payer: string;
  cpt: string;
  patient: string;
  provider: string;
  amount: number;
  denialType: string;
  codes: string[];
  priority: Priority;
  score: number;
  scoreFactors: ScoreFactors;
  status: ClaimStatus;
  deadline: string;
  reason: string;
  action: "APPEAL" | "REQUEST ADDITIONAL EVIDENCE" | "REVIEW / HOLD";
  sources: Source[];
  gaps: Gap[];
}
export interface Appeal {
  id: string;
  claimId: string;
  status: "Draft" | "Human Review" | "Approved" | "Rejected" | "Submitted";
  body: string;
  updated: string;
  audit: { at: string; by: string; action: string; note?: string }[];
}
export interface PipelineStage {
  key: StageKey;
  label: string;
  status: "pending" | "running" | "done" | "failed";
  output?: unknown;
}
export interface PipelineRun {
  id: string;
  claimId: string;
  status: "running" | "completed" | "failed";
  elapsedMs: number;
  stages: PipelineStage[];
  logs: string[];
}
export interface Notification {
  id: string;
  title: string;
  detail: string;
  unread: boolean;
  targetUserId?: string;
  targetEmployeeId?: string;
}
export type UserRole = "user" | "employee";
export interface DeskUser {
  name: string;
  email: string;
  role: UserRole;
  userId: string;
  employeeId?: string;
}
export interface WorkspaceData {
  claims: Claim[];
  appeals: Appeal[];
  notifications: Notification[];
}
export interface DocumentIngestResult {
  claimId: string;
  documents: { name: string; kind: string; characters: number }[];
  sources: Source[];
}
export interface DeskService {
  login(
    email: string,
    password: string,
    role: UserRole,
    employeeId?: string,
  ): Promise<DeskUser>;
  signup(
    name: string,
    email: string,
    password: string,
    role: UserRole,
    employeeId?: string,
  ): Promise<DeskUser>;
  getWorkspace(user: DeskUser): Promise<WorkspaceData>;
  ingestDocuments(
    claimId: string,
    documents: { file: File; kind: string }[],
  ): Promise<DocumentIngestResult>;
  analyzeClaim(id: string): Promise<PipelineRun>;
  generateAppeal(id: string): Promise<Appeal>;
  saveAppeal(id: string, body: string): Promise<Appeal>;
  reviewAppeal(
    id: string,
    decision: "approve" | "reject",
    note?: string,
  ): Promise<Appeal>;
  subscribe(onEvent: (run: PipelineRun) => void): () => void;
}

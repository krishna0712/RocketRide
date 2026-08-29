import {
  appealSchema,
  deskUserSchema,
  pipelineSchema,
  workspaceSchema,
} from "./schemas";
import type { DeskService, DeskUser, PipelineRun, StageKey } from "./types";

const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
let currentRun: PipelineRun | null = null;
async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${base}${path}`, {
    credentials: "include",
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as {
      detail?: string;
      message?: string;
    } | null;
    throw new Error(
      problem?.detail ||
        problem?.message ||
        `The service returned ${response.status}. Please retry.`,
    );
  }
  return response.json();
}
export const liveService: DeskService = {
  async login(email, password, role, employeeId) {
    return deskUserSchema.parse(
      await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, role, employeeId }),
      }),
    );
  },
  async signup(name, email, password, role, employeeId) {
    return deskUserSchema.parse(
      await request("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role, employeeId }),
      }),
    );
  },
  async getWorkspace(_user: DeskUser) {
    // The live API must derive identity from the authenticated session and
    // enforce claim ownership server-side; the client identity is never trusted.
    const [claims, appeals, notifications] = await Promise.all([
      request("/api/claims"),
      request("/api/appeals"),
      request("/api/notifications"),
    ]);
    return workspaceSchema.parse({
      claims: claims.items ?? claims,
      appeals: appeals.items ?? appeals,
      notifications: notifications.items ?? notifications,
    });
  },
  async ingestDocuments(claimId, documents) {
    const form = new FormData();
    form.append("claimId", claimId);
    documents.forEach(({ file, kind }) => {
      form.append("files", file);
      form.append("kinds", kind);
    });
    const response = await fetch(`${base}/api/claims/${claimId}/documents`, {
      method: "POST",
      body: form,
      credentials: "include",
    });
    if (!response.ok) {
      const problem = (await response.json().catch(() => null)) as {
        detail?: string;
      } | null;
      throw new Error(
        problem?.detail || `Document extraction failed (${response.status}).`,
      );
    }
    return response.json();
  },
  async analyzeClaim(id) {
    await request(`/api/claims/${id}/analyze`, { method: "POST" });
    currentRun = pipelineSchema.parse(
      await request(`/api/claims/${id}/pipeline`),
    );
    return currentRun;
  },
  async generateAppeal(id) {
    return appealSchema.parse(
      await request(`/api/claims/${id}/appeal`, { method: "POST" }),
    );
  },
  async saveAppeal(id, body) {
    return appealSchema.parse(
      await request(`/api/claims/${id}/appeal`, {
        method: "PATCH",
        body: JSON.stringify({ body }),
      }),
    );
  },
  async reviewAppeal(id, decision, note) {
    return appealSchema.parse(
      await request(
        `/api/claims/${id}/appeal/${decision === "approve" ? "approve" : "reject"}`,
        { method: "POST", body: JSON.stringify({ note }) },
      ),
    );
  },
  subscribe(fn) {
    if (import.meta.env.VITE_WS_ENABLED === "false") return () => {};
    const es = new EventSource(`${base}/api/events`, { withCredentials: true });
    es.onmessage = (e) => {
      try {
        const payload: unknown = JSON.parse(e.data);
        const snapshot = pipelineSchema.safeParse(payload);
        if (snapshot.success) {
          currentRun = snapshot.data;
          fn(snapshot.data);
          return;
        }
        if (!currentRun || !payload || typeof payload !== "object") return;
        const event = payload as {
          type?: string;
          runId?: string;
          stage?: StageKey;
          output?: unknown;
          error?: string;
          elapsedMs?: number;
        };
        if (event.runId && event.runId !== currentRun.id) return;
        const stage = event.stage
          ? currentRun.stages.find((item) => item.key === event.stage)
          : undefined;
        if (event.type === "stage_started" && stage) stage.status = "running";
        if (event.type === "stage_completed" && stage) {
          stage.status = "done";
          stage.output = event.output;
        }
        if (event.type === "stage_failed" && stage) {
          stage.status = "failed";
          currentRun.status = "failed";
          currentRun.logs.push(event.error || `${stage.label} failed`);
        }
        if (event.type === "run_completed") {
          currentRun.status = "completed";
          currentRun.elapsedMs = event.elapsedMs || currentRun.elapsedMs;
        }
        if (event.type === "run_failed") {
          currentRun.status = "failed";
          currentRun.logs.push(event.error || "Pipeline run failed");
        }
        fn(structuredClone(currentRun));
      } catch {
        /* Ignore unrelated typed events. */
      }
    };
    return () => es.close();
  },
};

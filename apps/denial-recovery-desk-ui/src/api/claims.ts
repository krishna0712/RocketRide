export type Priority = 'High' | 'Medium' | 'Low';

export interface ClaimRow {
  id: string; insurer: string; denial: string; amount: number; recovery: number;
  deadline: string; daysRemaining: number; priority: Priority;
}

export interface RecoveryResult {
  claim: Record<string, unknown>;
  denial: Record<string, unknown>;
  recovery_assessment: { total_score?: number; score?: number; confidence?: string };
  recommended_action: string | { action?: string; reasoning?: string };
  appeal: { generated?: boolean; appeal_letter?: string; body?: string };
  deadline: { days_remaining?: number; status?: string; appeal_deadline?: string };
  human_review: { required?: boolean; routed_to?: string; reason?: string };
}

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const evidenceDocuments = [
  { title: 'Medicare Claims Processing Manual — Chapter 29', type: 'Appeals Manual', meta: 'CMS · Appeals of Claims Decisions · Rev. 12423', date: 'December 2023', url: `${API_URL}/evidence-files/CMS-Medicare-Claims-Processing-Manual-Ch29-Appeals.pdf` },
  { title: 'Medicare Parts A & B Appeals Process', type: 'CMS Booklet', meta: 'MLN006562 · Five levels of appeal', date: 'September 2025', url: `${API_URL}/evidence-files/CMS-Medicare-Parts-A-B-Appeals-Process.pdf` },
  { title: 'Interoperability & Prior Authorization Final Rule', type: 'Rule Fact Sheet', meta: 'CMS-0057-F · Payer requirements', date: 'January 2024', url: `${API_URL}/evidence-files/CMS-Prior-Authorization-Final-Rule-Fact-Sheet.pdf` },
  { title: 'Prior Authorization API Workflow', type: 'Workflow', meta: 'CMS-0057-F · Request and decision flow', date: 'January 2024', url: `${API_URL}/evidence-files/CMS-Prior-Authorization-API-Workflow.pdf` },
] as const;

export const claims: ClaimRow[] = [
  { id: 'CLM-1001', insurer: 'ABC Insurance', denial: 'Prior Authorization', amount: 200000, recovery: 98, deadline: 'Sep 09', daysRemaining: 13, priority: 'High' },
  { id: 'CLM-1023', insurer: 'Nova Health', denial: 'Medical Necessity', amount: 420000, recovery: 86, deadline: 'Aug 29', daysRemaining: 2, priority: 'High' },
  { id: 'CLM-1098', insurer: 'ABC Insurance', denial: 'Documentation', amount: 180000, recovery: 74, deadline: 'Sep 03', daysRemaining: 7, priority: 'Medium' },
  { id: 'CLM-1132', insurer: 'Meridian Care', denial: 'Coding', amount: 310000, recovery: 61, deadline: 'Sep 15', daysRemaining: 19, priority: 'Low' },
  { id: 'CLM-1144', insurer: 'Nova Health', denial: 'Eligibility', amount: 94000, recovery: 39, deadline: 'Sep 22', daysRemaining: 26, priority: 'Low' },
];

const demoResult: RecoveryResult = {
  claim: { claim_id: 'CLM-1001', insurer: 'ABC Insurance', procedure: 'Emergency Surgery', diagnosis: 'Not disclosed in synthetic demo', claim_amount: 200000, date_of_service: '2026-08-01' },
  denial: { code: 'PA-001', reason: 'Prior Authorization Missing', category: 'Prior Authorization', denial_date: '2026-08-10' },
  recovery_assessment: { total_score: 98, confidence: 'High' },
  recommended_action: { action: 'Appeal Recommended', reasoning: 'Strong policy support, complete clinical evidence, and two closely matched successful appeals.' },
  appeal: { generated: true, appeal_letter: 'We respectfully appeal denial PA-001 for claim CLM-1001. Policy ABC-PA-2026 exempts emergency stabilization procedures from prior authorization when encounter and procedure notes are included. The attached synthetic clinical record documents emergency treatment and risk from delay.' },
  deadline: { days_remaining: 13, status: 'yellow', appeal_deadline: '2026-09-09' },
  human_review: { required: true, routed_to: 'clinician', reason: 'Clinical emergency documentation requires qualified review before submission.' },
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 60000);
  try {
    const isForm = init?.body instanceof FormData;
    const response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal, headers: { ...(isForm ? {} : { 'Content-Type': 'application/json' }), ...init?.headers } });
    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { detail?: string };
      if (response.status === 429) throw new Error(body.detail || 'Gemini quota is temporarily exhausted. Please retry later.');
      throw new Error(response.status === 422 ? 'Please check the claim details and try again.' : body.detail || 'Unable to connect to the Denial Recovery pipeline.');
    }
    return await response.json() as T;
  } finally { window.clearTimeout(timer); }
}

export async function analyzeClaim(payload: Record<string, unknown>, files: File[] = []): Promise<RecoveryResult> {
  if (DEMO_MODE) { await new Promise(resolve => setTimeout(resolve, 2200)); return demoResult; }
  if (files.length) {
    const form = new FormData();
    files.forEach(file => form.append('files', file));
    await request('/claims/ingest', { method: 'POST', body: form });
  }
  const raw = await request<Record<string, unknown>>('/claims/analyze', { method: 'POST', body: JSON.stringify({ claim_id: payload.claim_id || 'NEW-CLAIM', payload }) });
  const values = raw.denial_recovery_result;
  return (Array.isArray(values) ? values.find(v => typeof v === 'object') : raw) as RecoveryResult;
}

export const getDemoResult = () => demoResult;

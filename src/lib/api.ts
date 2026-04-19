import type { Scenario } from "@/data/types";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export interface FeedbackFormRecord {
  slug: string;
  title: string;
  link: string;
  qrUrl: string;
  scenarioTitle?: string;
  cmd?: string;
  direction?: string;
  scenarioId?: string;
  updatedAt?: string;
}

export interface FeedbackResponsePayload {
  name: string;
  rating: number;
  comment: string;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `API error: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function fetchRemoteScenarios() {
  const response = await fetch(`${API_BASE}/scenarios`, {
    headers: { Accept: "application/json" },
  });
  return parseResponse<Scenario[]>(response);
}

export async function saveRemoteScenario(scenario: Scenario) {
  const response = await fetch(`${API_BASE}/scenarios`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(scenario),
  });

  return parseResponse<Scenario>(response);
}

export async function upsertRemoteFeedbackForm(form: FeedbackFormRecord) {
  const response = await fetch(`${API_BASE}/forms/upsert`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(form),
  });

  return parseResponse<FeedbackFormRecord>(response);
}

export async function fetchRemoteFeedbackForm(slug: string) {
  const response = await fetch(`${API_BASE}/forms/${slug}`, {
    headers: { Accept: "application/json" },
  });
  return parseResponse<FeedbackFormRecord & { responses: number }>(response);
}

export async function submitRemoteFeedbackResponse(slug: string, payload: FeedbackResponsePayload) {
  const response = await fetch(`${API_BASE}/forms/${slug}/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse<{ ok: true }>(response);
}

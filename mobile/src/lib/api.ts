/**
 * GuideOne API client (Phase 0).
 *
 * 시험 후엔 RepoProvider 의 Http* 구현이 이 모듈을 사용. 지금은 Home 의
 * backend health pill 만 의존.
 */

const DEFAULT_API_URL = 'http://localhost:8000/api/v1';

export const API_URL =
  (process.env.EXPO_PUBLIC_API_URL as string | undefined) ?? DEFAULT_API_URL;

export interface HealthResponse {
  status: 'ok';
  version: string;
  phase: string;
  seed: { guideline: string; cards: number; insurance_cards: number };
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new ApiError(res.status, `${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(timeoutMs = 3000): Promise<HealthResponse> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await request<HealthResponse>('/health', { signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

export async function fetchCard(cardId: string) {
  return request<{ card: unknown; guideline: unknown }>(`/cards/${cardId}`);
}

export async function fetchInsurance(code: string) {
  return request<{ insurance_card: unknown }>(`/insurance/${code}`);
}

import type {
  HealthResponse,
  DatabaseHealthResponse,
} from "@/types/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000/api/v1";

async function request<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

export const api = {
  health: {
    backend: () => request<HealthResponse>("/health"),

    database: () =>
      request<DatabaseHealthResponse>("/health/database"),
  },
};
import type {
  HistoryFilters,
  HistoryResponse,
  WorkspaceStats,
} from "@/types/workspace";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1"
).replace(/\/$/, "");

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}).`);
  }
  return response.json() as Promise<T>;
}

export const workspaceApi = {
  stats(): Promise<WorkspaceStats> {
    return request("/dashboard/stats");
  },

  history(filters: HistoryFilters = {}): Promise<HistoryResponse> {
    const params = new URLSearchParams({
      include_archived: String(filters.includeArchived ?? true),
      sort: filters.sort ?? "newest",
      limit: String(filters.limit ?? 25),
      offset: String(filters.offset ?? 0),
    });
    if (filters.search?.trim()) params.set("search", filters.search.trim());
    if (filters.source) params.set("source", filters.source);
    return request(`/history?${params.toString()}`);
  },
};

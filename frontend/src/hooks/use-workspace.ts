"use client";

import { useQuery } from "@tanstack/react-query";

import { workspaceApi } from "@/lib/workspace-api";
import type { HistoryFilters } from "@/types/workspace";

export function useWorkspaceStats() {
  return useQuery({
    queryKey: ["documents", "workspace", "stats"],
    queryFn: workspaceApi.stats,
  });
}

export function useWorkspaceHistory(filters: HistoryFilters = {}) {
  return useQuery({
    queryKey: ["documents", "workspace", "history", filters],
    queryFn: () => workspaceApi.history(filters),
  });
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useSystemHealth() {
  const backend = useQuery({
    queryKey: ["health", "backend"],
    queryFn: api.health.backend,
    refetchInterval: 30_000,
  });

  const database = useQuery({
    queryKey: ["health", "database"],
    queryFn: api.health.database,
    refetchInterval: 30_000,
  });

  return {
    backend,
    database,
  };
}
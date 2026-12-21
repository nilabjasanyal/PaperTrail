"use client";

import {
  Activity,
  CircleCheck,
  CircleX,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useSystemHealth } from "@/hooks/use-system-health";

type HealthStatus = "loading" | "healthy" | "error";

function StatusRow({
  name,
  description,
  status,
}: {
  name: string;
  description: string;
  status: HealthStatus;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium">{name}</p>

        <p className="mt-1 text-xs text-muted">
          {description}
        </p>
      </div>

      {status === "loading" ? (
        <div className="flex items-center gap-2 text-xs text-muted">
          <LoaderCircle size={16} className="animate-spin" />
          Checking
        </div>
      ) : status === "healthy" ? (
        <div className="flex items-center gap-2 text-xs font-medium text-success">
          <CircleCheck size={16} />
          Operational
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs font-medium text-danger">
          <CircleX size={16} />
          Unavailable
        </div>
      )}
    </div>
  );
}

export function SystemHealth() {
  const { backend, database } = useSystemHealth();

  const backendStatus: HealthStatus =
    backend.isPending
      ? "loading"
      : backend.isError ||
          backend.data?.status !== "healthy"
        ? "error"
        : "healthy";

  const databaseStatus: HealthStatus =
    database.isPending
      ? "loading"
      : database.isError ||
          database.data?.status !== "healthy"
        ? "error"
        : "healthy";

  const isRefreshing =
    backend.isFetching || database.isFetching;

  function refresh() {
    void backend.refetch();
    void database.refetch();
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={20} className="text-primary" />

          <h2 className="font-semibold">
            System health
          </h2>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={isRefreshing}
          aria-label="Refresh system health"
          className="rounded-lg p-2 text-muted hover:bg-background disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="mt-3 divide-y divide-border">
        <StatusRow
          name="Backend API"
          description="FastAPI application server"
          status={backendStatus}
        />

        <StatusRow
          name="PostgreSQL"
          description="Primary application database"
          status={databaseStatus}
        />
      </div>

      <p className="mt-3 text-xs text-muted">
        Automatically checked every 30 seconds
        while the dashboard is active.
      </p>
    </section>
  );
}
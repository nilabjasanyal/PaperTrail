"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
  Files,
  FileUp,
  GitPullRequest,
  History,
  Inbox,
  LoaderCircle,
  Mic,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import { SystemHealth } from "@/components/dashboard/system-health";
import { DocumentPreview } from "@/components/documents/document-preview";
import {
  formatHistoryDate,
  HistoryEntryLabel,
} from "@/components/documents/history-entry-label";
import { useWorkspaceHistory, useWorkspaceStats } from "@/hooks/use-workspace";
import type { HistoryEntry } from "@/types/workspace";

export default function OverviewPage() {
  const stats = useWorkspaceStats();
  const recent = useWorkspaceHistory({ limit: 5 });
  const [selected, setSelected] = useState<HistoryEntry | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="mt-2 text-muted">Manage your evolving organizational knowledge.</p>
      </div>

      <section className="space-y-3">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Active documents"
            value={stats.data?.active_documents ?? "—"}
            description="Available for editing"
            icon={Files}
          />
          <StatCard
            title="Archived documents"
            value={stats.data?.archived_documents ?? "—"}
            description="Preserved and read-only"
            icon={Archive}
          />
          <StatCard
            title="Saved versions"
            value={stats.data?.total_versions ?? "—"}
            description="Across active and archived documents"
            icon={History}
          />
          <StatCard
            title="Restored versions"
            value={stats.data?.restored_versions ?? "—"}
            description="Versions created by restoration"
            icon={RotateCcw}
          />
        </div>
        {stats.isPending && <p role="status" className="text-xs text-muted">Loading statistics...</p>}
        {stats.isError && (
          <div role="alert" className="flex items-center gap-3 text-sm text-danger">
            Unable to refresh dashboard statistics.
            <button type="button" className="underline" onClick={() => void stats.refetch()}>Retry</button>
          </div>
        )}
      </section>

      {/* Quick actions */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">
          Quick actions
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/documents"
            className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:border-primary"
          >
            <div className="rounded-xl bg-primary-light p-4">
              <FileUp size={24} className="text-primary" />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold">
                Manage documents
              </h3>

              <p className="mt-1 text-sm text-muted">
                Build your knowledge base.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-muted group-hover:text-primary"
            />
          </Link>

          <Link
            href="/meetings"
            className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:border-primary"
          >
            <div className="rounded-xl bg-primary-light p-4">
              <Mic size={24} className="text-primary" />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold">
                Manage meetings
              </h3>

              <p className="mt-1 text-sm text-muted">
                Capture decisions from conversations.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-muted group-hover:text-primary"
            />
          </Link>
        </div>
      </section>


      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-border bg-surface p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Recent activity</h2>
            <Link href="/history" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View history <ArrowRight size={15} />
            </Link>
          </div>
          {recent.isPending ? (
            <div className="flex min-h-56 items-center justify-center gap-2 text-muted">
              <LoaderCircle size={20} className="animate-spin" /> Loading activity...
            </div>
          ) : recent.isError ? (
            <div className="space-y-3 py-12 text-center" role="alert">
              <p className="text-sm text-danger">Unable to load recent activity.</p>
              <button type="button" className="rounded-lg border border-border px-4 py-2 text-sm" onClick={() => void recent.refetch()}>Retry</button>
            </div>
          ) : recent.data?.items.length ? (
            <ul className="mt-4 divide-y divide-border">
              {recent.data.items.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="flex w-full items-start gap-3 rounded-lg py-4 text-left hover:bg-background/60"
                    onClick={() => setSelected(entry)}
                    aria-label={`View ${entry.document_title}, version ${entry.version_number}`}
                  >
                    <div className="rounded-lg bg-primary-light p-2.5">
                      <History size={18} className="text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-words text-sm font-medium">{entry.document_title}</p>
                        <span className="text-xs text-muted">v{entry.version_number}</span>
                        <HistoryEntryLabel entry={entry} />
                        {entry.is_archived && <span className="text-xs text-muted">Archived</span>}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">{entry.change_summary || "No change summary"}</p>
                      <p className="mt-1 text-xs text-muted">{formatHistoryDate(entry.created_at)}</p>
                    </div>
                    <ArrowRight size={16} className="mt-2 shrink-0 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
              <div className="rounded-full bg-background p-4"><Inbox size={30} className="text-muted" /></div>
              <p className="text-sm font-medium">No document activity yet</p>
              <Link href="/documents" className="text-sm text-primary hover:underline">Upload your first document</Link>
            </div>
          )}
        </section>

        <SystemHealth />
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Upcoming modules</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Meetings" value="—" description="Meeting module pending" icon={Mic} />
          <StatCard title="Pending changes" value="—" description="Change detection pending" icon={GitPullRequest} />
          <StatCard title="Compliance alerts" value="—" description="Compliance engine pending" icon={ShieldAlert} />
        </div>
      </section>

      {selected && (
        <DocumentPreview
          key={selected.id}
          documentId={selected.document_id}
          initialVersion={selected.version_number}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, History, LoaderCircle, Search } from "lucide-react";

import { DocumentPreview } from "@/components/documents/document-preview";
import {
  formatHistoryDate,
  HistoryEntryLabel,
} from "@/components/documents/history-entry-label";
import { useWorkspaceHistory } from "@/hooks/use-workspace";
import type { VersionSource } from "@/types/document";
import type { HistoryEntry, HistorySort } from "@/types/workspace";

const PAGE_SIZE = 25;

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const [source, setSource] = useState<VersionSource | "all">("all");
  const [includeArchived, setIncludeArchived] = useState(true);
  const [sort, setSort] = useState<HistorySort>("newest");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<HistoryEntry | null>(null);

  const history = useWorkspaceHistory({
    search,
    source: source === "all" ? undefined : source,
    includeArchived,
    sort,
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  });
  const result = history.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Version history</h1>
        <p className="mt-2 text-muted">
          Browse every saved version across your documents.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-end gap-3 border-b border-border p-5">
          <label className="min-w-52 flex-1 space-y-1">
            <span className="text-xs font-medium text-muted">Search history</span>
            <div className="relative">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                maxLength={255}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(0);
                }}
                placeholder="Document name or change summary"
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-muted">Source</span>
            <select
              value={source}
              onChange={(event) => {
                setSource(event.target.value as VersionSource | "all");
                setPage(0);
              }}
              className="block rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="all">All sources</option>
              <option value="upload">Uploads</option>
              <option value="manual">Manual edits</option>
              <option value="ai">AI updates</option>
              <option value="restore">Restorations</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-muted">Sort by</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as HistorySort);
                setPage(0);
              }}
              className="block rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <label className="flex items-center gap-2 py-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(event) => {
                setIncludeArchived(event.target.checked);
                setPage(0);
              }}
              className="accent-primary"
            />
            Include archived
          </label>
        </div>

        {history.isPending ? (
          <div className="flex items-center justify-center gap-2 py-20 text-muted">
            <LoaderCircle size={20} className="animate-spin" />
            Loading version history...
          </div>
        ) : history.isError ? (
          <div role="alert" className="space-y-3 p-8 text-center">
            <p className="text-sm text-danger">Unable to load version history. {history.error.message}</p>
            <button type="button" onClick={() => void history.refetch()} className="rounded-lg border border-border px-4 py-2 text-sm">
              Retry
            </button>
          </div>
        ) : result && result.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Document</th>
                  <th scope="col" className="px-4 py-3 font-medium">Version</th>
                  <th scope="col" className="px-4 py-3 font-medium">Source</th>
                  <th scope="col" className="px-4 py-3 font-medium">Change summary</th>
                  <th scope="col" className="px-4 py-3 font-medium">Created</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.items.map((entry) => (
                  <tr key={entry.id} className="hover:bg-background/50">
                    <td className="min-w-44 px-5 py-4">
                      <p className="break-words font-medium">{entry.document_title}</p>
                      <p className="mt-1 break-all text-xs text-muted">{entry.filename}</p>
                      {entry.is_archived && (
                        <span className="mt-2 inline-block rounded-md border border-border px-2 py-0.5 text-xs text-muted">
                          Archived
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <p className="font-semibold">v{entry.version_number}</p>
                      {entry.version_number === entry.current_version && (
                        <span className="mt-1 inline-block rounded-md bg-primary-light px-2 py-0.5 text-xs text-primary">Current</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4"><HistoryEntryLabel entry={entry} /></td>
                    <td className="min-w-48 max-w-xs break-words px-4 py-4 text-muted">
                      {entry.change_summary || "No change summary"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-muted">{formatHistoryDate(entry.created_at)}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(entry)}
                        aria-label={`View ${entry.document_title}, version ${entry.version_number}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:border-primary hover:text-primary"
                      >
                        <Eye size={15} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center text-muted">
            <History size={30} />
            <p className="font-medium">No matching versions</p>
            <p className="text-sm">Try changing your filters or upload a document.</p>
          </div>
        )}

        {result && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
            <p className="text-xs text-muted" role="status">
              {result.items.length > 0
                ? `${page * PAGE_SIZE + 1}–${page * PAGE_SIZE + result.items.length} of ${result.total} versions`
                : `0 shown of ${result.total} versions`}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 0 || history.isFetching}
                onClick={() => setPage((value) => Math.max(0, value - 1))}
                className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-40"
              >
                <ArrowLeft size={14} /> Previous
              </button>
              <button
                type="button"
                disabled={(page + 1) * PAGE_SIZE >= result.total || history.isFetching}
                onClick={() => setPage((value) => value + 1)}
                className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-40"
              >
                Next <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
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

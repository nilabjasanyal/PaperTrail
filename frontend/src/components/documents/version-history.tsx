"use client";

import { useState } from "react";

import {
  History as HistoryIcon,
  Upload,
  Pencil,
  Sparkles,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  Eye,
  ArrowLeft,
  GitCompare,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  useDocumentVersions,
  useDocumentVersion,
  useRestoreDocument,
} from "@/hooks/use-documents";

import type {
  DocumentDetails,
  DocumentVersionSummary,
  VersionSource,
} from "@/types/document";

import { VersionComparison } from "./version-comparison";

const sourceConfig = {
  upload: {
    label: "Initial upload",
    icon: Upload,
  },
  manual: {
    label: "Manual edit",
    icon: Pencil,
  },
  ai: {
    label: "AI update",
    icon: Sparkles,
  },
  restore: {
    label: "Restored version",
    icon: RotateCcw,
  },
};

interface VersionHistoryProps {
  document: DocumentDetails;
  initialVersion?: number;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function SourceLabel({ source }: { source: VersionSource }) {
  const config = sourceConfig[source];
  const Icon = config.icon;

  return (
    <span className="flex items-center gap-1.5 text-xs text-muted">
      <Icon size={14} />
      {config.label}
    </span>
  );
}

export function VersionHistory({
  document,
  initialVersion,
}: VersionHistoryProps) {
  const [selectedVersion, setSelectedVersion] =
    useState<number | null>(initialVersion ?? null);

  const [comparison, setComparison] = useState<{
    oldVersion: number;
    newVersion: number;
  } | null>(null);

  const [fromVersion, setFromVersion] = useState("");
  const [toVersion, setToVersion] = useState("");

  const versions = useDocumentVersions(document.id);
  const restore = useRestoreDocument(document.id);
  const [restoreTarget, setRestoreTarget] = useState<{
    versionNumber: number;
    baseVersion: number;
  } | null>(null);
  const [restoreNotice, setRestoreNotice] = useState("");
  const [restoreError, setRestoreError] = useState("");

  const version = useDocumentVersion(
    document.id,
    selectedVersion ?? document.current_version,
  );

  const availableVersions = versions.data?.items ?? [];

  const orderedVersions = [...availableVersions].sort(
    (a, b) => b.version_number - a.version_number,
  );

  function restoredLabel(item: DocumentVersionSummary) {
    if (item.source !== "restore") return null;
    const original = availableVersions.find(
      (entry) => entry.id === item.restored_from_version_id,
    );
    return original
      ? `Restored from v${original.version_number}`
      : "Restored version";
  }

  function requestRestore(versionNumber: number) {
    setRestoreError("");
    setRestoreNotice("");
    setRestoreTarget({ versionNumber, baseVersion: document.current_version });
  }

  async function confirmRestore() {
    if (!restoreTarget || restore.isPending) return;
    setRestoreError("");
    try {
      const updated = await restore.mutateAsync({
        versionNumber: restoreTarget.versionNumber,
        data: {
          base_version: restoreTarget.baseVersion,
          change_summary: `Restored Version ${restoreTarget.versionNumber}`,
        },
      });
      setRestoreNotice(`Version ${restoreTarget.versionNumber} restored as Version ${updated.current_version}.`);
      setRestoreTarget(null);
      setSelectedVersion(null);
      setFromVersion("");
      setToVersion("");
    } catch (error) {
      setRestoreError(error instanceof Error ? error.message : "Unable to restore version.");
    }
  }

  function restoreButton(versionNumber: number) {
    if (document.is_archived || versionNumber === document.current_version) return null;
    return (
      <button type="button" disabled={restore.isPending}
        onClick={() => requestRestore(versionNumber)}
        className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-primary hover:bg-background disabled:opacity-50">
        <RotateCcw size={15} /> Restore version
      </button>
    );
  }

  const restoreDialog = restoreTarget && (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <section role="dialog" aria-modal="true" aria-label="Confirm version restoration"
        className="w-full max-w-md space-y-4 rounded-xl bg-surface p-6 shadow-xl">
        <h3 className="text-lg font-semibold">Restore Version {restoreTarget.versionNumber}?</h3>
        <p className="text-sm text-muted">This will create a new version using the selected version&apos;s content. All existing versions will be preserved.</p>
        {restoreError && <p role="alert" className="text-sm text-danger">{restoreError}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" disabled={restore.isPending} onClick={() => setRestoreTarget(null)} className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50">Cancel</button>
          <button type="button" disabled={restore.isPending || document.is_archived || document.current_version !== restoreTarget.baseVersion} onClick={() => void confirmRestore()} className="rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50">{restore.isPending ? "Restoring..." : "Confirm restore"}</button>
        </div>
        {document.current_version !== restoreTarget.baseVersion && <p className="text-sm text-danger">The current version changed. Cancel and try again.</p>}
      </section>
    </div>
  );

  const selectedFrom =
    fromVersion ||
    String(
      orderedVersions[orderedVersions.length - 1]
        ?.version_number ?? "",
    );

  const selectedTo =
    toVersion || String(document.current_version);

  function compareVersions(first: number, second: number) {
    if (first === second) return;

    setComparison({
      oldVersion: Math.min(first, second),
      newVersion: Math.max(first, second),
    });
  }

  if (comparison) {
    return (
      <VersionComparison
        documentId={document.id}
        oldVersion={comparison.oldVersion}
        newVersion={comparison.newVersion}
        onBack={() => setComparison(null)}
      />
    );
  }

  if (selectedVersion !== null) {
    return (
      <div className="space-y-6">
        {restoreDialog}
        <button
          type="button"
          onClick={() => setSelectedVersion(null)}
          className="flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft size={16} />
          Back to version history
        </button>

        {version.isPending ? (
          <div className="flex items-center gap-2 text-muted">
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
            Loading version...
          </div>
        ) : version.isError ? (
          <p className="text-sm text-danger">
            Unable to load this version.
          </p>
        ) : version.data ? (
          <>
            <div className="rounded-xl border border-border bg-background p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  Version {version.data.version_number}
                </h3>

                <div className="flex flex-wrap gap-2">
                {restoreButton(selectedVersion)}
                {selectedVersion !==
                  document.current_version && (
                  <button
                    type="button"
                    onClick={() => {
                      compareVersions(
                        selectedVersion,
                        document.current_version,
                      );

                      setSelectedVersion(null);
                    }}
                    className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs hover:bg-background"
                  >
                    <GitCompare size={15} />
                    Compare with current
                  </button>
                )}
                </div>
              </div>

              <div className="mt-2">
                <SourceLabel source={version.data.source} />
              </div>

              <p className="mt-2 text-xs text-muted">
                {formatDate(version.data.created_at)}
              </p>

              <p className="mt-3 text-sm">
                {version.data.change_summary ??
                  "No change summary provided."}
              </p>
            </div>

            <div className="rounded-xl border border-border p-6">
              {document.file_type === "markdown" ? (
                <article className="document-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {version.data.content}
                  </ReactMarkdown>
                </article>
              ) : (
                <pre className="whitespace-pre-wrap break-words text-sm">
                  {version.data.content}
                </pre>
              )}
            </div>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {restoreDialog}
      {restoreNotice && <p role="status" className="rounded-lg bg-primary-light p-3 text-sm text-primary">{restoreNotice}</p>}
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary-light p-3">
          <HistoryIcon
            size={22}
            className="text-primary"
          />
        </div>

        <div>
          <h3 className="font-semibold">
            Version history
          </h3>

          <p className="mt-1 text-xs text-muted">
            Browse and compare previous document versions.
          </p>
        </div>
      </div>

      {versions.isPending ? (
        <div className="flex items-center gap-2 py-10 text-muted">
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
          Loading version history...
        </div>
      ) : versions.isError ? (
        <div className="flex items-center gap-2 text-danger">
          <AlertCircle size={18} />
          Unable to load version history.
        </div>
      ) : (
        <>
          {orderedVersions.length > 1 && (
            <div className="rounded-xl border border-border bg-background p-5">
              <div className="flex items-center gap-2">
                <GitCompare
                  size={18}
                  className="text-primary"
                />

                <h4 className="text-sm font-semibold">
                  Compare versions
                </h4>
              </div>

              <div className="mt-4 flex flex-wrap items-end gap-3">
                <div className="min-w-32 flex-1">
                  <label
                    htmlFor="from-version"
                    className="mb-2 block text-xs text-muted"
                  >
                    From version
                  </label>

                  <select
                    id="from-version"
                    value={selectedFrom}
                    onChange={(event) =>
                      setFromVersion(event.target.value)
                    }
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    {orderedVersions.map((item) => (
                      <option
                        key={item.id}
                        value={item.version_number}
                      >
                        Version {item.version_number}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-32 flex-1">
                  <label
                    htmlFor="to-version"
                    className="mb-2 block text-xs text-muted"
                  >
                    To version
                  </label>

                  <select
                    id="to-version"
                    value={selectedTo}
                    onChange={(event) =>
                      setToVersion(event.target.value)
                    }
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    {orderedVersions.map((item) => (
                      <option
                        key={item.id}
                        value={item.version_number}
                      >
                        Version {item.version_number}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={selectedFrom === selectedTo}
                  onClick={() =>
                    compareVersions(
                      Number(selectedFrom),
                      Number(selectedTo),
                    )
                  }
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
                >
                  <GitCompare size={16} />
                  Compare
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {orderedVersions.map((item) => {
              const isCurrent =
                item.version_number ===
                document.current_version;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">
                        Version {item.version_number}
                      </span>

                      {restoredLabel(item) && (
                        <span className="rounded-md bg-background px-2 py-1 text-xs text-muted">{restoredLabel(item)}</span>
                      )}
                      {isCurrent && (
                        <span className="rounded-md bg-primary-light px-2 py-1 text-xs font-medium text-primary">
                          Current
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {restoreButton(item.version_number)}
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() =>
                            compareVersions(
                              item.version_number,
                              document.current_version,
                            )
                          }
                          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs hover:bg-background"
                        >
                          <GitCompare size={15} />
                          Compare with current
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedVersion(
                            item.version_number,
                          )
                        }
                        className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs hover:bg-background"
                      >
                        <Eye size={15} />
                        View version
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <SourceLabel source={item.source} />
                  </div>

                  <p className="mt-3 text-sm">
                    {item.change_summary ??
                      "No change summary provided."}
                  </p>

                  <p className="mt-3 text-xs text-muted">
                    {formatDate(item.created_at)}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

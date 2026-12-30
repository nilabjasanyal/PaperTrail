"use client";

import { useState } from "react";
import {
  History,
  Upload,
  Pencil,
  Sparkles,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  Eye,
  ArrowLeft,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  useDocumentVersions,
  useDocumentVersion,
} from "@/hooks/use-documents";

import type {
  DocumentDetails,
  VersionSource,
} from "@/types/document";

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
}: VersionHistoryProps) {
  const [selectedVersion, setSelectedVersion] =
    useState<number | null>(null);

  const versions = useDocumentVersions(document.id);

  const version = useDocumentVersion(
    document.id,
    selectedVersion ?? 0,
  );

  if (selectedVersion !== null) {
    return (
      <div className="space-y-6">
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
              <h3 className="text-lg font-semibold">
                Version {version.data.version_number}
              </h3>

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
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary-light p-3">
          <History size={22} className="text-primary" />
        </div>

        <div>
          <h3 className="font-semibold">
            Version history
          </h3>

          <p className="mt-1 text-xs text-muted">
            Browse previous versions of this document.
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
        <div className="space-y-4">
          {versions.data.items.map((item) => {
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

                    {isCurrent && (
                      <span className="rounded-md bg-primary-light px-2 py-1 text-xs font-medium text-primary">
                        Current
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedVersion(item.version_number)
                    }
                    className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs hover:bg-background"
                  >
                    <Eye size={15} />
                    View version
                  </button>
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
      )}
    </div>
  );
}
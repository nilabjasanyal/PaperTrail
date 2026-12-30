"use client";

import { useMemo } from "react";
import { diffLines } from "diff";
import { ArrowLeft, GitCompare, LoaderCircle, AlertCircle } from "lucide-react";

import { useDocumentVersion } from "@/hooks/use-documents";

interface VersionComparisonProps {
  documentId: string;
  oldVersion: number;
  newVersion: number;
  onBack: () => void;
}

interface DiffLine {
  text: string;
  number: number;
  type: "unchanged" | "added" | "removed";
}

interface DiffRow {
  left: DiffLine | null;
  right: DiffLine | null;
}

function splitLines(value: string) {
  const lines = value.split("\n");

  if (lines[lines.length - 1] === "") {
    lines.pop();
  }

  return lines;
}

function buildDiff(oldContent: string, newContent: string) {
  const normalizedOld = oldContent
  .replace(/\r\n/g, "\n")
  .replace(/\n+$/, "");

const normalizedNew = newContent
  .replace(/\r\n/g, "\n")
  .replace(/\n+$/, "");

const changes = diffLines(normalizedOld, normalizedNew);

  const rows: DiffRow[] = [];

  let oldNumber = 1;
  let newNumber = 1;
  let additions = 0;
  let deletions = 0;

  for (let i = 0; i < changes.length; i++) {
    const change = changes[i];
    const lines = splitLines(change.value);

    if (change.removed) {
      const next = changes[i + 1];

      const addedLines = next?.added
        ? splitLines(next.value)
        : [];

      deletions += lines.length;
      additions += addedLines.length;

      const length = Math.max(
        lines.length,
        addedLines.length,
      );

      for (let j = 0; j < length; j++) {
        rows.push({
          left:
            j < lines.length
              ? {
                  text: lines[j],
                  number: oldNumber++,
                  type: "removed",
                }
              : null,

          right:
            j < addedLines.length
              ? {
                  text: addedLines[j],
                  number: newNumber++,
                  type: "added",
                }
              : null,
        });
      }

      if (next?.added) {
        i++;
      }
    } else if (change.added) {
      additions += lines.length;

      for (const line of lines) {
        rows.push({
          left: null,
          right: {
            text: line,
            number: newNumber++,
            type: "added",
          },
        });
      }
    } else {
      for (const line of lines) {
        rows.push({
          left: {
            text: line,
            number: oldNumber++,
            type: "unchanged",
          },
          right: {
            text: line,
            number: newNumber++,
            type: "unchanged",
          },
        });
      }
    }
  }

  return { rows, additions, deletions };
}

function DiffCell({ line }: { line: DiffLine | null }) {
  if (!line) {
    return (
      <div className="min-h-8 bg-slate-100/70" />
    );
  }

  const background =
    line.type === "added"
      ? "bg-green-50 text-green-800"
      : line.type === "removed"
        ? "bg-red-50 text-red-800"
        : "bg-surface text-foreground";

  const symbol =
    line.type === "added"
      ? "+"
      : line.type === "removed"
        ? "-"
        : " ";

  return (
    <div
      className={`flex min-h-8 items-start font-mono text-xs leading-6 ${background}`}
    >
      <span className="w-10 shrink-0 select-none border-r border-border px-2 py-1 text-right text-muted">
        {line.number}
      </span>

      <span className="w-6 shrink-0 select-none py-1 text-center">
        {symbol}
      </span>

      <span className="min-w-0 flex-1 whitespace-pre-wrap break-words py-1 pr-3">
        {line.text || "\u00A0"}
      </span>
    </div>
  );
}

export function VersionComparison({
  documentId,
  oldVersion,
  newVersion,
  onBack,
}: VersionComparisonProps) {
  const oldDocument = useDocumentVersion(
    documentId,
    oldVersion,
  );

  const newDocument = useDocumentVersion(
    documentId,
    newVersion,
  );

  const comparison = useMemo(() => {
    if (!oldDocument.data || !newDocument.data) {
      return null;
    }

    return buildDiff(
      oldDocument.data.content,
      newDocument.data.content,
    );
  }, [oldDocument.data, newDocument.data]);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeft size={16} />
        Back to version history
      </button>

      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary-light p-3">
          <GitCompare size={22} className="text-primary" />
        </div>

        <div>
          <h3 className="font-semibold">
            Compare versions
          </h3>

          <p className="mt-1 text-xs text-muted">
            Version {oldVersion} to Version {newVersion}
          </p>
        </div>
      </div>

      {oldDocument.isPending || newDocument.isPending ? (
        <div className="flex items-center gap-2 py-10 text-muted">
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
          Loading comparison...
        </div>
      ) : oldDocument.isError || newDocument.isError ? (
        <div className="flex items-center gap-2 text-danger">
          <AlertCircle size={18} />
          Unable to load document versions.
        </div>
      ) : comparison ? (
        <>
          <div className="flex flex-wrap gap-3">
            <span className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
              +{comparison.additions} additions
            </span>

            <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
              -{comparison.deletions} deletions
            </span>
          </div>

          {comparison.additions === 0 &&
            comparison.deletions === 0 && (
              <div className="rounded-lg border border-border bg-background p-4 text-sm text-muted">
                These versions have identical content.
              </div>
            )}

          <div className="overflow-x-auto rounded-xl border border-border">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-2 divide-x divide-border border-b border-border bg-background">
                <div className="p-4">
                  <p className="text-sm font-semibold">
                    Version {oldVersion}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Earlier version
                  </p>
                </div>

                <div className="p-4">
                  <p className="text-sm font-semibold">
                    Version {newVersion}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Later version
                  </p>
                </div>
              </div>

              {comparison.rows.map((row, index) => (
                <div
                  key={index}
                  className="grid grid-cols-2 divide-x divide-border"
                >
                  <DiffCell line={row.left} />
                  <DiffCell line={row.right} />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-muted">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-green-200" />
              Added content
            </span>

            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-red-200" />
              Removed content
            </span>

            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-border bg-surface" />
              Unchanged content
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}
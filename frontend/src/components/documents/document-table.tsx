"use client";

import {
  FileText,
  Files,
  ArrowRight,
} from "lucide-react";

import type { DocumentSummary } from "@/types/document";

interface DocumentTableProps {
  documents: DocumentSummary[];
  onSelect: (id: string) => void;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function DocumentTable({
  documents,
  onSelect,
}: DocumentTableProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-border bg-surface px-6 py-20 text-center">
        <div className="rounded-xl bg-background p-4">
          <Files size={32} className="text-muted" />
        </div>

        <h3 className="mt-4 font-semibold">
          No documents found
        </h3>

        <p className="mt-2 text-sm text-muted">
          Upload a document or change your search filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-b border-border bg-background text-xs text-muted">
          <tr>
            <th className="px-6 py-4 font-medium">Document</th>
            <th className="px-6 py-4 font-medium">Type</th>
            <th className="px-6 py-4 font-medium">Version</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium">Last updated</th>
            <th className="px-6 py-4 font-medium">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {documents.map((document) => (
            <tr
              key={document.id}
              className="transition-colors hover:bg-background"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary-light p-2.5">
                    <FileText size={20} className="text-primary" />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onSelect(document.id)}
                      className="font-medium hover:text-primary"
                    >
                      {document.title}
                    </button>

                    <p className="mt-1 text-xs text-muted">
                      {document.filename}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-6 py-4 capitalize text-muted">
                {document.file_type}
              </td>

              <td className="px-6 py-4">
                <span className="rounded-md bg-primary-light px-2.5 py-1 text-xs font-medium text-primary">
                  v{document.current_version}
                </span>
              </td>

              <td className="px-6 py-4">
                <span
                  className={`inline-flex items-center gap-2 text-xs font-medium ${
                    document.is_archived
                      ? "text-muted"
                      : "text-success"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />

                  {document.is_archived ? "Archived" : "Active"}
                </span>
              </td>

              <td className="px-6 py-4 text-muted">
                {formatDate(document.updated_at)}
              </td>

              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() => onSelect(document.id)}
                  aria-label={`Open ${document.title}`}
                  className="rounded-lg p-2 text-muted hover:bg-primary-light hover:text-primary"
                >
                  <ArrowRight size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
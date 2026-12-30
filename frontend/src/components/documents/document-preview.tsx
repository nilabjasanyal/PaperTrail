"use client";

import { useState } from "react";

import {
  X,
  LoaderCircle,
  AlertCircle,
  FileText,
  Pencil,
  History as HistoryIcon,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useDocument } from "@/hooks/use-documents";
import { DocumentEditor } from "./document-editor";
import { VersionHistory } from "./version-history";

interface DocumentPreviewProps {
  documentId: string;
  onClose: () => void;
}

export function DocumentPreview({
  documentId,
  onClose,
}: DocumentPreviewProps) {
  const document = useDocument(documentId);

  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Document preview"
        className="flex h-full w-full max-w-4xl flex-col bg-surface shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-border p-6">
          <div className="flex items-center gap-3">
            <FileText size={24} className="text-primary" />

            <div>
              <h2 className="font-semibold">
                {document.data?.title ?? "Document preview"}
              </h2>

              {document.data && (
                <p className="mt-1 text-xs text-muted">
                  {document.data.filename} · Version{" "}
                  {document.data.current_version}
                </p>
              )}
            </div>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-2">
            {document.data && !isEditing && (
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-background"
              >
                <HistoryIcon size={16} />

                {showHistory
                  ? "Back to document"
                  : "Version history"}
              </button>
            )}

            {document.data &&
              !document.data.is_archived &&
              !isEditing &&
              !showHistory && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  <Pencil size={16} />
                  Edit document
                </button>
              )}

            <button
              type="button"
              onClick={onClose}
              disabled={isEditing}
              aria-label="Close document preview"
              className="rounded-lg p-2 text-muted hover:bg-background disabled:opacity-40"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Document content */}
        <div className="flex-1 overflow-y-auto p-8">
          {document.isPending ? (
            <div className="flex items-center justify-center gap-2 py-20 text-muted">
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
              Loading document...
            </div>
          ) : document.isError && !document.data ? (
            <div className="flex items-center gap-2 text-danger">
              <AlertCircle size={20} />
              Failed to load document.
            </div>
          ) : document.data ? (
            isEditing ? (
              <DocumentEditor
                document={document.data}
                onCancel={() => setIsEditing(false)}
                onSaved={() => {
                  setIsEditing(false);
                  void document.refetch();
                }}
              />
            ) : showHistory ? (
              <VersionHistory document={document.data} />
            ) : document.data.file_type === "markdown" ? (
              <article className="document-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {document.data.latest_version.content}
                </ReactMarkdown>
              </article>
            ) : (
              <pre className="whitespace-pre-wrap break-words text-sm leading-7">
                {document.data.latest_version.content}
              </pre>
            )
          ) : null}
        </div>
      </section>
    </div>
  );
}
"use client";

import { useState } from "react";

import {
  X,
  LoaderCircle,
  AlertCircle,
  FileText,
  Pencil,
  Archive,
  ArchiveRestore,
  History as HistoryIcon,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useArchiveDocument, useDocument, useUnarchiveDocument } from "@/hooks/use-documents";
import { DocumentEditor } from "./document-editor";
import { VersionHistory } from "./version-history";

interface DocumentPreviewProps {
  documentId: string;
  initialVersion?: number;
  onClose: () => void;
}

export function DocumentPreview({
  documentId,
  initialVersion,
  onClose,
}: DocumentPreviewProps) {
  const document = useDocument(documentId);
  const archive = useArchiveDocument(documentId);
  const unarchive = useUnarchiveDocument(documentId);
  const [confirmArchive, setConfirmArchive] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(initialVersion !== undefined);
  const [historyVersion, setHistoryVersion] = useState(initialVersion);

  async function handleArchive() {
    try {
      await archive.mutateAsync();
      onClose();
    } catch {
      // The mutation error is displayed in the confirmation panel.
    }
  }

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
            {document.data && !isEditing && !confirmArchive && !unarchive.isPending && (
              <button
                type="button"
                onClick={() => {
                  setHistoryVersion(undefined);
                  setShowHistory(!showHistory);
                }}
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
              !showHistory && !confirmArchive && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  <Pencil size={16} />
                  Edit document
                </button>
              )}

            {document.data && !document.data.is_archived && !isEditing && !showHistory && !confirmArchive && (
              <button
                type="button"
                onClick={() => { archive.reset(); setConfirmArchive(true); }}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted hover:text-danger"
              >
                <Archive size={16} />
                Archive document
              </button>
            )}

            {document.data?.is_archived && !showHistory && !isEditing && (
              <button
                type="button"
                disabled={unarchive.isPending}
                onClick={() => unarchive.mutate(undefined, { onSuccess: onClose })}
                className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
              >
                <ArchiveRestore size={16} />
                {unarchive.isPending ? "Unarchiving..." : "Unarchive document"}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={isEditing || archive.isPending || unarchive.isPending}
              aria-label="Close document preview"
              className="rounded-lg p-2 text-muted hover:bg-background disabled:opacity-40"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {document.data?.is_archived && (
          <div className="flex items-center gap-2 border-b border-border bg-background px-6 py-3 text-sm text-muted">
            <Archive size={18} />
            Archived document — read-only. All versions remain available.
          </div>
        )}

        {unarchive.isError && (
          <p role="alert" className="px-6 py-3 text-sm text-danger">
            {unarchive.error.message}
          </p>
        )}

        {confirmArchive && (
          <div className="border-b border-border bg-background p-6" role="group" aria-label="Confirm document archive">
            <h3 className="font-semibold">Archive this document?</h3>
            <p className="mt-2 text-sm text-muted">
              The document will be hidden from the active list. Its content and version history will be preserved, but editing and version restoration will be disabled.
            </p>
            {archive.isError && (
              <p role="alert" className="mt-3 text-sm text-danger">{archive.error.message}</p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" disabled={archive.isPending} onClick={() => setConfirmArchive(false)} className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50">Cancel</button>
              <button type="button" disabled={archive.isPending || document.data?.is_archived} onClick={() => void handleArchive()} className="rounded-lg bg-danger px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {archive.isPending ? "Archiving..." : "Confirm archive"}
              </button>
            </div>
          </div>
        )}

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
              <VersionHistory document={document.data} initialVersion={historyVersion} />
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

"use client";

import {
  X,
  LoaderCircle,
  AlertCircle,
  FileText,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useDocument } from "@/hooks/use-documents";

interface DocumentPreviewProps {
  documentId: string;
  onClose: () => void;
}

export function DocumentPreview({
  documentId,
  onClose,
}: DocumentPreviewProps) {
  const document = useDocument(documentId);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Document preview"
        className="flex h-full w-full max-w-3xl flex-col bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border p-6">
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

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document preview"
            className="rounded-lg p-2 text-muted hover:bg-background"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {document.isPending ? (
            <div className="flex items-center justify-center gap-2 py-20 text-muted">
              <LoaderCircle size={20} className="animate-spin" />
              Loading document...
            </div>
          ) : document.isError ? (
            <div className="flex items-center gap-2 text-danger">
              <AlertCircle size={20} />
              Failed to load document.
            </div>
          ) : document.data ? (
            document.data.file_type === "markdown" ? (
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
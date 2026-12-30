"use client";

import { useState } from "react";
import {
  Save,
  LoaderCircle,
  AlertCircle,
  Eye,
  Pencil,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useUpdateDocument } from "@/hooks/use-documents";
import { DocumentApiError } from "@/lib/documents-api";
import type { DocumentDetails } from "@/types/document";

interface DocumentEditorProps {
  document: DocumentDetails;
  onCancel: () => void;
  onSaved: () => void;
}

export function DocumentEditor({
  document,
  onCancel,
  onSaved,
}: DocumentEditorProps) {
  const [originalContent] = useState(
    document.latest_version.content,
  );

  const [baseVersion] = useState(
    document.current_version,
  );

  const [content, setContent] = useState(originalContent);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const update = useUpdateDocument(document.id);

  const hasChanges = content !== originalContent;

  async function handleSave() {
    if (!hasChanges || !content.trim()) return;

    setError("");

    try {
      await update.mutateAsync({
        content,
        base_version: baseVersion,
        change_summary: summary.trim() || undefined,
      });

      onSaved();
    } catch (error) {
      if (
        error instanceof DocumentApiError &&
        error.status === 409
      ) {
        setError(
          "The document has changed or been archived. " +
          "Copy your edits before reopening the document.",
        );
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to save document.",
        );
      }
    }
  }

  function handleCancel() {
    if (
      hasChanges &&
      !window.confirm("Discard your unsaved changes?")
    ) {
      return;
    }

    onCancel();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Edit document</h3>

          <p className="mt-1 text-xs text-muted">
            Editing version {baseVersion}.
            Saving creates a new version.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-background"
        >
          {showPreview ? (
            <Pencil size={16} />
          ) : (
            <Eye size={16} />
          )}

          {showPreview ? "Edit" : "Preview"}
        </button>
      </div>

      {showPreview ? (
        <div className="min-h-96 rounded-xl border border-border p-6">
          {document.file_type === "markdown" ? (
            <article className="document-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </article>
          ) : (
            <pre className="whitespace-pre-wrap break-words text-sm">
              {content}
            </pre>
          )}
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          disabled={update.isPending}
          spellCheck={false}
          aria-label="Document content"
          className="min-h-96 w-full resize-y rounded-xl border border-border bg-background p-4 font-mono text-sm leading-7 outline-none focus:border-primary"
        />
      )}

      <div>
        <label
          htmlFor="change-summary"
          className="mb-2 block text-sm font-medium"
        >
          Change summary
          <span className="ml-1 font-normal text-muted">
            (optional)
          </span>
        </label>

        <textarea
          id="change-summary"
          value={summary}
          maxLength={1000}
          disabled={update.isPending}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="Describe what changed..."
          rows={3}
          className="w-full rounded-lg border border-border p-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-danger"
        >
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className="text-xs text-muted">
          {hasChanges
            ? "Unsaved changes"
            : "No changes detected"}
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={update.isPending}
            className="rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-background"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={
              !hasChanges ||
              !content.trim() ||
              update.isPending
            }
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {update.isPending ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Save size={16} />
            )}

            {update.isPending
              ? "Saving..."
              : "Save new version"}
          </button>
        </div>
      </div>
    </div>
  );
}
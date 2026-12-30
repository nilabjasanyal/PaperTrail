"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  X,
  UploadCloud,
  FileText,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useUploadDocument } from "@/hooks/use-documents";

interface UploadModalProps {
  onClose: () => void;
}

export function UploadModal({ onClose }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const upload = useUploadDocument();

  function selectFile(selected: File | null) {
    setError("");

    if (!selected) {
      setFile(null);
      return;
    }

    if (!/\.(md|txt)$/i.test(selected.name)) {
      setError("Only Markdown and text files are supported.");
      setFile(null);
      return;
    }

    if (selected.size > 8_000_003) {
      setError("File exceeds the maximum upload size.");
      setFile(null);
      return;
    }

    if (selected.size === 0) {
      setError("The selected file is empty.");
      setFile(null);
      return;
    }

    setFile(selected);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) return;

    setError("");

    try {
      await upload.mutateAsync({
        file,
        title: title.trim() || undefined,
      });

      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Document upload failed.",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        className="w-full max-w-lg rounded-2xl border border-border bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border p-6">
          <div>
            <h2 id="upload-title" className="text-lg font-semibold">
              Upload document
            </h2>
            <p className="mt-1 text-sm text-muted">
              Add a document to your knowledge base.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={upload.isPending}
            aria-label="Close upload dialog"
            className="rounded-lg p-2 text-muted hover:bg-background"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();

              if (!upload.isPending) {
                selectFile(event.dataTransfer.files[0] ?? null);
              }
            }}
            className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-border bg-background p-8 text-center transition-colors hover:border-primary"
          >
            <input
              type="file"
              accept=".md,.txt"
              className="sr-only"
              disabled={upload.isPending}
              onChange={(event) =>
                selectFile(event.target.files?.[0] ?? null)
              }
            />

            {file ? (
              <>
                <FileText size={32} className="text-primary" />
                <p className="mt-3 break-all text-sm font-medium">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {(file.size / 1024).toFixed(2)} KB
                </p>
              </>
            ) : (
              <>
                <UploadCloud size={32} className="text-primary" />

                <p className="mt-3 text-sm font-medium">
                  Click to upload or drag and drop
                </p>

                <p className="mt-1 text-xs text-muted">
                  Markdown (.md) or plain text (.txt)
                </p>
              </>
            )}
          </label>

          <div>
            <label
              htmlFor="document-title"
              className="mb-2 block text-sm font-medium"
            >
              Document title
              <span className="ml-1 font-normal text-muted">
                (optional)
              </span>
            </label>

            <input
              id="document-title"
              value={title}
              maxLength={255}
              disabled={upload.isPending}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Defaults to the filename"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary"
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

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={upload.isPending}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-background"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!file || upload.isPending}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {upload.isPending ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <UploadCloud size={16} />
              )}

              {upload.isPending ? "Uploading..." : "Upload document"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
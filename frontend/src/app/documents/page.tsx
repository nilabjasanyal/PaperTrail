"use client";

import { useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Files,
  Archive,
} from "lucide-react";

import { useDocuments } from "@/hooks/use-documents";
import { UploadModal } from "@/components/documents/upload-modal";
import { DocumentTable } from "@/components/documents/document-table";
import { DocumentPreview } from "@/components/documents/document-preview";

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(
    null,
  );

  const documents = useDocuments(includeArchived);

  const filteredDocuments = (documents.data?.items ?? []).filter(
    (document) => {
      const query = search.trim().toLowerCase();

      return (
        document.title.toLowerCase().includes(query) ||
        document.filename.toLowerCase().includes(query)
      );
    },
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Documents
          </h1>

          <p className="mt-1 text-sm text-muted">
            Manage your knowledge base and document versions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus size={18} />
          Upload document
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="rounded-lg bg-primary-light p-3">
            <Files size={24} className="text-primary" />
          </div>

          <div>
            <p className="text-sm text-muted">
              {includeArchived ? "Total documents" : "Active documents"}
            </p>

            <p className="mt-1 text-2xl font-bold">
              {documents.data?.total ?? "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="rounded-lg bg-background p-3">
            <Archive size={24} className="text-muted" />
          </div>

          <div>
            <p className="text-sm text-muted">Archive visibility</p>

            <p className="mt-1 font-semibold">
              {includeArchived ? "Included" : "Hidden"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search documents..."
            aria-label="Search documents"
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
          />
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(event) =>
              setIncludeArchived(event.target.checked)
            }
            className="accent-primary"
          />

          Include archived
        </label>

        <button
          type="button"
          onClick={() => void documents.refetch()}
          disabled={documents.isFetching}
          aria-label="Refresh documents"
          className="rounded-lg border border-border bg-surface p-2.5 text-muted hover:text-primary"
        >
          <RefreshCw
            size={18}
            className={documents.isFetching ? "animate-spin" : ""}
          />
        </button>
      </div>

      {documents.isPending ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface py-20 text-sm text-muted">
          <LoaderCircle size={20} className="animate-spin" />
          Loading documents...
        </div>
      ) : documents.isError ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface py-16">
          <AlertCircle size={28} className="text-danger" />

          <p className="font-medium">Unable to load documents</p>

          <p className="text-sm text-muted">
            Make sure the PaperTrail backend is running.
          </p>

          <button
            type="button"
            onClick={() => void documents.refetch()}
            className="rounded-lg bg-primary px-4 py-2 text-sm text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <DocumentTable
            documents={filteredDocuments}
            onSelect={setSelectedDocument}
          />

          <p className="text-xs text-muted">
            Showing {filteredDocuments.length} of{" "}
            {documents.data?.total ?? 0} documents
          </p>
        </>
      )}

      {showUpload && (
        <UploadModal onClose={() => setShowUpload(false)} />
      )}

      {selectedDocument && (
        <DocumentPreview
          documentId={selectedDocument}
          onClose={() => setSelectedDocument(null)}
        />
      )}
    </div>
  );
}
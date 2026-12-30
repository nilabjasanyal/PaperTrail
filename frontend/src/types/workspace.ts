import type { VersionSource } from "@/types/document";

export type HistorySort = "newest" | "oldest";

export interface HistoryEntry {
  id: string;
  document_id: string;
  document_title: string;
  filename: string;
  is_archived: boolean;
  version_number: number;
  current_version: number;
  source: VersionSource;
  change_summary: string | null;
  restored_from_version_number: number | null;
  created_at: string;
}

export interface HistoryResponse {
  items: HistoryEntry[];
  total: number;
}

export interface HistoryFilters {
  search?: string;
  source?: VersionSource;
  includeArchived?: boolean;
  sort?: HistorySort;
  limit?: number;
  offset?: number;
}

export interface WorkspaceStats {
  active_documents: number;
  archived_documents: number;
  total_versions: number;
  restored_versions: number;
}

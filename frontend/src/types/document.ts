export type VersionSource =
  | "upload"
  | "manual"
  | "ai"
  | "restore";

export interface DocumentVersionSummary {
  id: string;
  document_id: string;
  version_number: number;
  content_hash: string;
  change_summary: string | null;
  source: VersionSource;
  restored_from_version_id: string | null;
  created_at: string;
}

export interface DocumentVersion
  extends DocumentVersionSummary {
  content: string;
}

export interface DocumentSummary {
  id: string;
  title: string;
  filename: string;
  file_type: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  current_version: number;
}

export interface DocumentDetails
  extends DocumentSummary {
  latest_version: DocumentVersion;
}

export interface DocumentListResponse {
  items: DocumentSummary[];
  total: number;
}

export interface DocumentVersionListResponse {
  items: DocumentVersionSummary[];
  total: number;
}

export interface DocumentUpdate {
  content: string;
  base_version: number;
  change_summary?: string;
}

export interface DocumentRestoreRequest {
  base_version: number;
  change_summary?: string;
}
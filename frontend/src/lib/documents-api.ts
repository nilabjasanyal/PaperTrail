import type {
  DocumentDetails,
  DocumentListResponse,
  DocumentRestoreRequest,
  DocumentUpdate,
  DocumentVersion,
  DocumentVersionListResponse,
} from "@/types/document";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000/api/v1";

export class DocumentApiError extends Error {
  constructor(
    public status: number,
    public detail: unknown,
    message: string,
  ) {
    super(message);
    this.name = "DocumentApiError";
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `${API_URL}/documents${endpoint}`,
    {
      ...options,
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    },
  );

  if (!response.ok) {
    const body = await response
      .json()
      .catch(() => null);

    const detail = body?.detail;

    const message =
      typeof detail === "string"
        ? detail
        : typeof detail?.message === "string"
          ? detail.message
          : `Request failed (${response.status})`;

    throw new DocumentApiError(
      response.status,
      detail,
      message,
    );
  }

  return response.json() as Promise<T>;
}

export const documentsApi = {
  list(
    includeArchived = false,
  ): Promise<DocumentListResponse> {
    return request(
      `?include_archived=${includeArchived}`,
    );
  },

  get(id: string): Promise<DocumentDetails> {
    return request(`/${id}`);
  },

  upload(
    file: File,
    title?: string,
  ): Promise<DocumentDetails> {
    const formData = new FormData();

    formData.append("file", file);

    if (title?.trim()) {
      formData.append("title", title.trim());
    }

    return request("/upload", {
      method: "POST",
      body: formData,
    });
  },

  update(
    id: string,
    data: DocumentUpdate,
  ): Promise<DocumentDetails> {
    return request(`/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  versions(
    id: string,
  ): Promise<DocumentVersionListResponse> {
    return request(`/${id}/versions`);
  },

  version(
    id: string,
    versionNumber: number,
  ): Promise<DocumentVersion> {
    return request(
      `/${id}/versions/${versionNumber}`,
    );
  },

  restore(
    id: string,
    versionNumber: number,
    data: DocumentRestoreRequest,
  ): Promise<DocumentDetails> {
    return request(
      `/${id}/restore/${versionNumber}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
    );
  },

  unarchive(id: string): Promise<DocumentDetails> {
    return request(`/${id}/unarchive`, { method: "POST" });
  },

  archive(id: string): Promise<DocumentDetails> {
    return request(`/${id}/archive`, {
      method: "POST",
    });
  },
};

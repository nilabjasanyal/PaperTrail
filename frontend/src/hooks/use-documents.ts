"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { documentsApi } from "@/lib/documents-api";

import type {
  DocumentRestoreRequest,
  DocumentUpdate,
} from "@/types/document";

export function useDocuments(
  includeArchived = false,
) {
  return useQuery({
    queryKey: [
      "documents",
      "list",
      includeArchived,
    ],
    queryFn: () =>
      documentsApi.list(includeArchived),
  });
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ["documents", "detail", id],
    queryFn: () => documentsApi.get(id),
    enabled: Boolean(id),
  });
}

export function useDocumentVersions(id: string) {
  return useQuery({
    queryKey: ["documents", "versions", id],
    queryFn: () => documentsApi.versions(id),
    enabled: Boolean(id),
  });
}

export function useDocumentVersion(
  id: string,
  versionNumber: number,
) {
  return useQuery({
    queryKey: [
      "documents",
      "version",
      id,
      versionNumber,
    ],
    queryFn: () =>
      documentsApi.version(id, versionNumber),
    enabled: Boolean(id) && versionNumber > 0,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      title,
    }: {
      file: File;
      title?: string;
    }) => documentsApi.upload(file, title),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["documents"],
      });
    },
  });
}

export function useUpdateDocument(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: DocumentUpdate) =>
      documentsApi.update(id, data),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["documents"],
      });
    },
  });
}

export function useRestoreDocument(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      versionNumber,
      data,
    }: {
      versionNumber: number;
      data: DocumentRestoreRequest;
    }) =>
      documentsApi.restore(
        id,
        versionNumber,
        data,
      ),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["documents"],
      });
    },
  });
}

export function useArchiveDocument(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => documentsApi.archive(id),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["documents"],
      });
    },
  });
}

export function useUnarchiveDocument(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => documentsApi.unarchive(id),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["documents"],
      });
    },
  });
}

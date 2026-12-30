import { Pencil, RotateCcw, Sparkles, Upload } from "lucide-react";

import type { HistoryEntry } from "@/types/workspace";

const sources = {
  upload: { label: "Initial upload", icon: Upload },
  manual: { label: "Manual edit", icon: Pencil },
  ai: { label: "AI update", icon: Sparkles },
  restore: { label: "Restored version", icon: RotateCcw },
};

export function HistoryEntryLabel({ entry }: { entry: HistoryEntry }) {
  const { label, icon: Icon } = sources[entry.source];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-background px-2 py-1 text-xs font-medium text-muted">
      <Icon size={14} aria-hidden="true" />
      {entry.restored_from_version_number !== null
        ? `Restored from v${entry.restored_from_version_number}`
        : label}
    </span>
  );
}

export function formatHistoryDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

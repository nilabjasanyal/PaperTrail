"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, Layers3 } from "lucide-react";

const pageNames: Record<string, string> = {
  "/": "Overview",
  "/documents": "Documents",
  "/meetings": "Meetings",
  "/changes": "Proposed changes",
  "/history": "Version history",
  "/compliance": "Compliance",
  "/settings": "Settings",
};

export function Header() {
  const pathname = usePathname();
  const pageName = pageNames[pathname] ?? "Workspace";

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-white px-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Layers3
          size={20}
          className="text-primary md:hidden"
        />

        <span className="text-muted">
          Workspace
        </span>

        <ChevronRight
          size={14}
          className="text-slate-400"
        />

        <span className="font-medium">
          {pageName}
        </span>
      </div>

      {/* User avatar */}
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium">
            Nilabja Sanyal
          </p>

          <p className="text-xs text-muted">
            Local workspace
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-sm font-semibold text-primary">
          NS
        </div>
      </div>
    </header>
  );
}
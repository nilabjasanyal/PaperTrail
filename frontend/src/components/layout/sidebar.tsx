"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Layers3,
  LayoutDashboard,
  Files,
  Mic,
  GitPullRequest,
  History,
  ShieldCheck,
  Settings,
  Building2,
} from "lucide-react";

const navigationGroups = [
  {
    label: "Workspace",
    items: [
      {
        name: "Overview",
        href: "/",
        icon: LayoutDashboard,
      },
      {
        name: "Documents",
        href: "/documents",
        icon: Files,
      },
      {
        name: "Meetings",
        href: "/meetings",
        icon: Mic,
      },
      {
        name: "Proposed changes",
        href: "/changes",
        icon: GitPullRequest,
      },
      {
        name: "Version history",
        href: "/history",
        icon: History,
      },
    ],
  },
  {
    label: "Governance",
    items: [
      {
        name: "Compliance",
        href: "/compliance",
        icon: ShieldCheck,
      },
      {
        name: "Settings",
        href: "/settings",
        icon: Settings,
      },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-white md:flex">

      {/* Branding */}
      <div className="flex items-center gap-3 px-6 py-7">
        <Layers3
          size={30}
          className="text-teal-400"
        />

        <div>
          <h1 className="text-xl font-bold tracking-tight">
            PaperTrail
          </h1>

          <p className="text-[10px] text-slate-400">
            Every decision leaves a trail.
          </p>
        </div>
      </div>

      {/* Workspace */}
      <div className="mx-4 mb-8 flex items-center gap-3 rounded-lg border border-slate-700 p-3">
        <Building2 size={18} />

        <div>
          <p className="text-sm font-medium">
            Personal workspace
          </p>

          <p className="text-xs text-slate-400">
            Development
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8 overflow-y-auto px-3">
        {navigationGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {group.label}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(
                        `${item.href}/`
                      );

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={
                      isActive ? "page" : undefined
                    }
                    className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                      isActive
                        ? "bg-primary font-medium text-white"
                        : "text-slate-300 hover:bg-sidebar-hover hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 px-6 py-5">
        <p className="text-xs text-slate-400">
          PaperTrail v0.1.0
        </p>

        <p className="mt-1 text-[11px] text-slate-500">
          Development environment
        </p>
      </div>
    </aside>
  );
}
import Link from "next/link";

import {
  Files,
  Mic,
  GitPullRequest,
  ShieldAlert,
  FileUp,
  ArrowRight,
  Inbox,
} from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import { SystemHealth } from "@/components/dashboard/system-health";

export default function OverviewPage() {
  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Overview
        </h1>

        <p className="mt-2 text-muted">
          Manage your evolving organizational knowledge.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Documents"
          value="—"
          description="Document module pending"
          icon={Files}
        />

        <StatCard
          title="Meetings"
          value="—"
          description="Meeting module pending"
          icon={Mic}
        />

        <StatCard
          title="Pending changes"
          value="—"
          description="Change detection pending"
          icon={GitPullRequest}
        />

        <StatCard
          title="Compliance alerts"
          value="—"
          description="Compliance engine pending"
          icon={ShieldAlert}
        />
      </div>

      {/* Quick actions */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">
          Quick actions
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/documents"
            className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:border-primary"
          >
            <div className="rounded-xl bg-primary-light p-4">
              <FileUp size={24} className="text-primary" />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold">
                Manage documents
              </h3>

              <p className="mt-1 text-sm text-muted">
                Build your knowledge base.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-muted group-hover:text-primary"
            />
          </Link>

          <Link
            href="/meetings"
            className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-6 transition-colors hover:border-primary"
          >
            <div className="rounded-xl bg-primary-light p-4">
              <Mic size={24} className="text-primary" />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold">
                Manage meetings
              </h3>

              <p className="mt-1 text-sm text-muted">
                Capture decisions from conversations.
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-muted group-hover:text-primary"
            />
          </Link>
        </div>
      </section>

      {/* Recent activity and system health */}
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-border bg-surface p-6 xl:col-span-2">
          <h2 className="font-semibold">
            Recent activity
          </h2>

          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <div className="rounded-full bg-background p-4">
              <Inbox size={30} className="text-slate-400" />
            </div>

            <p className="mt-4 text-sm font-medium">
              Activity feed not available yet
            </p>

            <p className="mt-2 max-w-xs text-sm text-muted">
              Document updates, meeting decisions
              and version changes will appear here.
            </p>
          </div>
        </section>

        <SystemHealth />
      </div>

    </div>
  );
}
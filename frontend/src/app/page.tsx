export default function OverviewPage() {
  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Overview
        </h1>

        <p className="mt-2 text-muted">
          Welcome to PaperTrail. Every decision
          leaves a trail.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-8">
        <h2 className="text-lg font-semibold">
          Your workspace is ready
        </h2>

        <p className="mt-2 text-sm text-muted">
          Start managing documents, meetings
          and organizational knowledge.
        </p>
      </div>

    </div>
  );
}
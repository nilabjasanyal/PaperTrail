import { Sidebar } from "./sidebar";
import { Header } from "./header";

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">

      <Sidebar />

      <div className="min-w-0 flex-1">
        <Header />

        <main className="p-6 lg:p-8">
          {children}
        </main>
      </div>

    </div>
  );
}
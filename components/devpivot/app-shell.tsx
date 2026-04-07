import { AppSidebar } from "@/components/devpivot/app-sidebar";
import { MobileNav } from "@/components/devpivot/mobile-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <AppSidebar />
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
          <MobileNav />
          <span className="font-heading text-base font-semibold tracking-tight text-brand">
            DevPivot
          </span>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="animate-in fade-in-0 duration-300">{children}</div>
        </main>
      </div>
    </div>
  );
}

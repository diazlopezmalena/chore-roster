import Link from "next/link";
import { Home } from "lucide-react";

import { BottomNav, NavPendingIndicator, SettingsNavLink, TopNav } from "@/components/nav";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-4">
          <Link href="/" className="relative flex items-center gap-2 font-semibold">
            <Home className="h-4 w-4 text-primary" />
            Chore Roster
            <NavPendingIndicator />
          </Link>
          <div className="flex items-center gap-2">
            <TopNav />
            <SettingsNavLink />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 pb-24 md:pb-8">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}

"use client";

import { Settings } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function NavPendingIndicator() {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <span role="status">
      <span className="sr-only">Opening page</span>
      <span
        aria-hidden="true"
        className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary motion-safe:animate-pulse"
      />
    </span>
  );
}

/** Simple horizontal nav shown in the header on desktop, hidden on mobile. */
export function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
          className={cn(
            "relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            isActive(pathname, item.href)
              ? "bg-accent text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
          <NavPendingIndicator />
        </Link>
      ))}
    </nav>
  );
}

/** Fixed bottom tab bar shown on mobile, hidden on desktop. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium"
          >
            <span
              className={cn(
                "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                active && "bg-accent",
              )}
            >
              <Icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted-foreground")} />
            </span>
            <span className={active ? "text-primary" : "text-muted-foreground"}>
              {item.label}
            </span>
            <NavPendingIndicator />
          </Link>
        );
      })}
    </nav>
  );
}

export function SettingsNavLink() {
  const active = usePathname() === "/settings";

  return (
    <Link
      href="/settings"
      aria-label="Settings"
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-10 w-10 items-center justify-center rounded-md",
        active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-accent",
      )}
    >
      <Settings className="h-5 w-5" aria-hidden="true" />
      <NavPendingIndicator />
    </Link>
  );
}

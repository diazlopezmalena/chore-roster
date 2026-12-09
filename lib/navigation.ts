import type { LucideIcon } from "lucide-react";
import { CalendarDays, Home, ListChecks } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Today", href: "/", icon: CalendarDays },
  { label: "Chores", href: "/chores", icon: ListChecks },
  { label: "House", href: "/house", icon: Home },
];

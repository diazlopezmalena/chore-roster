import type { LucideIcon } from "lucide-react";
import { Settings, Users } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "House & Tasks", href: "/house", icon: Users },
  { label: "Settings", href: "/settings", icon: Settings },
];

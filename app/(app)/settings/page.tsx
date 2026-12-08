import { Info, Palette, Users } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { AppearanceToggle } from "@/components/appearance-toggle";
import { ResidentSwitcher } from "@/components/settings/resident-switcher";
import { NotificationSettings } from "@/components/settings/notification-settings";
import { createClient } from "@/lib/supabase/server";
import { getOrderedResidents } from "@/lib/rotation";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: house } = await supabase.from("houses").select("id").limit(1).maybeSingle();
  const residents = house ? await getOrderedResidents(supabase, house.id) : [];

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>

      <div className="overflow-hidden rounded-lg border">
        <div className="flex items-center justify-between px-4 py-4">
          <span className="flex items-center gap-3 text-sm font-medium">
            <Palette className="h-4 w-4 text-muted-foreground" />
            Appearance
          </span>
          <AppearanceToggle />
        </div>

        {residents.length > 0 && (
          <>
            <Separator />
            <ResidentSwitcher residents={residents} />
            <Separator />
            <NotificationSettings />
          </>
        )}

        <Separator />
        <div className="flex items-center justify-between px-4 py-4">
          <span className="flex items-center gap-3 text-sm font-medium">
            <Users className="h-4 w-4 text-muted-foreground" />
            Members
          </span>
          <span className="text-sm text-muted-foreground">Coming soon</span>
        </div>

        <Separator />
        <div className="flex items-center justify-between px-4 py-4">
          <span className="flex items-center gap-3 text-sm font-medium">
            <Info className="h-4 w-4 text-muted-foreground" />
            About
          </span>
          <span className="text-sm text-muted-foreground">Coming soon</span>
        </div>
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";

import { InviteConfirm } from "@/components/invite/invite-confirm";
import { createClient } from "@/lib/supabase/server";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: resident, error } = await supabase
    .from("residents")
    .select("id, name, rooms(id, name, residents(id, name))")
    .eq("invite_token", token)
    .maybeSingle()
    .overrideTypes<{
      rooms: { residents: { id: string; name: string }[] } | null;
    }, { merge: false }>();

  if (error) {
    console.error("Failed to load invite:", error.message);
  }

  if (!resident) {
    notFound();
  }

  const roommates = resident.rooms?.residents ?? [];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <InviteConfirm residents={roommates} />
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { setStoredResident } from "@/lib/resident-identity";

interface InviteConfirmProps {
  residents: { id: string; name: string }[];
}

export function InviteConfirm({ residents }: InviteConfirmProps) {
  const router = useRouter();

  function selectResident(resident: { id: string; name: string }) {
    setStoredResident(resident);
    router.push("/");
  }

  const [resident] = residents;
  if (residents.length === 1 && resident) {

    return (
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-2xl font-semibold">Are you {resident.name}?</h1>
        <div className="flex gap-2">
          <Button onClick={() => selectResident(resident)}>Yes, that&apos;s me</Button>
          <Button variant="outline" onClick={() => router.push("/")}>
            Not me
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <h1 className="text-2xl font-semibold">Who are you?</h1>
      <div className="flex w-full max-w-xs flex-col gap-2">
        {residents.map((resident) => (
          <Button
            key={resident.id}
            variant="outline"
            onClick={() => selectResident(resident)}
          >
            {resident.name}
          </Button>
        ))}
      </div>
    </div>
  );
}

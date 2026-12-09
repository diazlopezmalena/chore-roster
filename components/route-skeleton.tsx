import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className: string }) {
  return <div aria-hidden="true" className={cn("rounded-md bg-muted", className)} />;
}

export function RouteSkeleton({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <p role="status" className="sr-only">{label}</p>
      {children}
    </div>
  );
}

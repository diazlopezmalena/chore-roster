import { RouteSkeleton, SkeletonBlock } from "@/components/route-skeleton";

export default function SettingsLoading() {
  return (
    <RouteSkeleton label="Loading settings">
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
      <div className="divide-y overflow-hidden rounded-lg border motion-safe:animate-pulse">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="flex items-center justify-between p-4">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-5 w-20" />
          </div>
        ))}
      </div>
    </RouteSkeleton>
  );
}

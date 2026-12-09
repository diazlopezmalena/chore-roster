import { RouteSkeleton, SkeletonBlock } from "@/components/route-skeleton";

export default function ChoresLoading() {
  return (
    <RouteSkeleton label="Loading chores">
      <h1 className="text-3xl font-semibold tracking-tight">Chores</h1>
      <div className="space-y-4 motion-safe:animate-pulse">
        <SkeletonBlock className="h-9 w-56" />
        <SkeletonBlock className="h-20 w-full" />
        <SkeletonBlock className="h-20 w-full" />
        <SkeletonBlock className="h-20 w-full" />
      </div>
    </RouteSkeleton>
  );
}

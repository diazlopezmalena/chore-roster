import { RouteSkeleton, SkeletonBlock } from "@/components/route-skeleton";

export default function HomeLoading() {
  return (
    <RouteSkeleton label="Loading chore roster">
      <div className="space-y-2 motion-safe:animate-pulse">
        <h1 className="text-3xl font-semibold tracking-tight">Today’s chores</h1>
        <SkeletonBlock className="h-4 w-32" />
      </div>
      <div className="space-y-3 motion-safe:animate-pulse">
        <SkeletonBlock className="h-16 w-full" />
        <SkeletonBlock className="h-16 w-full" />
        <SkeletonBlock className="h-16 w-full" />
      </div>
    </RouteSkeleton>
  );
}

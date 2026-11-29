import { LoadingSkeletonState } from '@/components/shared/feedback/state-boundaries';

/**
 * Instant App Router Streaming Boundary for `(portal)` routes.
 * Ensures clicking any Sidebar or Administration link transitions the URL and active menu state immediately (0ms)
 * while Next.js compiles or streams the target route segment.
 */
export default function PortalRouteLoading() {
  return <LoadingSkeletonState rows={5} />;
}

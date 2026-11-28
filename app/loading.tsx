import { LandingSkeleton } from '@/components/Skeleton';

// Shown while the gate prices are fetched, so the first paint has the page's shape.
export default function Loading() {
  return <LandingSkeleton />;
}

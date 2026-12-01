import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/states";
import { MapView } from "@/components/views/map-view";

export const metadata: Metadata = { title: "نقشه ترمینال" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MapView />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { InspectionsView } from "@/components/views/inspections";

export const metadata: Metadata = { title: "بازرسی‌ها" };

export default function Page() {
  return <InspectionsView />;
}

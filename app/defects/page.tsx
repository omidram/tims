import type { Metadata } from "next";
import { DefectsView } from "@/components/views/defects";

export const metadata: Metadata = { title: "پرونده‌های نقص" };

export default function Page() {
  return <DefectsView />;
}

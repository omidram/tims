import type { Metadata } from "next";
import { DashboardView } from "@/components/views/dashboard";

export const metadata: Metadata = { title: "داشبورد شیفت" };

export default function Page() {
  return <DashboardView />;
}

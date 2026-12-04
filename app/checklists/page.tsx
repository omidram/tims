import type { Metadata } from "next";
import { ChecklistsView } from "@/components/views/checklists";

export const metadata: Metadata = { title: "چک‌لیست‌ها" };

export default function Page() {
  return <ChecklistsView />;
}

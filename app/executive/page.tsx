import type { Metadata } from "next";
import { ExecutiveView } from "@/components/views/executive";

export const metadata: Metadata = { title: "نمای مدیران ارشد" };

export default function Page() {
  return <ExecutiveView />;
}

import type { Metadata } from "next";
import { InspectionRunner } from "@/components/views/inspection-runner";

export const metadata: Metadata = { title: "اجرای بازرسی" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InspectionRunner id={id} />;
}

import type { Metadata } from "next";
import { DefectDetail } from "@/components/views/defect-detail";

export const metadata: Metadata = { title: "پرونده نقص" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DefectDetail id={id} />;
}

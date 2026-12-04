import type { Metadata } from "next";
import { OrganizationView } from "@/components/views/organization";

export const metadata: Metadata = { title: "ساختار و دسترسی" };

export default function Page() {
  return <OrganizationView />;
}

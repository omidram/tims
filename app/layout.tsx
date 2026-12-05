import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/shell/app-shell";
import { TimsProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: {
    default: "TIMS | سامانه پایش و مدیریت ترمینال",
    template: "%s | TIMS",
  },
  description: "سامانه جامع بازرسی و مدیریت ترمینال شهر فرودگاهی امام خمینی (ره)",
};

export const viewport: Viewport = {
  themeColor: "#0c1a2c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="stylesheet" href="/tims.css" />
      </head>
      <body>
        <TimsProvider>
          <AppShell>{children}</AppShell>
        </TimsProvider>
      </body>
    </html>
  );
}

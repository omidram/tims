import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { AppShell } from "@/components/shell/app-shell";
import { TimsProvider } from "@/lib/store";
import "./globals.css";

const vazir = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-vazir",
});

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
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body className={vazir.className}>
        <TimsProvider>
          <AppShell>{children}</AppShell>
        </TimsProvider>
      </body>
    </html>
  );
}

"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ fontFamily: "Tahoma, sans-serif", background: "#eef3f7", color: "#152536", padding: 32 }}>
        <h1 style={{ fontSize: 22 }}>سامانه موقتاً در دسترس نیست</h1>
        <p>خطای غیرمنتظره در پوسته برنامه رخ داده است.</p>
        <button type="button" onClick={() => retry()} style={{ minHeight: 40, padding: "0 14px" }}>
          تلاش دوباره
        </button>
      </body>
    </html>
  );
}

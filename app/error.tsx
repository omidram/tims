"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="state error-state">
      <strong>بارگذاری این بخش متوقف شد</strong>
      <p>اطلاعات عملیاتی این صفحه در دسترس نیست. می‌توانید دوباره تلاش کنید. بقیه بخش‌های شیفت باز می‌مانند.</p>
      <button className="btn" type="button" onClick={() => retry()}>
        تلاش دوباره
      </button>
    </div>
  );
}

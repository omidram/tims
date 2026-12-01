"use client";

import { useEffect, useState } from "react";

const ANCHOR = Date.parse("2026-12-01T12:30:00+03:30");

export function useNow() {
  const [now, setNow] = useState(ANCHOR);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

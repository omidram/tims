"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { useTims } from "@/lib/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { toasts, dismissToast } = useTims();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    const stored = window.localStorage.getItem("tims-sidebar");
    if (stored === "collapsed") setCollapsed(true);
  }, []);

  return (
    <div className={`shell ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "nav-open" : ""}`}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => {
          setCollapsed((value) => {
            const next = !value;
            window.localStorage.setItem("tims-sidebar", next ? "collapsed" : "open");
            return next;
          });
        }}
      />
      {mobileOpen ? <button className="scrim" type="button" aria-label="بستن منو" onClick={() => setMobileOpen(false)} /> : null}
      <div className="workspace">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="content">{children}</main>
      </div>
      <div className="toast-wrap" aria-live="polite">
        {toasts.map((item) => (
          <button key={item.id} className={`toast tone-${item.tone}`} type="button" onClick={() => dismissToast(item.id)}>
            {item.text}
          </button>
        ))}
      </div>
    </div>
  );
}

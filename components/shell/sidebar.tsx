"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icons } from "@/components/icons";
import { CURRENT_USER } from "@/lib/catalog";
import { terminalHealth } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import { faNum, healthBand } from "@/lib/format";

const GROUPS = [
  {
    label: "عملیات شیفت",
    items: [
      { href: "/", label: "داشبورد شیفت", icon: Icons.grid },
      { href: "/inspections", label: "بازرسی‌ها", icon: Icons.clipboard },
      { href: "/defects", label: "پرونده‌های نقص", icon: Icons.flag },
      { href: "/map", label: "نقشه ترمینال", icon: Icons.map },
    ],
  },
  {
    label: "کنترل و گزارش",
    items: [
      { href: "/checklists", label: "چک‌لیست‌ها", icon: Icons.layers },
      { href: "/reports", label: "گزارش‌ها", icon: Icons.file },
      { href: "/organization", label: "ساختار و دسترسی", icon: Icons.users },
      { href: "/executive", label: "نمای مدیران ارشد", icon: Icons.chart },
    ],
  },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const path = usePathname();
  const { defects, inspections } = useTims();
  const now = useNow();
  const pending = defects.filter((defect) => defect.status === "pending_approval").length;
  const health = terminalHealth("salam", defects, inspections, now);
  const band = healthBand(health.score);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">T</div>
        <div className="brand-text">
          <b>TIMS</b>
          <small>پایش و مدیریت ترمینال</small>
        </div>
      </div>
      <nav className="nav" aria-label="ناوبری اصلی">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.items.map((item) => {
              const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} className={`nav-link ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined} title={item.label}>
                  <span className="nav-ico">{item.icon}</span>
                  <span className="nav-text">{item.label}</span>
                  {item.href === "/defects" && pending > 0 ? <span className="nav-count">{faNum(pending)}</span> : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="side-foot">
        <div className="side-user">
          <span className="avatar">{CURRENT_USER.initials}</span>
          <span className="side-copy">
            <b>{CURRENT_USER.name}</b>
            <span className="role-chip">{CURRENT_USER.role}</span>
          </span>
        </div>
        <div className="side-card">
          <strong>
            <i className="health-dot" style={{ background: band.tone === "green" ? "#1aa36a" : band.tone === "amber" ? "#d28a22" : band.tone === "red" ? "#d4545b" : "#7eb6e8" }} />
            ترمینال سلام
          </strong>
          <span className="side-copy">امتیاز سلامت {faNum(health.score)} · {band.label}</span>
        </div>
        <button className="collapse-btn" type="button" onClick={onToggle} aria-pressed={collapsed}>
          <span aria-hidden="true">{collapsed ? "»" : "«"}</span>
          <span className="side-copy">{collapsed ? "باز کردن" : "جمع کردن منو"}</span>
        </button>
      </div>
    </aside>
  );
}

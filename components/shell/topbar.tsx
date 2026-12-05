"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icons } from "@/components/icons";
import { CURRENT_USER, EQUIPMENT, locationLabel, ZONES } from "@/lib/catalog";
import { faNum, formatClock, formatJalaliLong, formatRelative } from "@/lib/format";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const { defects, inspections, notices, markNotice } = useTims();
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const now = useNow();

  const crumbs = useMemo(() => {
    const items: { href?: string; label: string }[] = [{ href: "/", label: "عملیات ترمینال" }];
    if (path === "/") items.push({ label: "داشبورد شیفت" });
    else if (path === "/inspections") items.push({ label: "بازرسی‌ها" });
    else if (path.startsWith("/inspections/")) {
      const id = path.split("/")[2];
      items.push({ href: "/inspections", label: "بازرسی‌ها" }, { label: id });
    } else if (path === "/defects") items.push({ label: "پرونده‌های نقص" });
    else if (path.startsWith("/defects/")) {
      const id = path.split("/")[2];
      items.push({ href: "/defects", label: "پرونده‌های نقص" }, { label: id });
    }     else if (path === "/map") items.push({ label: "نقشه ترمینال" });
    else if (path === "/checklists") items.push({ label: "چک‌لیست‌ها" });
    else if (path === "/reports") items.push({ label: "گزارش‌ها" });
    else if (path === "/organization") items.push({ label: "ساختار و دسترسی" });
    else if (path === "/executive") items.push({ label: "نمای مدیران ارشد" });
    return items;
  }, [path]);

  const results = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return [];
    const defectHits = defects
      .filter((defect) => `${defect.id} ${defect.title} ${defect.department} ${locationLabel(defect.zoneId)}`.includes(q))
      .slice(0, 5)
      .map((defect) => ({ href: `/defects/${defect.id}`, title: defect.title, meta: defect.id }));
    const inspectionHits = inspections
      .filter((inspection) => `${inspection.id} ${inspection.title} ${inspection.inspector}`.includes(q))
      .slice(0, 4)
      .map((inspection) => ({ href: `/inspections/${inspection.id}`, title: inspection.title, meta: inspection.id }));
    const zoneHits = ZONES.filter((zone) => zone.name.includes(q)).slice(0, 3).map((zone) => ({
      href: `/map?terminal=${zone.terminalId}&zone=${zone.id}`,
      title: zone.name,
      meta: "محدوده",
    }));
    const equipHits = EQUIPMENT.filter((item) => `${item.name} ${item.code}`.includes(q)).slice(0, 3).map((item) => ({
      href: `/map?terminal=${ZONES.find((zone) => zone.id === item.zoneId)?.terminalId ?? "salam"}&zone=${item.zoneId}&equip=${item.id}`,
      title: item.name,
      meta: item.code,
    }));
    const pageHits = [
      { href: "/map", title: "پلان ورودی و ترانزیت", meta: "نقشه" },
      { href: "/checklists", title: "چک‌لیست‌های بازرسی", meta: "چک‌لیست" },
      { href: "/reports", title: "گزارش عملیات", meta: "گزارش" },
      { href: "/organization", title: "ساختار و دسترسی", meta: "نقش" },
    ].filter((item) => `${item.title} ${item.meta}`.includes(q));
    const placeHits = [...zoneHits, ...equipHits];
    return [
      ...defectHits.map((item) => ({ ...item, group: "پرونده" })),
      ...inspectionHits.map((item) => ({ ...item, group: "بازرسی" })),
      ...placeHits.map((item) => ({ ...item, group: "مکان" })),
      ...pageHits.map((item) => ({ ...item, group: "بخش" })),
    ];
  }, [defects, inspections, query]);

  const unread = notices.filter((notice) => notice.unread).length;

  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        <button className="icon-btn menu-only" type="button" onClick={onMenu} aria-label="باز کردن منو">
          {Icons.menu}
        </button>
        <nav className="crumb" aria-label="مسیر">
          <ol>
            {crumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`}>
                {index > 0 ? <span aria-hidden="true"> / </span> : null}
                {crumb.href && index < crumbs.length - 1 ? <Link href={crumb.href}>{crumb.label}</Link> : <b>{crumb.label}</b>}
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <div className="top-tools">
        <div className="search">
          <span className="search-ico">{Icons.search}</span>
          <input
            id="global-search"
            name="q"
            value={query}
            placeholder="جستجوی پرونده، بازدید یا محل"
            aria-label="جستجوی سراسری"
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
          />
          {searchOpen && query.trim().length >= 2 ? (
            <div className="search-pop" role="listbox">
              {results.length === 0 ? <p className="muted" style={{ padding: 8 }}>موردی برای این عبارت پیدا نشد.</p> : null}
              {results.map((result) => (
                <button
                  key={`${result.href}-${result.title}`}
                  type="button"
                  onClick={() => {
                    router.push(result.href);
                    setSearchOpen(false);
                    setQuery("");
                  }}
                >
                  <b>{result.title}</b>
                  <small className="muted"> {result.group} · <span className="ltr">{result.meta}</span></small>
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <span className="clock muted">{formatJalaliLong(now)}</span>
        <div style={{ position: "relative" }}>
          <button className="icon-btn" type="button" aria-label="اعلان‌ها" onClick={() => { setNoticeOpen((value) => !value); setProfileOpen(false); }}>
            {Icons.bell}
            {unread > 0 ? <span className="dot">{faNum(unread)}</span> : null}
          </button>
          {noticeOpen ? (
            <>
              <button className="popover-back" aria-label="بستن اعلان‌ها" onClick={() => setNoticeOpen(false)} />
              <div className="menu-pop notices">
                <div className="panel-head">
                  <strong>مرکز اعلان</strong>
                  <button className="btn btn-ghost btn-small" type="button" onClick={() => markNotice()}>خواندن همه</button>
                </div>
                {notices.map((item) => (
                  <Link key={item.id} href={item.href} className={`notice ${item.unread ? "unread" : ""}`} onClick={() => { markNotice(item.id); setNoticeOpen(false); }}>
                    <b>{item.title}</b>
                    <span className="muted">{item.body}</span>
                    <small className="muted">{formatRelative(item.at, now)}</small>
                  </Link>
                ))}
              </div>
            </>
          ) : null}
        </div>
        <div style={{ position: "relative" }}>
          <button className="profile-btn" type="button" onClick={() => { setProfileOpen((value) => !value); setNoticeOpen(false); }} aria-haspopup="menu" aria-label={`${CURRENT_USER.name}، ${CURRENT_USER.role}`}>
            <span className="avatar">{CURRENT_USER.initials}</span>
            <span className="profile-copy">
              <b>{CURRENT_USER.name}</b>
              <small>{CURRENT_USER.scope}</small>
            </span>
            <span className="role-chip">{CURRENT_USER.role}</span>
          </button>
          {profileOpen ? (
            <>
              <button className="popover-back" aria-label="بستن نمایه" onClick={() => setProfileOpen(false)} />
              <div className="menu-pop" role="menu">
                <strong>{CURRENT_USER.name}</strong>
                <p><span className="role-chip">{CURRENT_USER.role}</span></p>
                <p className="muted">محدوده: {CURRENT_USER.scope}</p>
                <p className="muted">کد پرسنلی <span className="ltr">{CURRENT_USER.code}</span></p>
                <p>شیفت {CURRENT_USER.shift}، {formatClock(CURRENT_USER.shiftStart)} تا {formatClock(CURRENT_USER.shiftEnd)}</p>
                <p className="muted">جانشین شیفت: {CURRENT_USER.deputy}</p>
                <p className="muted">این نقش می‌تواند رفع نقص را تأیید یا رد کند. بستن پرونده با نقش دیگری انجام نمی‌شود.</p>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}

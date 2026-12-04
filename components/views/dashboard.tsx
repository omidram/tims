"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Donut, FlowChart, HealthRing, MonthColumns } from "@/components/charts";
import { Badge, Kpi, PageHeader, Panel } from "@/components/ui";
import { TERMINALS, locationLabel, zoneById } from "@/lib/catalog";
import { faNum, formatHours, formatPercent, formatRelative, healthBand, PRIORITY_LABEL, priorityTone, slaView, STATUS_LABEL, tehranParts } from "@/lib/format";
import { activityFeed, avgResolutionHours, compliance, dailyFlow, departmentStats, executiveBrief, inspectionStats, isOpen, isOverdue, monthlyFlow, networkHealth, scopeDefects, slaByPriority, terminalHealth } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import type { DefectStatus, Priority } from "@/lib/types";

const PRIORITY_COLOR: Record<Priority, string> = {
  critical: "#c2353c",
  high: "#d28a22",
  medium: "#1a6fbf",
  low: "#7d8fa1",
};

const PIPE: DefectStatus[] = ["new", "assigned", "in_progress", "pending_approval", "rejected"];

function isShiftDay(iso: string) {
  const parts = tehranParts(iso);
  return parts.year === 2026 && parts.month === 12 && parts.day === 1;
}

export function DashboardView() {
  const { defects, inspections } = useTims();
  const [terminalId, setTerminalId] = useState("salam");
  const now = useNow();
  const scoped = useMemo(() => scopeDefects(defects, terminalId || undefined), [defects, terminalId]);
  const open = scoped.filter((defect) => isOpen(defect));
  const critical = open.filter((defect) => defect.priority === "critical");
  const overdue = open.filter((defect) => isOverdue(defect, now));
  const pending = open.filter((defect) => defect.status === "pending_approval");
  const repeats = open.filter((defect) => defect.repeatCount > 1);
  const inspectionsView = inspectionStats(inspections, terminalId || undefined);
  const sla = compliance(scoped, now);
  const resolution = avgResolutionHours(scoped.filter((defect) => defect.status === "closed"));
  const health = terminalId ? terminalHealth(terminalId, defects, inspections, now) : networkHealth(defects, inspections, now);
  const band = healthBand(health.score);
  const trend = dailyFlow(scoped);
  const months = monthlyFlow(scoped);
  const departments = departmentStats(defects, terminalId || undefined, now);
  const priorities = slaByPriority(scoped, now);
  const briefRows = executiveBrief(defects, inspections, now).rows;
  const scopeName = TERMINALS.find((item) => item.id === terminalId)?.name ?? "هر سه ترمینال";
  const visits = inspections.filter((item) => (!terminalId || item.terminalId === terminalId) && isShiftDay(item.scheduledAt));
  const remainingVisits = visits.filter((item) => item.status !== "completed");
  const feed = activityFeed(scoped, inspections.filter((item) => !terminalId || item.terminalId === terminalId));
  const weakest = [...departments].sort((a, b) => a.sla - b.sla)[0];
  const today = trend[trend.length - 1];
  const zones = [...open.reduce((map, defect) => {
    const current = map.get(defect.zoneId) ?? { id: defect.zoneId, name: zoneById(defect.zoneId).name, count: 0, critical: 0 };
    current.count += 1;
    if (defect.priority === "critical") current.critical += 1;
    map.set(defect.zoneId, current);
    return map;
  }, new Map<string, { id: string; name: string; count: number; critical: number }>()).values()]
    .sort((a, b) => b.count - a.count || b.critical - a.critical)
    .slice(0, 6);
  const zoneMax = Math.max(1, ...zones.map((zone) => zone.count));
  const priorityParts = (["critical", "high", "medium", "low"] as Priority[]).map((priority) => ({
    label: PRIORITY_LABEL[priority],
    value: open.filter((defect) => defect.priority === priority).length,
    color: PRIORITY_COLOR[priority],
  }));
  const decisions = [...pending, ...overdue.filter((defect) => defect.status !== "pending_approval")]
    .sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt))
    .slice(0, 5);

  const brief = [
    pending.length ? `${faNum(pending.length)} پرونده منتظر تأیید مدیر است و تا تأیید، بسته نمی‌شود` : "پرونده‌ای منتظر تأیید مدیر نیست",
    overdue.length ? `${faNum(overdue.length)} پرونده از مهلت گذشته` : "پرونده بازی از مهلت نگذشته",
    weakest ? `پایین‌ترین رعایت مهلت در ${weakest.name} است (${formatPercent(weakest.sla)})` : "",
  ].filter(Boolean).join(". ") + ".";

  return (
    <div>
      <PageHeader
        eyebrow={`شهر فرودگاهی امام خمینی (ره) · ${scopeName}`}
        title="فرمان شیفت"
        lede="آنچه مدیر باید همین شیفت تصمیم بگیرد: تأیید رفع، مهلت‌های ردشده، و سالن‌هایی که نقص در آن‌ها جمع شده است."
        actions={
          <div className="seg" role="tablist" aria-label="محدوده ترمینال">
            <button type="button" className={terminalId === "" ? "is-on" : ""} onClick={() => setTerminalId("")}>شبکه</button>
            {TERMINALS.map((terminal) => (
              <button key={terminal.id} type="button" className={terminalId === terminal.id ? "is-on" : ""} onClick={() => setTerminalId(terminal.id)}>
                {terminal.name}
              </button>
            ))}
          </div>
        }
      />

      <section className="dash-hero">
        <HealthRing score={health.score} label={band.label} tone={band.tone} />
        <div>
          <p className="dash-kicker">خلاصه مدیریتی</p>
          <p className="dash-brief">{brief}</p>
          <div className="decision-row">
            <Link className="decision-chip" href="/defects">
              <b>{faNum(pending.length)}</b>
              <span>منتظر تأیید شما</span>
            </Link>
            <Link className="decision-chip" href="/defects">
              <b>{faNum(overdue.length)}</b>
              <span>عبور از مهلت</span>
            </Link>
            <Link className="decision-chip" href="/inspections">
              <b>{faNum(remainingVisits.length)}</b>
              <span>بازدید ناتمام امروز</span>
            </Link>
            <Link className="decision-chip" href="/reports">
              <b>{faNum(repeats.length)}</b>
              <span>نقص تکرارشونده باز</span>
            </Link>
          </div>
        </div>
        <div className="term-meters" aria-label="سلامت ترمینال‌ها">
          {briefRows.map((row) => {
            const rowBand = healthBand(row.score);
            return (
              <button key={row.id} type="button" className={terminalId === row.id ? "is-on" : ""} onClick={() => setTerminalId(row.id)}>
                <span>{row.name}</span>
                <b>{faNum(row.score)}</b>
                <i><em className={`tone-${rowBand.tone}`} style={{ width: `${row.score}%` }} /></i>
                <small>{rowBand.label}</small>
              </button>
            );
          })}
        </div>
      </section>

      <div className="kpi-grid">
        <Kpi label="تکمیل برنامه آذر" value={formatPercent(inspectionsView.completion)} hint={`${faNum(inspectionsView.completed)} از ${faNum(inspectionsView.total)} بازدید`} tone="blue" />
        <Kpi tone="amber" label="بازدید روی زمین" value={faNum(inspectionsView.inProgress)} hint={`${faNum(inspectionsView.scheduled)} مورد هنوز شروع نشده`} />
        <Kpi tone="red" label="بحرانی باز" value={faNum(critical.length)} hint="ایمنی، حریق یا انسداد مسیر" />
        <Kpi tone={sla >= 85 ? "green" : sla >= 70 ? "amber" : "red"} label="رعایت SLA" value={formatPercent(sla)} hint="بسته در مهلت، یا هنوز سررسید نشده" />
        <Kpi label="میانگین زمان رفع" value={formatHours(resolution)} hint="فقط پرونده‌های بسته‌شده این محدوده" />
        <Kpi tone="ink" label="ثبت خالص امروز" value={faNum((today?.opened ?? 0) - (today?.closed ?? 0))} hint={`${faNum(today?.opened ?? 0)} ثبت و ${faNum(today?.closed ?? 0)} بسته`} />
      </div>

      <div className="dash-grid">
        <Panel className="span-8" title="روند ۱۴ روز" extra={<span className="legend"><span><i className="swatch" style={{ background: "#1a6fbf" }} />ثبت</span><span><i className="swatch" style={{ background: "#0e8a5b" }} />بسته</span></span>}>
          <FlowChart rows={trend} />
          <p className="muted">ستون آبی پرونده تازه‌ثبت است و ستون سبز همان روز بسته شده. امروز {scopeName} {faNum(today?.opened ?? 0)} پرونده جدید گرفته و {faNum(today?.closed ?? 0)} پرونده بسته است.</p>
        </Panel>
        <Panel className="span-4" title="ترکیب نواقص باز">
          <Donut parts={priorityParts} center={faNum(open.length)} caption="باز" />
        </Panel>

        <Panel className="span-7" title="پرونده‌ها در گردش کار">
          <div className="pipe">
            {PIPE.map((status) => {
              const count = open.filter((defect) => defect.status === status).length;
              return (
                <div key={status} className={`pipe-seg status-${status}`} style={{ flexGrow: Math.max(count, 0.35) }}>
                  <b>{faNum(count)}</b>
                  <span>{STATUS_LABEL[status]}</span>
                </div>
              );
            })}
          </div>
          <p className="muted">مرحله «منتظر تأیید» فقط با نقش مدیر ترمینال جلو می‌رود. بازگشت برای اصلاح یعنی رفع قبلی پذیرفته نشده است.</p>
        </Panel>
        <Panel className="span-5" title="مهلت به تفکیک اولویت">
          <div className="sla-bars">
            {priorities.map((row) => (
              <div key={row.priority}>
                <div className="sla-meta">
                  <span>{PRIORITY_LABEL[row.priority]}</span>
                  <b>{formatPercent(row.sla)}</b>
                </div>
                <div className="sla-track" title={`${faNum(row.met)} داخل مهلت، ${faNum(row.breached)} خارج`}>
                  <i className="is-met" style={{ width: row.total ? `${(row.met / row.total) * 100}%` : "0%" }} />
                  <i className="is-late" style={{ width: row.total ? `${(row.breached / row.total) * 100}%` : "0%" }} />
                </div>
                <small className="muted">{faNum(row.met)} داخل مهلت · {faNum(row.breached)} خارج</small>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="span-5" title="سالن‌های تحت فشار" extra={<Link href="/map">نقشه</Link>}>
          {zones.length === 0 ? <p className="muted">در این محدوده نقص باز نیست.</p> : (
            <div className="zone-bars">
              {zones.map((zone) => (
                <Link key={zone.id} href={`/map?zone=${zone.id}`}>
                  <span>{zone.name}</span>
                  <i><em style={{ width: `${(zone.count / zoneMax) * 100}%` }} /></i>
                  <b>{faNum(zone.count)}</b>
                </Link>
              ))}
            </div>
          )}
        </Panel>
        <Panel className="span-7" title="روند ماهانه ثبت و بستن" extra={<span className="legend"><span><i className="swatch" style={{ background: "#1a6fbf" }} />ثبت</span><span><i className="swatch" style={{ background: "#0e8a5b" }} />بسته</span></span>}>
          <MonthColumns rows={months} />
        </Panel>

        <Panel className="span-7" title="عملکرد واحد مسئول" extra={<span className="muted">رعایت مهلت</span>}>
          <div className="rank">
            {departments.map((row) => (
              <div key={row.name}>
                <div className="rank-row">
                  <span className="rank-count"><b>{faNum(row.open)}</b><small>باز</small></span>
                  <div>
                    <strong>{row.name}</strong>
                    <div className={`rank-track ${row.sla >= 90 ? "good" : row.sla >= 80 ? "warn" : "bad"}`}>
                      <span style={{ width: `${row.sla}%` }} />
                    </div>
                  </div>
                  <b>{formatPercent(row.sla)}</b>
                </div>
                <p className="muted">{faNum(row.overdue)} تأخیر باز · {faNum(row.closed)} بسته · میانگین رفع {formatHours(row.avg)}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="span-5" title="صف تصمیم این شیفت" extra={<Link href="/defects">میز کار</Link>}>
          {decisions.length === 0 ? <p className="muted">مورد فوری برای تأیید یا پیگیری مهلت نیست.</p> : (
            <div className="incident">
              {decisions.map((defect) => {
                const view = slaView(defect.dueAt, now, defect.closedAt);
                return (
                  <Link key={defect.id} href={`/defects/${defect.id}`}>
                    <Badge tone={defect.status === "pending_approval" ? "amber" : priorityTone(defect.priority)}>
                      {defect.status === "pending_approval" ? "تأیید" : PRIORITY_LABEL[defect.priority]}
                    </Badge>
                    <span>
                      <b>{defect.title}</b>
                      <small className="muted" style={{ display: "block" }}>{locationLabel(defect.zoneId)}</small>
                    </span>
                    <Badge tone={view.tone}>{view.text}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
          {remainingVisits.length > 0 ? (
            <div className="shift-left">
              <b>بازدیدهای ناتمام</b>
              {remainingVisits.slice(0, 3).map((item) => (
                <Link key={item.id} href={`/inspections/${item.id}`}>{item.title}</Link>
              ))}
            </div>
          ) : null}
        </Panel>

        <Panel className="span-12" title="فعالیت ثبت‌شده شیفت">
          <div className="feed feed-wide">
            {feed.map((item) => (
              <Link key={item.id} href={item.href} className="feed-item">
                <span><b>{item.actor}</b> <span className="muted">{item.text}</span></span>
                <small className="muted">{formatRelative(item.at, now)}</small>
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

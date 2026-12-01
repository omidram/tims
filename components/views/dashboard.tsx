"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Kpi, PageHeader, Panel } from "@/components/ui";
import { TERMINALS, locationLabel } from "@/lib/catalog";
import { faNum, formatHours, formatPercent, formatRelative, healthBand, priorityTone, PRIORITY_LABEL, slaView } from "@/lib/format";
import { activityFeed, avgResolutionHours, compliance, dailyFlow, departmentStats, inspectionStats, isOpen, isOverdue, networkHealth, scopeDefects, terminalHealth } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";

export function DashboardView() {
  const { defects, inspections } = useTims();
  const [terminalId, setTerminalId] = useState("salam");
  const now = useNow();
  const scoped = useMemo(() => scopeDefects(defects, terminalId || undefined), [defects, terminalId]);
  const open = scoped.filter((defect) => isOpen(defect));
  const critical = open.filter((defect) => defect.priority === "critical");
  const overdue = open.filter((defect) => isOverdue(defect, now));
  const inspectionsView = inspectionStats(inspections, terminalId || undefined);
  const sla = compliance(scoped, now);
  const resolution = avgResolutionHours(scoped.filter((defect) => defect.status === "closed"));
  const health = terminalId ? terminalHealth(terminalId, defects, inspections, now) : networkHealth(defects, inspections, now);
  const band = healthBand(health.score);
  const trend = dailyFlow(scoped);
  const max = Math.max(1, ...trend.flatMap((row) => [row.opened, row.closed]));
  const departments = departmentStats(defects, terminalId || undefined, now);
  const feed = activityFeed(scoped, inspections.filter((inspection) => !terminalId || inspection.terminalId === terminalId));

  return (
    <div>
      <PageHeader
        eyebrow="شهر فرودگاهی امام خمینی (ره) · شیفت صبح"
        title="داشبورد عملیات ترمینال"
        lede="وضعیت بازدیدها، نواقص باز و مهلت‌های امروز. اعداد از همین پرونده‌ها محاسبه شده‌اند."
        actions={
          <div className="seg" role="tablist" aria-label="محدوده ترمینال">
            <button type="button" className={terminalId === "" ? "is-on" : ""} onClick={() => setTerminalId("")}>همه</button>
            {TERMINALS.map((terminal) => (
              <button key={terminal.id} type="button" className={terminalId === terminal.id ? "is-on" : ""} onClick={() => setTerminalId(terminal.id)}>
                {terminal.name}
              </button>
            ))}
          </div>
        }
      />
      <div className="kpi-grid">
        <Kpi label="کل بازرسی‌های آذر" value={faNum(inspectionsView.total)} hint={`${faNum(inspectionsView.todayDone)} بازدید امروز تمام شده`} />
        <Kpi tone="green" label="بازرسی‌های تکمیل‌شده" value={faNum(inspectionsView.completed)} hint={`${formatPercent(inspectionsView.completion)} برنامه ماه`} />
        <Kpi tone="amber" label="نواقص باز" value={faNum(open.length)} hint={`${faNum(inspectionsView.inProgress)} بازدید هنوز روی زمین است`} />
        <Kpi tone="red" label="نواقص بحرانی" value={faNum(critical.length)} hint="ایمنی یا انسداد مسیر خروج" />
        <Kpi tone="red" label="نواقص دارای تأخیر" value={faNum(overdue.length)} hint="مهلت SLA رد شده و پرونده باز است" />
        <Kpi tone="green" label="رعایت SLA" value={formatPercent(sla)} hint="بسته در مهلت یا هنوز داخل مهلت" />
        <Kpi label="میانگین زمان رفع" value={formatHours(resolution)} hint="فقط پرونده‌های بسته‌شده" />
        <Kpi tone={band.tone} label="امتیاز سلامت" value={faNum(health.score)} hint={band.label} />
      </div>
      <div className="split">
        <Panel title="روند ۱۴ روز نقص" extra={<span className="legend"><span><i className="swatch" style={{ background: "#1a6fbf" }} />ثبت</span><span><i className="swatch" style={{ background: "#8fd0b4" }} />بسته</span></span>}>
          <div className="trend" aria-hidden="true">
            {trend.map((row) => (
              <div key={row.key} className="trend-col" title={`${row.key}: ثبت ${row.opened}، بسته ${row.closed}`}>
                <div className="trend-bars">
                  <i className="bar bar-open" style={{ height: `${(row.opened / max) * 100}%` }} />
                  <i className="bar bar-close" style={{ height: `${(row.closed / max) * 100}%` }} />
                </div>
                <span>{row.label}</span>
              </div>
            ))}
          </div>
          <table className="sr-only">
            <caption>روند روزانه ثبت و بستن نقص</caption>
            <tbody>
              {trend.map((row) => (
                <tr key={row.key}><td>{row.label}</td><td>{faNum(row.opened)} ثبت</td><td>{faNum(row.closed)} بسته</td></tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="عملکرد واحدها" extra={<span className="muted">رعایت SLA</span>}>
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
                <p className="muted">{faNum(row.overdue)} تأخیر باز · میانگین رفع {formatHours(row.avg)}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="split">
        <Panel title="نواقص بحرانی باز" extra={<Link href="/defects">میز کار نقص</Link>}>
          {critical.length === 0 ? <p className="muted">در این محدوده نقص بحرانی باز نیست.</p> : (
            <div className="incident">
              {critical.map((defect) => {
                const sla = slaView(defect.dueAt, now, defect.closedAt);
                return (
                  <Link key={defect.id} href={`/defects/${defect.id}`}>
                    <Badge tone={priorityTone(defect.priority)}>{PRIORITY_LABEL[defect.priority]}</Badge>
                    <span>
                      <b>{defect.title}</b>
                      <small className="muted" style={{ display: "block" }}>{locationLabel(defect.zoneId)} · {defect.assignee}</small>
                    </span>
                    <Badge tone={sla.tone}>{sla.text}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </Panel>
        <Panel title="فعالیت اخیر شیفت">
          <div className="feed">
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

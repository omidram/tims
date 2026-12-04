"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/states";
import { Badge, Kpi, PageHeader, Panel } from "@/components/ui";
import { DEPARTMENTS, TERMINALS } from "@/lib/catalog";
import { faNum, formatJalali, formatPercent, PRIORITY_LABEL, priorityTone, STATUS_LABEL } from "@/lib/format";
import { compliance, departmentStats, isOpen, isOverdue, slaByPriority } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import type { Priority } from "@/lib/types";

const PRIORITIES: Priority[] = ["critical", "high", "medium", "low"];

export function ReportsView() {
  const { defects, inspections } = useTims();
  const now = useNow();
  const [terminalId, setTerminalId] = useState("salam");
  const [department, setDepartment] = useState("");
  const [priority, setPriority] = useState<Priority | "">("");

  const scoped = useMemo(() => {
    return defects.filter((defect) => {
      if (terminalId && defect.terminalId !== terminalId) return false;
      if (department && defect.department !== department) return false;
      if (priority && defect.priority !== priority) return false;
      return true;
    });
  }, [defects, terminalId, department, priority]);

  const open = scoped.filter((defect) => isOpen(defect));
  const overdue = open.filter((defect) => isOverdue(defect, now));
  const repeats = scoped.filter((defect) => defect.repeatCount > 1).sort((a, b) => b.repeatCount - a.repeatCount);
  const visits = inspections.filter((item) => !terminalId || item.terminalId === terminalId);
  const done = visits.filter((item) => item.status === "completed").length;
  const units = departmentStats(defects, terminalId || undefined, now);
  const sla = slaByPriority(scoped, now);

  function exportExcel() {
    const header = ["شماره", "عنوان", "اولویت", "وضعیت", "واحد", "پیمانکار", "مهلت", "تکرار", "ترمینال"];
    const rows = scoped.map((defect) => [
      defect.id,
      defect.title,
      PRIORITY_LABEL[defect.priority],
      STATUS_LABEL[defect.status],
      defect.department,
      defect.contractor,
      formatJalali(defect.dueAt, true),
      String(defect.repeatCount),
      TERMINALS.find((item) => item.id === defect.terminalId)?.name ?? defect.terminalId,
    ]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tims-defects.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="report-sheet">
      <PageHeader
        eyebrow="خروجی مدیریتی"
        title="گزارش عملیات"
        lede="بازدید روزانه، نواقص باز، تأخیر SLA، تکرار و عملکرد واحد. خروجی Excel از همین فهرست فیلترشده ساخته می‌شود و چاپ، نسخه PDF مرورگر است."
        actions={
          <>
            <button className="btn btn-ghost" type="button" onClick={exportExcel}>خروجی Excel</button>
            <button className="btn" type="button" onClick={() => window.print()}>چاپ PDF</button>
          </>
        }
      />
      <div className="filters">
        <div className="seg" aria-label="ترمینال">
          <button type="button" className={terminalId === "" ? "is-on" : ""} onClick={() => setTerminalId("")}>همه</button>
          {TERMINALS.map((terminal) => (
            <button key={terminal.id} type="button" className={terminal.id === terminalId ? "is-on" : ""} onClick={() => setTerminalId(terminal.id)}>{terminal.name}</button>
          ))}
        </div>
        <select className="field" value={department} onChange={(event) => setDepartment(event.target.value)} aria-label="واحد مسئول">
          <option value="">همه واحدها</option>
          {DEPARTMENTS.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <select className="field" value={priority} onChange={(event) => setPriority(event.target.value as Priority | "")} aria-label="اولویت">
          <option value="">همه اولویت‌ها</option>
          {PRIORITIES.map((item) => <option key={item} value={item}>{PRIORITY_LABEL[item]}</option>)}
        </select>
      </div>
      <div className="kpi-grid">
        <Kpi label="بازدید انجام‌شده" value={faNum(done)} hint={`از ${faNum(visits.length)} برنامه`} tone="blue" />
        <Kpi label="نقص باز" value={faNum(open.length)} hint={`${faNum(overdue.length)} مورد از مهلت گذشته`} tone={overdue.length ? "red" : "green"} />
        <Kpi label="رعایت SLA" value={formatPercent(compliance(scoped, now))} hint="بسته در مهلت، یا هنوز سررسید نشده" tone="ink" />
        <Kpi label="تکرارشونده" value={faNum(repeats.length)} hint="بیش از یک بار در همان محل یا تجهیز" tone="amber" />
      </div>
      <div className="split">
        <Panel title="رعایت مهلت به تفکیک اولویت">
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>اولویت</th><th>داخل مهلت</th><th>خارج مهلت</th><th>رعایت</th></tr>
              </thead>
              <tbody>
                {sla.map((row) => (
                  <tr key={row.priority}>
                    <td data-label="اولویت">{PRIORITY_LABEL[row.priority]}</td>
                    <td data-label="داخل مهلت">{faNum(row.met)}</td>
                    <td data-label="خارج مهلت">{faNum(row.breached)}</td>
                    <td data-label="رعایت">{formatPercent(row.sla)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="عملکرد واحد مسئول">
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>واحد</th><th>باز</th><th>تأخیر</th><th>SLA</th></tr>
              </thead>
              <tbody>
                {units.map((row) => (
                  <tr key={row.name}>
                    <td data-label="واحد">{row.name}</td>
                    <td data-label="باز">{faNum(row.open)}</td>
                    <td data-label="تأخیر">{faNum(row.overdue)}</td>
                    <td data-label="SLA">{formatPercent(row.sla)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <Panel title="نواقص تکرارشونده" extra={<span className="muted">{faNum(repeats.length)} پرونده</span>}>
        {repeats.length === 0 ? <EmptyState title="تکرار ثبت‌شده‌ای در این فیلتر نیست" text="اگر همان تجهیز یا محل دوباره نقص بخورد، اینجا با تعداد تکرار دیده می‌شود." /> : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>پرونده</th><th>محل</th><th>تکرار</th><th>واحد</th></tr>
              </thead>
              <tbody>
                {repeats.map((defect) => (
                  <tr key={defect.id}>
                    <td data-label="پرونده"><Link href={`/defects/${defect.id}`}>{defect.title}</Link></td>
                    <td data-label="محل">{defect.domain}</td>
                    <td data-label="تکرار">{faNum(defect.repeatCount)}</td>
                    <td data-label="واحد">{defect.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Panel title="فهرست پرونده‌های فیلترشده">
        {scoped.length === 0 ? <EmptyState title="پرونده‌ای با این فیلتر نیست" text="ترمینال، واحد یا اولویت را عوض کنید." /> : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>شماره</th><th>عنوان</th><th>اولویت</th><th>وضعیت</th><th>واحد</th></tr>
              </thead>
              <tbody>
                {scoped.slice(0, 40).map((defect) => (
                  <tr key={defect.id}>
                    <td data-label="شماره" className="ltr">{defect.id}</td>
                    <td data-label="عنوان"><Link href={`/defects/${defect.id}`}>{defect.title}</Link></td>
                    <td data-label="اولویت"><Badge tone={priorityTone(defect.priority)}>{PRIORITY_LABEL[defect.priority]}</Badge></td>
                    <td data-label="وضعیت">{STATUS_LABEL[defect.status]}</td>
                    <td data-label="واحد">{defect.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

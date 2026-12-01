"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/states";
import { Badge, Kpi, Modal, PageHeader, Panel, Progress } from "@/components/ui";
import { floorsOf, locationLabel, TEMPLATE_OPTIONS, TERMINALS, zonesOnFloor } from "@/lib/catalog";
import { faNum, formatJalali, formatPercent, INSPECTION_LABEL, statusTone } from "@/lib/format";
import { inspectionStats, inOperationMonth } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import type { Inspection } from "@/lib/types";

export function InspectionsView() {
  const { inspections, addInspection } = useTims();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [terminalId, setTerminalId] = useState("");
  const [span, setSpan] = useState<"month" | "all">("month");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", templateKey: "transit", terminalId: "salam", floorId: "s2", zoneId: "s2-transit", inspector: "سارا محمدی" });
  const stats = inspectionStats(inspections, terminalId || undefined);
  const rows = useMemo(
    () =>
      inspections
        .filter((inspection) => {
          if (span === "month" && !inOperationMonth(inspection.scheduledAt)) return false;
          if (terminalId && inspection.terminalId !== terminalId) return false;
          if (status && inspection.status !== status) return false;
          if (query && !`${inspection.id} ${inspection.title} ${inspection.inspector} ${inspection.domain}`.includes(query.trim())) return false;
          return true;
        })
        .sort((a, b) => {
          const rank = { in_progress: 0, queued: 1, scheduled: 2, completed: 3 };
          return rank[a.status] - rank[b.status] || b.scheduledAt.localeCompare(a.scheduledAt);
        }),
    [inspections, query, status, terminalId, span],
  );

  function save() {
    if (form.title.trim().length < 4) {
      setError("عنوان بازدید را مشخص کنید.");
      return;
    }
    const template = TEMPLATE_OPTIONS.find((item) => item.key === form.templateKey) ?? TEMPLATE_OPTIONS[0];
    const inspection: Inspection = {
      id: `INS-1405-${480 + inspections.length}`,
      title: form.title.trim(),
      templateKey: form.templateKey,
      domain: template.domain,
      terminalId: form.terminalId,
      floorId: form.floorId,
      zoneId: form.zoneId,
      inspector: form.inspector,
      shift: "صبح",
      scheduledAt: new Date().toISOString(),
      status: "scheduled",
      progress: 0,
    };
    addInspection(inspection);
    setOpen(false);
    setError("");
    setForm((value) => ({ ...value, title: "" }));
  }

  const floors = floorsOf(form.terminalId);
  const zones = zonesOnFloor(form.floorId);

  return (
    <div>
      <PageHeader
        eyebrow="برنامه بازدید"
        title="بازرسی‌های ترمینال"
        lede="برنامه روزانه و دوره‌ای، پیشرفت چک‌لیست و ادامه کار میدانی."
        actions={<button className="btn" type="button" onClick={() => setOpen(true)}>برنامه‌ریزی بازدید</button>}
      />
      <div className="kpi-grid">
        <Kpi label="برنامه آذر" value={faNum(stats.total)} hint="بازدیدهای همین ماه عملیاتی" />
        <Kpi tone="green" label="تکمیل‌شده" value={faNum(stats.completed)} hint={formatPercent(stats.completion)} />
        <Kpi label="در حال اجرا" value={faNum(stats.inProgress)} hint="قابل ادامه روی همین دستگاه" />
        <Kpi tone="amber" label="برنامه‌ریزی‌شده" value={faNum(stats.scheduled)} hint="هنوز شروع نشده" />
      </div>
      <Panel title="فهرست بازدیدها">
        <div className="filters">
          <input className="field grow" value={query} placeholder="کد، عنوان یا بازرس" onChange={(event) => setQuery(event.target.value)} />
          <select className="field" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="وضعیت بازدید">
            <option value="">همه وضعیت‌ها</option>
            <option value="completed">تکمیل‌شده</option>
            <option value="in_progress">در حال اجرا</option>
            <option value="scheduled">برنامه‌ریزی‌شده</option>
            <option value="queued">در صف همگام‌سازی</option>
          </select>
          <select className="field" value={terminalId} onChange={(event) => setTerminalId(event.target.value)} aria-label="ترمینال">
            <option value="">همه ترمینال‌ها</option>
            {TERMINALS.map((terminal) => <option key={terminal.id} value={terminal.id}>{terminal.name}</option>)}
          </select>
          <select className="field" value={span} onChange={(event) => setSpan(event.target.value as "month" | "all")} aria-label="بازه زمانی">
            <option value="month">آذر ۱۴۰۵</option>
            <option value="all">همه بایگانی</option>
          </select>
          {(query || status || terminalId || span !== "month") ? <button className="btn btn-ghost" type="button" onClick={() => { setQuery(""); setStatus(""); setTerminalId(""); setSpan("month"); }}>پاک کردن فیلتر</button> : null}
        </div>
        {rows.length === 0 ? (
          <EmptyState title="بازدیدی با این فیلتر نیست" text="فیلتر را بردارید یا بازدید تازه‌ای برای شیفت برنامه‌ریزی کنید." action={<button className="btn btn-soft" type="button" onClick={() => { setQuery(""); setStatus(""); setTerminalId(""); setSpan("month"); }}>نمایش ماه جاری</button>} />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>کد</th><th>عنوان</th><th>محل</th><th>بازرس</th><th>زمان</th><th>پیشرفت</th><th>وضعیت</th><th>اقدام</th></tr>
              </thead>
              <tbody>
                {rows.map((inspection) => (
                  <tr key={inspection.id}>
                    <td data-label="کد" className="ltr">{inspection.id}</td>
                    <td data-label="عنوان">{inspection.title}</td>
                    <td data-label="محل">{locationLabel(inspection.zoneId)}</td>
                    <td data-label="بازرس">{inspection.inspector}</td>
                    <td data-label="زمان">{formatJalali(inspection.scheduledAt, true)}</td>
                    <td data-label="پیشرفت"><Progress value={inspection.progress ?? (inspection.status === "completed" ? 100 : 0)} /></td>
                    <td data-label="وضعیت"><Badge tone={statusTone(inspection.status)}>{INSPECTION_LABEL[inspection.status]}</Badge></td>
                    <td data-label="اقدام"><Link className="btn btn-soft btn-small" href={`/inspections/${inspection.id}`}>{inspection.status === "completed" ? "مشاهده" : "ادامه"}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Modal
        open={open}
        title="برنامه‌ریزی بازدید"
        onClose={() => setOpen(false)}
        footer={<><button className="btn" type="button" onClick={save}>ثبت در برنامه</button><button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>انصراف</button></>}
      >
        <div className="form-grid">
          <label className="full"><span>عنوان</span><input className="field" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label><span>چک‌لیست</span>
            <select className="field" value={form.templateKey} onChange={(event) => setForm({ ...form, templateKey: event.target.value })}>
              {TEMPLATE_OPTIONS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </label>
          <label><span>بازرس</span>
            <select className="field" value={form.inspector} onChange={(event) => setForm({ ...form, inspector: event.target.value })}>
              {["سارا محمدی", "علی رضایی", "مریم کریمی", "رضا نعمتی"].map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label><span>ترمینال</span>
            <select className="field" value={form.terminalId} onChange={(event) => {
              const nextFloors = floorsOf(event.target.value);
              const floorId = nextFloors[0]?.id ?? "";
              const zoneId = zonesOnFloor(floorId)[0]?.id ?? "";
              setForm({ ...form, terminalId: event.target.value, floorId, zoneId });
            }}>
              {TERMINALS.map((terminal) => <option key={terminal.id} value={terminal.id}>{terminal.name}</option>)}
            </select>
          </label>
          <label><span>طبقه</span>
            <select className="field" value={form.floorId} onChange={(event) => setForm({ ...form, floorId: event.target.value, zoneId: zonesOnFloor(event.target.value)[0]?.id ?? "" })}>
              {floors.map((floor) => <option key={floor.id} value={floor.id}>{floor.name}</option>)}
            </select>
          </label>
          <label className="full"><span>محدوده</span>
            <select className="field" value={form.zoneId} onChange={(event) => setForm({ ...form, zoneId: event.target.value })}>
              {zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
            </select>
          </label>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
      </Modal>
    </div>
  );
}

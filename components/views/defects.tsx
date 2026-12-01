"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/states";
import { Badge, Modal, PageHeader, Panel } from "@/components/ui";
import { DEPARTMENTS, DOMAINS, dutyForDomain, floorsOf, SLA_HOURS, SLA_RULE, TERMINALS, zonesOnFloor } from "@/lib/catalog";
import { faNum, PRIORITY_LABEL, priorityTone, slaView, STATUS_LABEL, statusTone } from "@/lib/format";
import { isOpen, isOverdue } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import type { DefectStatus, Priority } from "@/lib/types";

const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export function DefectsView() {
  const { defects, addDefect } = useTims();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [department, setDepartment] = useState("");
  const [terminalId, setTerminalId] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [archive, setArchive] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", terminalId: "salam", floorId: "s2", zoneId: "s2-transit", domain: DOMAINS[0].name, priority: "medium" as Priority });
  const now = useNow();

  const rows = useMemo(() => {
    return defects
      .filter((defect) => {
        if (!archive && !isOpen(defect)) return false;
        if (terminalId && defect.terminalId !== terminalId) return false;
        if (status && defect.status !== status) return false;
        if (priority && defect.priority !== priority) return false;
        if (department && defect.department !== department) return false;
        if (overdueOnly && !isOverdue(defect, now)) return false;
        if (query && !`${defect.id} ${defect.title} ${defect.description} ${defect.contractor} ${defect.department}`.includes(query.trim())) return false;
        return true;
      })
      .sort((a, b) => {
        const late = Number(isOverdue(b, now)) - Number(isOverdue(a, now));
        if (late) return late;
        if (PRIORITY_ORDER[a.priority] !== PRIORITY_ORDER[b.priority]) return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        return +new Date(a.dueAt) - +new Date(b.dueAt);
      });
  }, [archive, defects, department, now, overdueOnly, priority, query, status, terminalId]);

  function save() {
    if (form.title.trim().length < 4 || form.description.trim().length < 8) {
      setError("عنوان و شرح نقص را کامل کنید.");
      return;
    }
    const duty = dutyForDomain(form.domain);
    const priorityValue = form.priority;
    addDefect({
      title: form.title.trim(),
      description: form.description.trim(),
      terminalId: form.terminalId,
      floorId: form.floorId,
      zoneId: form.zoneId,
      domain: form.domain,
      priority: priorityValue,
      status: "assigned" as DefectStatus,
      department: duty.department,
      contractor: duty.contractor,
      assignee: duty.assignee,
      reporter: "سارا محمدی",
      openedAt: new Date().toISOString(),
      dueAt: new Date(Date.now() + SLA_HOURS[priorityValue] * 3600000).toISOString(),
    });
    setOpen(false);
    setError("");
    setForm((value) => ({ ...value, title: "", description: "" }));
  }

  const floors = floorsOf(form.terminalId);
  const zones = zonesOnFloor(form.floorId);
  const active = defects.filter(isOpen).length;

  return (
    <div>
      <PageHeader
        eyebrow="چرخه نقص"
        title="پرونده‌های نقص"
        lede={`${faNum(active)} پرونده باز. بستن فقط پس از تأیید مدیر ترمینال انجام می‌شود.`}
        actions={<button className="btn" type="button" onClick={() => setOpen(true)}>ثبت نقص خارج از چک‌لیست</button>}
      />
      <div className="stepper" aria-label="گردش کار">
        {["ثبت", "ارجاع", "اقدام اصلاحی", "تأیید مدیر", "بستن"].map((step) => <span key={step} className="step is-done">{step}</span>)}
      </div>
      <Panel title="میز کار پرونده‌ها" extra={<span className="muted">{faNum(rows.length)} مورد</span>}>
        <div className="filters">
          <input className="field grow" value={query} placeholder="شناسه، شرح، واحد یا پیمانکار" onChange={(event) => setQuery(event.target.value)} />
          <select className="field" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="وضعیت گردش کار"><option value="">همه وضعیت‌ها</option>{Object.entries(STATUS_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
          <select className="field" value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="اولویت"><option value="">همه اولویت‌ها</option>{Object.entries(PRIORITY_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
          <select className="field" value={department} onChange={(event) => setDepartment(event.target.value)} aria-label="واحد"><option value="">همه واحدها</option>{DEPARTMENTS.map((item) => <option key={item}>{item}</option>)}</select>
          <select className="field" value={terminalId} onChange={(event) => setTerminalId(event.target.value)} aria-label="ترمینال"><option value="">همه ترمینال‌ها</option>{TERMINALS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <button className={`btn btn-ghost ${overdueOnly ? "is-on" : ""}`} type="button" onClick={() => setOverdueOnly((value) => !value)}>فقط تأخیر</button>
          <button className="btn btn-ghost" type="button" onClick={() => setArchive((value) => !value)}>{archive ? "پنهان کردن بایگانی" : "نمایش بایگانی"}</button>
        </div>
        {rows.length === 0 ? (
          <EmptyState title="پرونده‌ای با این شرط نیست" text="فیلتر را تغییر دهید. بایگانی پرونده‌های بسته جدا از میز کار باز نگه داشته شده است." />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>شناسه</th><th>نقص</th><th>اولویت</th><th>گردش کار</th><th>مهلت</th><th>واحد</th><th>پیمانکار</th><th></th></tr>
              </thead>
              <tbody>
                {rows.slice(0, 80).map((defect) => {
                  const sla = slaView(defect.dueAt, now, defect.closedAt);
                  return (
                    <tr key={defect.id}>
                      <td data-label="شناسه" className="ltr">{defect.id}</td>
                      <td data-label="نقص"><b>{defect.title}</b>{defect.repeatCount > 1 ? <div className="muted">تکرار {faNum(defect.repeatCount)} در محل</div> : null}</td>
                      <td data-label="اولویت"><Badge tone={priorityTone(defect.priority)}>{PRIORITY_LABEL[defect.priority]}</Badge></td>
                      <td data-label="گردش کار"><Badge tone={statusTone(defect.status)}>{STATUS_LABEL[defect.status]}</Badge></td>
                      <td data-label="مهلت"><Badge tone={sla.tone}>{sla.text}</Badge></td>
                      <td data-label="واحد">{defect.department}</td>
                      <td data-label="پیمانکار">{defect.contractor}</td>
                      <td data-label=""><Link className="btn btn-soft btn-small" href={`/defects/${defect.id}`}>پرونده</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Modal open={open} title="ثبت نقص خارج از چک‌لیست" onClose={() => setOpen(false)} footer={<><button className="btn" type="button" onClick={save}>ثبت و ارجاع</button><button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>انصراف</button></>}>
        <div className="form-grid">
          <label className="full"><span>عنوان</span><input className="field" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label className="full"><span>شرح</span><textarea className="field" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <label><span>حوزه</span><select className="field" value={form.domain} onChange={(event) => setForm({ ...form, domain: event.target.value })}>{DOMAINS.map((domain) => <option key={domain.id}>{domain.name}</option>)}</select></label>
          <label><span>اولویت</span><select className="field" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as Priority })}>{Object.entries(PRIORITY_LABEL).map(([key, label]) => <option key={key} value={key}>{label} · {SLA_RULE[key as Priority]}</option>)}</select></label>
          <label><span>ترمینال</span>
            <select className="field" value={form.terminalId} onChange={(event) => {
              const floorId = floorsOf(event.target.value)[0]?.id ?? "";
              setForm({ ...form, terminalId: event.target.value, floorId, zoneId: zonesOnFloor(floorId)[0]?.id ?? "" });
            }}>{TERMINALS.map((terminal) => <option key={terminal.id} value={terminal.id}>{terminal.name}</option>)}</select>
          </label>
          <label><span>طبقه</span>
            <select className="field" value={form.floorId} onChange={(event) => setForm({ ...form, floorId: event.target.value, zoneId: zonesOnFloor(event.target.value)[0]?.id ?? "" })}>{floors.map((floor) => <option key={floor.id} value={floor.id}>{floor.name}</option>)}</select>
          </label>
          <label className="full"><span>محدوده</span>
            <select className="field" value={form.zoneId} onChange={(event) => setForm({ ...form, zoneId: event.target.value })}>{zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}</select>
          </label>
        </div>
        <p className="muted">مهلت از اولویت پیشنهادی RFP محاسبه می‌شود و تا تصویب کارفرما قطعی نیست. واحد مسئول از ماتریس حوزه پر می‌شود.</p>
        {error ? <p className="error-text">{error}</p> : null}
      </Modal>
    </div>
  );
}

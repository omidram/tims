import { DEPARTMENTS, terminalById } from "@/lib/catalog";
import { faNum, formatHours, gregorianToJalali, tehranParts } from "@/lib/format";
import type { Defect, Inspection, Priority } from "@/lib/types";

export const OPERATION_MONTH = { start: Date.parse("2026-11-22T00:00:00+03:30"), end: Date.parse("2026-12-22T00:00:00+03:30") };

const PRIORITIES: Priority[] = ["critical", "high", "medium", "low"];

export function isOpen(defect: Defect) {
  return defect.status !== "closed";
}

export function isOverdue(defect: Defect, now = Date.now()) {
  return isOpen(defect) && new Date(defect.dueAt).getTime() < now;
}

export function slaMet(defect: Defect, now = Date.now()) {
  if (defect.status === "closed" && defect.closedAt) {
    return new Date(defect.closedAt).getTime() <= new Date(defect.dueAt).getTime();
  }
  return new Date(defect.dueAt).getTime() >= now;
}

export function compliance(list: Defect[], now = Date.now()) {
  if (!list.length) return 100;
  return (list.filter((defect) => slaMet(defect, now)).length / list.length) * 100;
}

export function avgResolutionHours(list: Defect[]) {
  const closed = list.filter((defect) => defect.closedAt);
  if (!closed.length) return 0;
  const total = closed.reduce(
    (sum, defect) => sum + (new Date(defect.closedAt!).getTime() - new Date(defect.openedAt).getTime()),
    0,
  );
  return total / closed.length / 3600000;
}

export function inOperationMonth(iso: string) {
  const time = new Date(iso).getTime();
  return time >= OPERATION_MONTH.start && time < OPERATION_MONTH.end;
}

export function scopeDefects(defects: Defect[], terminalId?: string) {
  return terminalId ? defects.filter((defect) => defect.terminalId === terminalId) : defects;
}

export function terminalHealth(terminalId: string, defects: Defect[], inspections: Inspection[], now = Date.now()) {
  const mine = defects.filter((defect) => defect.terminalId === terminalId);
  const open = mine.filter(isOpen);
  const critical = open.filter((defect) => defect.priority === "critical").length;
  const high = open.filter((defect) => defect.priority === "high").length;
  const medium = open.filter((defect) => defect.priority === "medium").length;
  const low = open.filter((defect) => defect.priority === "low").length;
  const overdue = open.filter((defect) => isOverdue(defect, now)).length;
  const sla = compliance(mine, now);
  const monthInspections = inspections.filter(
    (inspection) => inspection.terminalId === terminalId && inOperationMonth(inspection.scheduledAt),
  );
  const completion = monthInspections.length
    ? (monthInspections.filter((inspection) => inspection.status === "completed").length / monthInspections.length) * 100
    : 100;
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          critical * 5 -
          high * 2 -
          medium * 0.5 -
          low * 0.25 -
          overdue * 2 -
          (100 - sla) * 0.1 -
          (100 - completion) * 0.08,
      ),
    ),
  );
  return { score, critical, high, medium, low, overdue, sla, completion, open: open.length, inspections: monthInspections.length };
}

export function networkHealth(defects: Defect[], inspections: Inspection[], now = Date.now()) {
  const parts = ["salam", "t1", "cip"].map((id) => terminalHealth(id, defects, inspections, now));
  const weight = parts.reduce((sum, part) => sum + Math.max(part.open, 1), 0);
  const score = Math.round(parts.reduce((sum, part) => sum + part.score * Math.max(part.open, 1), 0) / weight);
  return { score, parts };
}

export function inspectionStats(inspections: Inspection[], terminalId?: string) {
  const month = inspections.filter(
    (inspection) => inOperationMonth(inspection.scheduledAt) && (!terminalId || inspection.terminalId === terminalId),
  );
  const today = month.filter((inspection) => tehranParts(inspection.scheduledAt).day === tehranParts("2026-12-01T12:00:00+03:30").day && tehranParts(inspection.scheduledAt).month === 12);
  const completed = month.filter((inspection) => inspection.status === "completed").length;
  return {
    total: month.length,
    completed,
    inProgress: month.filter((inspection) => inspection.status === "in_progress" || inspection.status === "queued").length,
    scheduled: month.filter((inspection) => inspection.status === "scheduled").length,
    completion: month.length ? (completed / month.length) * 100 : 0,
    todayTotal: today.length,
    todayDone: today.filter((inspection) => inspection.status === "completed").length,
  };
}

export function dailyFlow(defects: Defect[], days = 14) {
  const end = Date.parse("2026-12-01T12:00:00+03:30");
  const shortMonths = ["فرو", "ارد", "خر", "تیر", "مر", "شه", "مه", "آب", "آذ", "دی", "به", "اس"];
  return Array.from({ length: days }, (_, index) => {
    const day = new Date(end - (days - 1 - index) * 86400000);
    const parts = tehranParts(day);
    const jalali = gregorianToJalali(parts.year, parts.month, parts.day);
    const showMonth = index === 0 || index === days - 1 || jalali.jd === 1;
    const key = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
    const opened = defects.filter((defect) => {
      const stamp = tehranParts(defect.openedAt);
      return stamp.year === parts.year && stamp.month === parts.month && stamp.day === parts.day;
    }).length;
    const closed = defects.filter((defect) => {
      if (!defect.closedAt) return false;
      const stamp = tehranParts(defect.closedAt);
      return stamp.year === parts.year && stamp.month === parts.month && stamp.day === parts.day;
    }).length;
    return { key, label: showMonth ? `${faNum(jalali.jd)} ${shortMonths[jalali.jm - 1]}` : faNum(jalali.jd), opened, closed };
  });
}

export function monthlyFlow(defects: Defect[]) {
  const months = [
    { name: "خرداد", start: Date.parse("2026-05-22T00:00:00+03:30"), end: Date.parse("2026-06-22T00:00:00+03:30") },
    { name: "تیر", start: Date.parse("2026-06-22T00:00:00+03:30"), end: Date.parse("2026-07-23T00:00:00+03:30") },
    { name: "مرداد", start: Date.parse("2026-07-23T00:00:00+03:30"), end: Date.parse("2026-08-23T00:00:00+03:30") },
    { name: "شهریور", start: Date.parse("2026-08-23T00:00:00+03:30"), end: Date.parse("2026-09-23T00:00:00+03:30") },
    { name: "مهر", start: Date.parse("2026-09-23T00:00:00+03:30"), end: Date.parse("2026-10-23T00:00:00+03:30") },
    { name: "آبان", start: Date.parse("2026-10-23T00:00:00+03:30"), end: Date.parse("2026-11-22T00:00:00+03:30") },
    { name: "آذر", start: Date.parse("2026-11-22T00:00:00+03:30"), end: Date.parse("2026-12-22T00:00:00+03:30") },
  ];
  return months.map((month) => ({
    name: month.name,
    opened: defects.filter((defect) => {
      const time = new Date(defect.openedAt).getTime();
      return time >= month.start && time < month.end;
    }).length,
    closed: defects.filter((defect) => {
      if (!defect.closedAt) return false;
      const time = new Date(defect.closedAt).getTime();
      return time >= month.start && time < month.end;
    }).length,
  }));
}

export function departmentStats(defects: Defect[], terminalId: string | undefined, now = Date.now()) {
  return DEPARTMENTS.map((name) => {
    const list = scopeDefects(defects, terminalId).filter((defect) => defect.department === name);
    const open = list.filter(isOpen).length;
    const closed = list.length - open;
    const sla = compliance(list, now);
    const closeRate = list.length ? (closed / list.length) * 100 : 0;
    return {
      name,
      open,
      closed,
      total: list.length,
      overdue: list.filter((defect) => isOverdue(defect, now)).length,
      sla,
      avg: avgResolutionHours(list),
      score: list.length ? sla * 0.7 + closeRate * 0.3 : 0,
    };
  })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.score - a.score);
}

export function contractorStats(defects: Defect[], now = Date.now()) {
  const names = [...new Set(defects.map((defect) => defect.contractor))];
  return names
    .map((name) => {
      const list = defects.filter((defect) => defect.contractor === name);
      const open = list.filter(isOpen);
      const returns = list.reduce((sum, defect) => sum + defect.returns, 0);
      return {
        name,
        total: list.length,
        open: open.length,
        overdue: open.filter((defect) => isOverdue(defect, now)).length,
        sla: compliance(list, now),
        avg: avgResolutionHours(list),
        returns,
      };
    })
    .sort((a, b) => b.sla - a.sla);
}

export function slaByPriority(defects: Defect[], now = Date.now()) {
  return PRIORITIES.map((priority) => {
    const list = defects.filter((defect) => defect.priority === priority);
    const met = list.filter((defect) => slaMet(defect, now)).length;
    return { priority, met, breached: list.length - met, total: list.length, sla: compliance(list, now) };
  });
}

export function activityFeed(defects: Defect[], inspections: Inspection[]) {
  const today = "2026-12-01";
  const defectEvents = defects.flatMap((defect) =>
    defect.timeline
      .filter((item) => item.at.slice(0, 10) === today || new Date(item.at).getTime() > Date.parse("2026-11-30T20:00:00+03:30"))
      .map((item) => ({
        id: item.id,
        at: item.at,
        actor: item.actor,
        text: `${item.text.replace(/\.$/, "")} · ${defect.id}`,
        href: `/defects/${defect.id}`,
        kind: item.kind,
      })),
  );
  const inspectionEvents = inspections
    .filter((inspection) => inspection.scheduledAt.slice(0, 10) === today && inspection.status === "completed")
    .map((inspection) => ({
      id: inspection.id,
      at: inspection.scheduledAt,
      actor: inspection.inspector,
      text: `بازدید «${inspection.title}» تکمیل شد`,
      href: `/inspections/${inspection.id}`,
      kind: "approved" as const,
    }));
  return [...defectEvents, ...inspectionEvents].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 7);
}

export function executiveBrief(defects: Defect[], inspections: Inspection[], now = Date.now()) {
  const rows = ["salam", "t1", "cip"].map((id) => ({ id, name: terminalById(id).name, ...terminalHealth(id, defects, inspections, now) }));
  const worst = [...rows].sort((a, b) => a.score - b.score)[0];
  const overdue = defects.filter((defect) => isOverdue(defect, now)).length;
  const critical = defects.filter((defect) => isOpen(defect) && defect.priority === "critical").length;
  return {
    rows,
    text: `${worst.name} پایین‌ترین امتیاز سلامت را دارد (${faNum(worst.score)}). ${faNum(critical)} نقص بحرانی باز است و ${faNum(overdue)} پرونده از مهلت عبور کرده.`,
  };
}

export function formatResolution(defects: Defect[]) {
  return formatHours(avgResolutionHours(defects.filter((defect) => defect.status === "closed")));
}

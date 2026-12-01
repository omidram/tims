import type { DefectStatus, InspectionStatus, Priority } from "@/lib/types";

const FA = "۰۱۲۳۴۵۶۷۸۹";
const MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export function faNum(value: number | string) {
  return String(value).replace(/\d/g, (digit) => FA[Number(digit)] ?? digit);
}

export function gregorianToJalali(gy: number, gm: number, gd: number) {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = gy > 1600 ? 979 : 0;
  gy -= gy > 1600 ? 1600 : 621;
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd +
    gdm[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

export function tehranParts(input: string | Date | number) {
  const date = input instanceof Date ? input : new Date(input);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: pick("year"),
    month: pick("month"),
    day: pick("day"),
    hour: pick("hour"),
    minute: pick("minute"),
  };
}

export function tehranKey(input: string | Date) {
  const { year, month, day } = tehranParts(input);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatJalali(input: string | Date | number, withTime = false) {
  const { year, month, day, hour, minute } = tehranParts(input);
  const jalali = gregorianToJalali(year, month, day);
  const date = `${faNum(jalali.jy)}/${faNum(String(jalali.jm).padStart(2, "0"))}/${faNum(String(jalali.jd).padStart(2, "0"))}`;
  if (!withTime) return date;
  return `${date}، ${faNum(String(hour).padStart(2, "0"))}:${faNum(String(minute).padStart(2, "0"))}`;
}

export function formatJalaliLong(input: string | Date | number) {
  const { year, month, day, hour, minute } = tehranParts(input);
  const jalali = gregorianToJalali(year, month, day);
  return `${faNum(jalali.jd)} ${MONTHS[jalali.jm - 1]} ${faNum(jalali.jy)}، ${faNum(String(hour).padStart(2, "0"))}:${faNum(String(minute).padStart(2, "0"))}`;
}

export function jalaliDayLabel(input: string | Date) {
  const { year, month, day } = tehranParts(input);
  const jalali = gregorianToJalali(year, month, day);
  return faNum(jalali.jd);
}

export function formatClock(input: string | Date | number) {
  const { hour, minute } = tehranParts(input);
  return `${faNum(String(hour).padStart(2, "0"))}:${faNum(String(minute).padStart(2, "0"))}`;
}

export function formatRelative(iso: string, now = Date.now()) {
  const diff = now - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (Math.abs(min) < 1) return "همین حالا";
  if (min > 0 && min < 60) return `${faNum(min)} دقیقه پیش`;
  const hour = Math.round(min / 60);
  if (min > 0 && hour < 24) return `${faNum(hour)} ساعت پیش`;
  const day = Math.round(hour / 24);
  if (min > 0 && day < 21) return `${faNum(day)} روز پیش`;
  return formatJalali(iso, true);
}

export function formatDuration(ms: number) {
  const min = Math.max(1, Math.round(Math.abs(ms) / 60000));
  if (min < 60) return `${faNum(min)} دقیقه`;
  const hour = Math.floor(min / 60);
  const rest = min % 60;
  if (hour < 48) {
    return rest ? `${faNum(hour)} ساعت و ${faNum(rest)} دقیقه` : `${faNum(hour)} ساعت`;
  }
  const day = Math.floor(hour / 24);
  const hourRest = hour % 24;
  return hourRest ? `${faNum(day)} روز و ${faNum(hourRest)} ساعت` : `${faNum(day)} روز`;
}

export function formatHours(hours: number) {
  if (!Number.isFinite(hours) || hours <= 0) return "—";
  if (hours < 1) return `${faNum(Math.max(1, Math.round(hours * 60)))} دقیقه`;
  const rounded = Math.round(hours * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(".", "٫");
  return `${faNum(text)} ساعت`;
}

export function formatPercent(value: number) {
  return `${faNum(Math.round(value))}٪`;
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  critical: "بحرانی",
  high: "زیاد",
  medium: "متوسط",
  low: "کم",
};

export const STATUS_LABEL: Record<DefectStatus, string> = {
  new: "جدید",
  assigned: "ارجاع‌شده",
  in_progress: "در حال اقدام",
  pending_approval: "منتظر تأیید",
  rejected: "بازگشت برای اصلاح",
  closed: "بسته‌شده",
};

export const INSPECTION_LABEL: Record<InspectionStatus, string> = {
  scheduled: "برنامه‌ریزی‌شده",
  in_progress: "در حال اجرا",
  completed: "تکمیل‌شده",
  queued: "در صف همگام‌سازی",
};

export function priorityTone(priority: Priority) {
  if (priority === "critical") return "red";
  if (priority === "high") return "amber";
  if (priority === "medium") return "blue";
  return "ink";
}

export function statusTone(status: DefectStatus | InspectionStatus) {
  if (status === "closed" || status === "completed") return "green";
  if (status === "pending_approval" || status === "scheduled" || status === "rejected") return "amber";
  if (status === "new" || status === "queued") return "blue";
  return "blue";
}

export function slaView(due: string, now = Date.now(), closedAt?: string) {
  if (closedAt) {
    const late = new Date(closedAt).getTime() > new Date(due).getTime();
    return {
      late,
      tone: late ? "red" : "green",
      text: late ? "بسته شده با تأخیر" : "در مهلت بسته شد",
    } as const;
  }
  const diff = new Date(due).getTime() - now;
  if (diff >= 0) {
    return {
      late: false,
      tone: diff < 45 * 60000 ? "amber" : "green",
      text: `${formatDuration(diff)} مانده`,
    } as const;
  }
  return { late: true, tone: "red", text: `${formatDuration(diff)} تأخیر` } as const;
}

export function healthBand(score: number) {
  if (score >= 85) return { label: "پایدار", tone: "green" as const };
  if (score >= 70) return { label: "قابل قبول", tone: "blue" as const };
  if (score >= 55) return { label: "نیازمند توجه", tone: "amber" as const };
  return { label: "ناپایدار", tone: "red" as const };
}

export function addHours(iso: string, hours: number) {
  return new Date(new Date(iso).getTime() + hours * 3600000).toISOString();
}

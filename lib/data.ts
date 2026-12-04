import {
  DOMAINS,
  DUTY,
  SLA_HOURS,
  TEMPLATES,
  ZONE_FIT,
  zonesOfTerminal,
} from "@/lib/catalog";
import type { Answer, Defect, Inspection, Notice, Priority, TimelineEvent } from "@/lib/types";

const REPORTERS = ["سارا محمدی", "علی رضایی", "مریم کریمی", "رضا نعمتی"];

function event(
  id: string,
  at: string,
  actor: string,
  role: string,
  kind: TimelineEvent["kind"],
  text: string,
): TimelineEvent {
  return { id, at, actor, role, kind, text };
}

function defect(partial: Omit<Defect, "repeatCount" | "returns" | "timeline"> & {
  repeatCount?: number;
  returns?: number;
  timeline: TimelineEvent[];
}): Defect {
  return { repeatCount: 1, returns: 0, ...partial };
}

export const CURATED_DEFECTS: Defect[] = [
  defect({
    id: "DF-1405-0847",
    title: "افت فشار سامانه اعلام حریق زون ۳",
    description: "فشار مانیتورشده پنل FACP زون ۳ پایین‌تر از حد مجاز است. مسیر تخلیه گیت‌های B تحت تأثیر است و تا بازگشت فشار، گشت ایمنی در راهرو مستقر شده است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-exit",
    equipmentId: "eq-facp",
    domain: "ایمنی و آتش‌نشانی",
    priority: "critical",
    status: "new",
    department: "ایمنی و آتش‌نشانی",
    contractor: DUTY["ایمنی و آتش‌نشانی"].contractor,
    assignee: "جواد اکبری",
    reporter: "مریم کریمی",
    openedAt: "2026-12-01T11:20:00+03:30",
    dueAt: "2026-12-01T12:20:00+03:30",
    mapX: 1210,
    mapY: 100,
    beforeScene: "fire-panel",
    beforeCaption: "گیج فشار پایین‌تر از محدوده سبز",
    timeline: [
      event("DF-1405-0847-1", "2026-12-01T11:20:00+03:30", "مریم کریمی", "بازرس ترمینال", "created", "نقص حین گشت ایمنی ثبت شد و پرونده با اولویت بحرانی باز شد."),
      event("DF-1405-0847-2", "2026-12-01T11:22:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "بر اساس ماتریس مسئولیت به ایمنی و آتش‌نشانی و پیمانکار ایمن‌سازه اسپاد ارجاع شد."),
    ],
  }),
  defect({
    id: "DF-1405-0844",
    title: "خاموشی چراغ‌های اضطراری راهرو C",
    description: "ردیف چراغ اضطراری مسیر تخلیه بین گیت B4 و درب خروج خاموش است. روشنایی عمومی مسیر را کامل پوشش نمی‌دهد.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-exit",
    domain: "تأسیسات الکتریکی",
    priority: "critical",
    status: "in_progress",
    department: "برق و روشنایی",
    contractor: DUTY["برق و روشنایی"].contractor,
    assignee: "پدرام نیک‌فر",
    reporter: "سارا محمدی",
    openedAt: "2026-12-01T11:00:00+03:30",
    dueAt: "2026-12-01T12:00:00+03:30",
    respondedAt: "2026-12-01T11:18:00+03:30",
    mapX: 1248,
    mapY: 122,
    beforeScene: "lights-out",
    beforeCaption: "چراغ مسیر تخلیه خاموش است",
    timeline: [
      event("DF-1405-0844-1", "2026-12-01T11:00:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "خاموشی در بازدید میدانی راهرو ثبت شد."),
      event("DF-1405-0844-2", "2026-12-01T11:04:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به برق و روشنایی ارجاع شد. مهلت اقدام فوری یک ساعت است."),
      event("DF-1405-0844-3", "2026-12-01T11:18:00+03:30", "پدرام نیک‌فر", "کارشناس برق", "progress", "باتری پک ردیف C باز شد. تغذیه اضطراری در حال آزمون است."),
    ],
  }),
  defect({
    id: "DF-1405-0841",
    title: "انسداد نسبی مسیر خروج اضطراری گیت B4",
    description: "چیدمان موقت تجهیزات نظافت و دو پالت مصرفی، عرض مفید مسیر تخلیه را کم کرده است. درب خروج باز می‌شود اما مسیر استاندارد نیست.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-exit",
    domain: "ایمنی و آتش‌نشانی",
    priority: "critical",
    status: "in_progress",
    department: "ایمنی و آتش‌نشانی",
    contractor: DUTY["ایمنی و آتش‌نشانی"].contractor,
    assignee: "جواد اکبری",
    collaborator: "خدمات و نظافت",
    reporter: "سارا محمدی",
    openedAt: "2026-12-01T10:10:00+03:30",
    dueAt: "2026-12-01T11:10:00+03:30",
    respondedAt: "2026-12-01T10:28:00+03:30",
    mapX: 1224,
    mapY: 140,
    beforeScene: "exit-block",
    beforeCaption: "پالت و ترالی در عرض مسیر تخلیه",
    timeline: [
      event("DF-1405-0841-1", "2026-12-01T10:10:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "انسداد نسبی با تصویر ثبت شد."),
      event("DF-1405-0841-2", "2026-12-01T10:12:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "واحد ایمنی مسئول اصلی و خدمات و نظافت واحد همکار تعیین شد."),
      event("DF-1405-0841-3", "2026-12-01T10:28:00+03:30", "جواد اکبری", "مدیر ایمنی", "progress", "جمع‌آوری تجهیزات شروع شد. یک پالت هنوز در مسیر است."),
      event("DF-1405-0841-4", "2026-12-01T11:11:00+03:30", "سامانه", "کنترل SLA", "comment", "مهلت یک‌ساعته بدون تأیید رفع، عبور کرد. هشدار برای مدیر ترمینال ارسال شد."),
    ],
  }),
  defect({
    id: "DF-1405-0836",
    title: "توقف کاروسل شماره ۲ تحویل بار",
    description: "کاروسل ۲ از ابتدای شیفت متوقف است. پرواز ورودی روی کاروسل ۱ هدایت شده و صف تحویل بار طولانی شده است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s0-bag",
    equipmentId: "eq-car2",
    domain: "سالن ورودی و تحویل بار",
    priority: "high",
    status: "in_progress",
    department: "تأسیسات مکانیکی",
    contractor: DUTY["تأسیسات مکانیکی"].contractor,
    assignee: "کاوه مرادی",
    reporter: "علی رضایی",
    openedAt: "2026-12-01T06:50:00+03:30",
    dueAt: "2026-12-01T10:50:00+03:30",
    respondedAt: "2026-12-01T07:20:00+03:30",
    mapX: 740,
    mapY: 500,
    beforeScene: "belt-stop",
    beforeCaption: "نوار متوقف و برچسب خارج از سرویس",
    timeline: [
      event("DF-1405-0836-1", "2026-12-01T06:50:00+03:30", "علی رضایی", "بازرس تأسیسات", "created", "توقف کامل کاروسل ۲ گزارش شد."),
      event("DF-1405-0836-2", "2026-12-01T06:55:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به تأسیسات مکانیکی و پیمانکار آسمان ارجاع شد. مهلت تجهیزات حیاتی ۴ ساعت است."),
      event("DF-1405-0836-3", "2026-12-01T07:20:00+03:30", "کاوه مرادی", "کارشناس تأسیسات", "progress", "موتور محرک باز شد. قطعه کوپلینگ در انبار پای کار موجود نیست."),
      event("DF-1405-0836-4", "2026-12-01T10:51:00+03:30", "سامانه", "کنترل SLA", "comment", "مهلت ۴ ساعته رد شد. موضوع برای مدیر واحد بالادست برجسته شد."),
    ],
  }),
  defect({
    id: "DF-1405-0839",
    title: "توقف پله‌برقی شمالی سالن پذیرش",
    description: "پله‌برقی ورودی شمالی با خطای ایمنی متوقف است. مسیر پله ثابت کنار آن باز است و تراکم در ورودی ایجاد شده.",
    terminalId: "salam",
    floorId: "s1",
    zoneId: "s1-checkin",
    equipmentId: "eq-esc",
    domain: "تأسیسات مکانیکی",
    priority: "high",
    status: "assigned",
    department: "تأسیسات مکانیکی",
    contractor: DUTY["تأسیسات مکانیکی"].contractor,
    assignee: "کاوه مرادی",
    reporter: "رضا نعمتی",
    openedAt: "2026-12-01T11:05:00+03:30",
    dueAt: "2026-12-01T15:05:00+03:30",
    mapX: 210,
    mapY: 210,
    beforeScene: "escalator",
    beforeCaption: "پله‌برقی خاموش و مخروط هشدار",
    timeline: [
      event("DF-1405-0839-1", "2026-12-01T11:05:00+03:30", "رضا نعمتی", "جانشین مدیر ترمینال", "created", "توقف پله‌برقی شمالی ثبت شد."),
      event("DF-1405-0839-2", "2026-12-01T11:08:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به تأسیسات مکانیکی ارجاع شد. کارشناس هنوز اقدام را شروع نکرده است."),
    ],
  }),
  defect({
    id: "DF-1405-0833",
    title: "اختلال سه نمایشگر FIDS ردیف A",
    description: "سه نمایشگر گیت A2 تا A4 اطلاعات پرواز را به‌روز نمی‌کنند. تابلوی بالای کانتر گیت موقتاً ملاک راهنمایی است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-a",
    equipmentId: "eq-fids-a",
    domain: "سیستم‌های فرودگاهی",
    priority: "high",
    status: "in_progress",
    department: "سیستم‌های فرودگاهی",
    contractor: DUTY["سیستم‌های فرودگاهی"].contractor,
    assignee: "شبنم یوسفی",
    reporter: "سارا محمدی",
    openedAt: "2026-12-01T08:15:00+03:30",
    dueAt: "2026-12-01T12:15:00+03:30",
    respondedAt: "2026-12-01T08:40:00+03:30",
    repeatCount: 2,
    mapX: 220,
    mapY: 148,
    beforeScene: "fids",
    beforeCaption: "تصویر ثابت و نوار خطا روی سه نمایشگر",
    timeline: [
      event("DF-1405-0833-1", "2026-12-01T08:15:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "اختلال FIDS ثبت شد. مورد مشابه ۹ آبان در همین ردیف بسته شده است."),
      event("DF-1405-0833-2", "2026-12-01T08:18:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به سیستم‌های فرودگاهی ارجاع شد."),
      event("DF-1405-0833-3", "2026-12-01T08:40:00+03:30", "شبنم یوسفی", "کارشناس سامانه‌ها", "progress", "سوییچ لبه سالن ری‌استارت شد. دو نمایشگر برگشته و سومی هنوز ثابت است."),
    ],
  }),
  defect({
    id: "DF-1405-0828",
    title: "رفع ناقص تابلو خروج اضطراری B4",
    description: "تابلو پس از تعویض لامپ همچنان در حالت باتری چشمک می‌زند. تأیید رفع رد شده و پرونده به اقدام برگشته است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-b",
    equipmentId: "eq-exit-b",
    domain: "علائم و راهنمایی مسافران",
    priority: "high",
    status: "rejected",
    department: "برق و روشنایی",
    contractor: DUTY["برق و روشنایی"].contractor,
    assignee: "پدرام نیک‌فر",
    reporter: "مریم کریمی",
    openedAt: "2026-12-01T09:05:00+03:30",
    dueAt: "2026-12-01T13:05:00+03:30",
    respondedAt: "2026-12-01T10:10:00+03:30",
    returns: 1,
    mapX: 1088,
    mapY: 146,
    beforeScene: "sign",
    beforeCaption: "تابلو خروج، چشمک‌زن روی باتری",
    correctiveNote: "لامپ تابلو تعویض شد.",
    timeline: [
      event("DF-1405-0828-1", "2026-12-01T09:05:00+03:30", "مریم کریمی", "بازرس ایمنی", "created", "نقص تابلو خروج B4 ثبت شد."),
      event("DF-1405-0828-2", "2026-12-01T09:10:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به برق و روشنایی ارجاع شد."),
      event("DF-1405-0828-3", "2026-12-01T10:40:00+03:30", "پدرام نیک‌فر", "کارشناس برق", "submitted", "اعلام شد لامپ تعویض شده و پرونده برای تأیید آماده است."),
      event("DF-1405-0828-4", "2026-12-01T11:05:00+03:30", "سارا محمدی", "مدیر ترمینال", "rejected", "رد شد: تابلو هنوز روی باتری چشمک می‌زند و تغذیه اصلی برنگشته است."),
    ],
  }),
  defect({
    id: "DF-1405-0822",
    title: "کاهش روشنایی ردیف شرق سالن ترانزیت",
    description: "یک‌سوم چراغ‌های ردیف شرق خاموش است. واحد برق تغذیه را اصلاح کرده و تصویر پس از اقدام را برای تأیید فرستاده است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-transit",
    domain: "تأسیسات الکتریکی",
    priority: "medium",
    status: "pending_approval",
    department: "برق و روشنایی",
    contractor: DUTY["برق و روشنایی"].contractor,
    assignee: "پدرام نیک‌فر",
    reporter: "سارا محمدی",
    openedAt: "2026-11-30T16:10:00+03:30",
    dueAt: "2026-12-01T16:10:00+03:30",
    respondedAt: "2026-11-30T18:00:00+03:30",
    repeatCount: 3,
    mapX: 860,
    mapY: 160,
    beforeScene: "lighting-dim",
    afterScene: "lighting-ok",
    beforeCaption: "ردیف شرق، پیش از تعویض درایور",
    afterCaption: "همان ردیف پس از برقراری تغذیه",
    correctiveNote: "درایور سوخته ردیف شرق تعویض شد و روشنایی با ردیف مقابل یکسان شد.",
    timeline: [
      event("DF-1405-0822-1", "2026-11-30T16:10:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "سومین خاموشی این ردیف در ۳۰ روز گذشته ثبت شد."),
      event("DF-1405-0822-2", "2026-11-30T16:20:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به برق و روشنایی ارجاع شد."),
      event("DF-1405-0822-3", "2026-11-30T18:05:00+03:30", "پدرام نیک‌فر", "کارشناس برق", "progress", "درایور معیوب شناسایی شد."),
      event("DF-1405-0822-4", "2026-12-01T10:40:00+03:30", "پدرام نیک‌فر", "کارشناس برق", "submitted", "تصویر پس از رفع پیوست شد و پرونده برای تأیید مدیر ترمینال ارسال گردید."),
    ],
  }),
  defect({
    id: "DF-1405-0818",
    title: "کمبود مواد مصرفی سرویس گیت‌ها",
    description: "سرویس بهداشتی بلوک گیت‌ها صابون و دستمال ندارد. نظافت سطح انجام شده اما مواد مصرفی شارژ نشده است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-wc",
    domain: "سرویس‌های بهداشتی",
    priority: "medium",
    status: "new",
    department: "خدمات و نظافت",
    contractor: DUTY["خدمات و نظافت"].contractor,
    assignee: "ندا صالحی",
    reporter: "رضا نعمتی",
    openedAt: "2026-12-01T11:32:00+03:30",
    dueAt: "2026-12-02T11:32:00+03:30",
    mapX: 118,
    mapY: 682,
    beforeScene: "restroom",
    beforeCaption: "جاصابونی خالی در سرویس گیت‌ها",
    timeline: [
      event("DF-1405-0818-1", "2026-12-01T11:32:00+03:30", "رضا نعمتی", "جانشین مدیر ترمینال", "created", "کمبود مواد مصرفی خارج از چک‌لیست صبح ثبت شد."),
    ],
  }),
  defect({
    id: "DF-1405-0809",
    title: "پارگی روکش صندلی ردیف ۱۲ ترانزیت",
    description: "روکش دو صندلی انتظار پاره است. واحد خدمات روکش یدکی نصب کرده و منتظر تأیید بستن پرونده است.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-transit",
    domain: "تجهیزات و مبلمان",
    priority: "low",
    status: "pending_approval",
    department: "خدمات و نظافت",
    contractor: DUTY["خدمات و نظافت"].contractor,
    assignee: "ندا صالحی",
    reporter: "سارا محمدی",
    openedAt: "2026-12-01T08:00:00+03:30",
    dueAt: "2026-12-04T08:00:00+03:30",
    respondedAt: "2026-12-01T09:10:00+03:30",
    mapX: 900,
    mapY: 176,
    beforeScene: "chair",
    afterScene: "chair-ok",
    beforeCaption: "پارگی روکش پیش از تعویض",
    afterCaption: "روکش جایگزین نصب شده است",
    correctiveNote: "دو روکش یدکی از انبار مصرفی نصب شد.",
    timeline: [
      event("DF-1405-0809-1", "2026-12-01T08:00:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "پارگی روکش در گشت افتتاحیه شیفت ثبت شد."),
      event("DF-1405-0809-2", "2026-12-01T08:10:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به خدمات و نظافت ارجاع شد."),
      event("DF-1405-0809-3", "2026-12-01T10:05:00+03:30", "ندا صالحی", "سرپرست خدمات", "submitted", "تعویض روکش انجام و برای تأیید ارسال شد."),
    ],
  }),
  defect({
    id: "DF-1405-0814",
    title: "افت هوادهی هواساز سالن ترمینال ۱",
    description: "دمای سالن عمومی ترمینال ۱ بالاتر از حد آسایش است و دور فن هواساز پایین مانده.",
    terminalId: "t1",
    floorId: "t1f",
    zoneId: "t1-hall",
    equipmentId: "eq-hvac-t1",
    domain: "تأسیسات مکانیکی",
    priority: "high",
    status: "in_progress",
    department: "تأسیسات مکانیکی",
    contractor: DUTY["تأسیسات مکانیکی"].contractor,
    assignee: "کاوه مرادی",
    reporter: "علی رضایی",
    openedAt: "2026-12-01T10:20:00+03:30",
    dueAt: "2026-12-01T14:20:00+03:30",
    respondedAt: "2026-12-01T10:50:00+03:30",
    mapX: 280,
    mapY: 320,
    beforeScene: "hvac",
    beforeCaption: "نشانگر دور فن پایین‌تر از وضع بهره‌برداری",
    timeline: [
      event("DF-1405-0814-1", "2026-12-01T10:20:00+03:30", "علی رضایی", "بازرس تأسیسات", "created", "افت هوادهی در سالن ترمینال ۱ ثبت شد."),
      event("DF-1405-0814-2", "2026-12-01T10:24:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به تأسیسات مکانیکی ارجاع شد."),
      event("DF-1405-0814-3", "2026-12-01T10:50:00+03:30", "کاوه مرادی", "کارشناس تأسیسات", "progress", "فیلتر هواساز در حال تعویض است."),
    ],
  }),
  defect({
    id: "DF-1405-0795",
    title: "تأخیر تخلیه پسماند سالن ترمینال ۱",
    description: "سطل‌های نزدیک گیت‌های ترمینال ۱ از شیفت عصر دیروز تخلیه نشده‌اند.",
    terminalId: "t1",
    floorId: "t1f",
    zoneId: "t1-svc",
    domain: "نظافت و خدمات عمومی",
    priority: "medium",
    status: "assigned",
    department: "خدمات و نظافت",
    contractor: DUTY["خدمات و نظافت"].contractor,
    assignee: "ندا صالحی",
    reporter: "رضا نعمتی",
    openedAt: "2026-11-30T09:00:00+03:30",
    dueAt: "2026-12-01T09:00:00+03:30",
    mapX: 920,
    mapY: 240,
    beforeScene: "restroom",
    beforeCaption: "سطل سرویس پشتیبان سرریز شده",
    timeline: [
      event("DF-1405-0795-1", "2026-11-30T09:00:00+03:30", "رضا نعمتی", "جانشین مدیر ترمینال", "created", "تأخیر تخلیه در گشت عصر ثبت شد."),
      event("DF-1405-0795-2", "2026-11-30T09:15:00+03:30", "سامانه", "ارجاع خودکار", "assigned", "به خدمات فرودگاهی سامان ارجاع شد و تا این ساعت اقدامی ثبت نشده است."),
    ],
  }),
  defect({
    id: "DF-1405-0802",
    title: "پارگی جزئی مبل سالن تشریفات",
    description: "درز یک مبل سه‌نفره در سالن CIP باز شده است. استفاده از آن برای مسافر مناسب نیست.",
    terminalId: "cip",
    floorId: "cipf",
    zoneId: "cip-lounge",
    domain: "تجهیزات و مبلمان",
    priority: "low",
    status: "new",
    department: "خدمات و نظافت",
    contractor: DUTY["خدمات و نظافت"].contractor,
    assignee: "ندا صالحی",
    reporter: "سارا محمدی",
    openedAt: "2026-11-30T12:00:00+03:30",
    dueAt: "2026-12-03T12:00:00+03:30",
    mapX: 620,
    mapY: 300,
    beforeScene: "chair",
    beforeCaption: "درز بازشده دسته مبل",
    timeline: [
      event("DF-1405-0802-1", "2026-11-30T12:00:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "نقص ظاهری مبلمان CIP ثبت شد."),
    ],
  }),
  defect({
    id: "DF-1405-0770",
    title: "نشتی سقف کاذب سالن پذیرش",
    description: "لکه رطوبت بالای ردیف کانتر ۱۲ برطرف و سقف خشک شد. مدیر ترمینال رفع را دیروز تأیید کرد.",
    terminalId: "salam",
    floorId: "s1",
    zoneId: "s1-checkin",
    domain: "تأسیسات مکانیکی",
    priority: "medium",
    status: "closed",
    department: "تأسیسات مکانیکی",
    contractor: DUTY["تأسیسات مکانیکی"].contractor,
    assignee: "کاوه مرادی",
    reporter: "علی رضایی",
    openedAt: "2026-11-30T08:10:00+03:30",
    dueAt: "2026-12-01T08:10:00+03:30",
    respondedAt: "2026-11-30T09:00:00+03:30",
    closedAt: "2026-11-30T19:40:00+03:30",
    mapX: 180,
    mapY: 140,
    beforeScene: "leak",
    afterScene: "leak-fixed",
    beforeCaption: "لکه رطوبت پیش از اصلاح عایق",
    afterCaption: "سقف پس از خشک‌سازی و بستن منشأ",
    correctiveNote: "اتصال لوله در سقف کاذب اصلاح و سطح خشک شد.",
    timeline: [
      event("DF-1405-0770-1", "2026-11-30T08:10:00+03:30", "علی رضایی", "بازرس تأسیسات", "created", "نشتی سقف پذیرش ثبت شد."),
      event("DF-1405-0770-2", "2026-11-30T15:30:00+03:30", "کاوه مرادی", "کارشناس تأسیسات", "submitted", "اصلاح اتصال و تصویر پس از کار ارسال شد."),
      event("DF-1405-0770-3", "2026-11-30T19:40:00+03:30", "سارا محمدی", "مدیر ترمینال", "approved", "رفع در محل دیده و پرونده بسته شد."),
    ],
  }),
  defect({
    id: "DF-1405-0766",
    title: "اختلال بلندگوی زون PA ترانزیت",
    description: "اعلان آزمایشی شیفت صبح در زون شرق شنیده نمی‌شد. ماژول زون تعویض و آزمون مجدد تأیید شد.",
    terminalId: "salam",
    floorId: "s2",
    zoneId: "s2-transit",
    equipmentId: "eq-pa",
    domain: "سیستم‌های فرودگاهی",
    priority: "high",
    status: "closed",
    department: "سیستم‌های فرودگاهی",
    contractor: DUTY["سیستم‌های فرودگاهی"].contractor,
    assignee: "شبنم یوسفی",
    reporter: "سارا محمدی",
    openedAt: "2026-12-01T06:10:00+03:30",
    dueAt: "2026-12-01T10:10:00+03:30",
    respondedAt: "2026-12-01T06:40:00+03:30",
    closedAt: "2026-12-01T09:20:00+03:30",
    mapX: 820,
    mapY: 168,
    beforeScene: "fids",
    afterScene: "lighting-ok",
    beforeCaption: "رک صوتی با خطای زون شرق",
    afterCaption: "آزمون اعلان پس از تعویض ماژول",
    correctiveNote: "ماژول تقویت زون شرق تعویض شد.",
    timeline: [
      event("DF-1405-0766-1", "2026-12-01T06:10:00+03:30", "سارا محمدی", "مدیر ترمینال", "created", "اختلال اعلان صبحگاهی ثبت شد."),
      event("DF-1405-0766-2", "2026-12-01T08:50:00+03:30", "شبنم یوسفی", "کارشناس سامانه‌ها", "submitted", "آزمون صوتی مجدد موفق بود."),
      event("DF-1405-0766-3", "2026-12-01T09:20:00+03:30", "سارا محمدی", "مدیر ترمینال", "approved", "اعلان آزمایشی در سالن شنیده شد و پرونده بسته شد."),
    ],
  }),
];

const TITLE_BANK: { title: string; domain: string; department: string; priority: Priority }[] = [
  { title: "کاهش روشنایی موضعی", domain: "تأسیسات الکتریکی", department: "برق و روشنایی", priority: "medium" },
  { title: "اختلال نمایشگر اطلاع‌رسانی", domain: "سیستم‌های فرودگاهی", department: "سیستم‌های فرودگاهی", priority: "high" },
  { title: "تأخیر جمع‌آوری پسماند", domain: "نظافت و خدمات عمومی", department: "خدمات و نظافت", priority: "medium" },
  { title: "نقص شیرآلات سرویس بهداشتی", domain: "سرویس‌های بهداشتی", department: "خدمات و نظافت", priority: "medium" },
  { title: "صدای غیرعادی پله‌برقی", domain: "تأسیسات مکانیکی", department: "تأسیسات مکانیکی", priority: "high" },
  { title: "مانع موقت در مسیر توان‌یابان", domain: "دسترسی‌پذیری", department: "خدمات و نظافت", priority: "medium" },
  { title: "خاموشی تابلو راهنما", domain: "علائم و راهنمایی مسافران", department: "علائم و اطلاع‌رسانی", priority: "low" },
  { title: "کسری شارژ کپسول اطفا", domain: "ایمنی و آتش‌نشانی", department: "ایمنی و آتش‌نشانی", priority: "high" },
  { title: "پارگی روکش مبلمان انتظار", domain: "تجهیزات و مبلمان", department: "خدمات و نظافت", priority: "low" },
  { title: "نشتی جزئی سقف کاذب", domain: "تأسیسات مکانیکی", department: "تأسیسات مکانیکی", priority: "medium" },
  { title: "قطعی کیوسک پذیرش", domain: "سالن پذیرش مسافر", department: "سیستم‌های فرودگاهی", priority: "high" },
  { title: "کندی نوار نقاله بار", domain: "سالن ورودی و تحویل بار", department: "تأسیسات مکانیکی", priority: "high" },
];

const SLA_TARGET: Record<string, number> = {
  "ایمنی و آتش‌نشانی": 0.97,
  "برق و روشنایی": 0.93,
  "تأسیسات مکانیکی": 0.84,
  "سیستم‌های فرودگاهی": 0.9,
  "علائم و اطلاع‌رسانی": 0.92,
  "خدمات و نظافت": 0.78,
};

function mulberry32(seed: number) {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildClosedDefects(): Defect[] {
  const rand = mulberry32(140510);
  const now = Date.parse("2026-12-01T11:40:00+03:30");
  const months = [
    { start: Date.parse("2026-05-22T08:00:00+03:30"), days: 31, count: 14 },
    { start: Date.parse("2026-06-22T08:00:00+03:30"), days: 31, count: 18 },
    { start: Date.parse("2026-07-23T08:00:00+03:30"), days: 31, count: 20 },
    { start: Date.parse("2026-08-23T08:00:00+03:30"), days: 31, count: 15 },
    { start: Date.parse("2026-09-23T08:00:00+03:30"), days: 30, count: 13 },
    { start: Date.parse("2026-10-23T08:00:00+03:30"), days: 30, count: 18 },
    { start: Date.parse("2026-11-22T08:00:00+03:30"), days: 9, count: 12 },
  ];
  const list: Defect[] = [];
  let sequence = 510;
  months.forEach((month) => {
    for (let index = 0; index < month.count; index += 1) {
      const sample = TITLE_BANK[Math.floor(rand() * TITLE_BANK.length)];
      const roll = rand();
      const terminalId = roll < 0.68 ? "salam" : roll < 0.9 ? "t1" : "cip";
      const zones = zonesOfTerminal(terminalId);
      const preferred = (ZONE_FIT[sample.domain] ?? [])
        .map((id) => zones.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
      const pool = preferred.length ? preferred : zones;
      const zone = pool[Math.floor(rand() * pool.length)];
      const priority = sample.department === "ایمنی و آتش‌نشانی" && roll < 0.55 ? "critical" : sample.priority;
      const sla = SLA_HOURS[priority];
      const opened = month.start + Math.floor(rand() * month.days) * 86400000 + (7 + Math.floor(rand() * 10)) * 3600000;
      const due = opened + sla * 3600000;
      const onTime = rand() < (SLA_TARGET[sample.department] ?? 0.9);
      const factor = onTime ? 0.35 + rand() * 0.5 : 1.15 + rand() * 0.7;
      let closed = opened + sla * factor * 3600000;
      if (closed > now - 3600000) closed = now - 3600000 - Math.floor(rand() * 6) * 3600000;
      if (closed <= opened) closed = opened + 45 * 60000;
      const openedIso = new Date(opened).toISOString();
      const closedIso = new Date(closed).toISOString();
      const dueIso = new Date(due).toISOString();
      const actuallyLate = closed > due;
      const id = `DF-1405-${sequence}`;
      sequence += 1;
      const reporter = REPORTERS[Math.floor(rand() * REPORTERS.length)];
      const duty = DUTY[sample.department];
      const returns = rand() < 0.1 ? 1 : 0;
      list.push(
        defect({
          id,
          title: `${sample.title} · ${zone.name}`,
          description: "سابقه بسته‌شده برای محاسبه روند، SLA و عملکرد واحد. جزئیات میدانی در آرشیو پرونده است.",
          terminalId,
          floorId: zone.floorId,
          zoneId: zone.id,
          domain: sample.domain,
          priority,
          status: "closed",
          department: sample.department,
          contractor: duty.contractor,
          assignee: duty.assignee,
          reporter,
          openedAt: openedIso,
          dueAt: dueIso,
          respondedAt: new Date(opened + 40 * 60000).toISOString(),
          closedAt: closedIso,
          repeatCount: rand() < 0.08 ? 2 : 1,
          returns,
          mapX: zone.x + zone.w / 2,
          mapY: zone.y + zone.h / 2,
          timeline: [
            event(`${id}-c`, openedIso, reporter, "بازرس ترمینال", "created", "پرونده در بازرسی دوره‌ای ثبت شد."),
            event(
              `${id}-a`,
              closedIso,
              "سارا محمدی",
              "مدیر ترمینال",
              "approved",
              actuallyLate ? "رفع تأیید شد اما خارج از مهلت SLA." : "رفع در مهلت مجاز تأیید و پرونده بسته شد.",
            ),
          ],
        }),
      );
    }
  });
  return list;
}

export const CURATED_INSPECTIONS: Inspection[] = [
  { id: "INS-1405-0410", title: "نظافت افتتاحیه سالن پذیرش", templateKey: "cleaning", domain: "نظافت و خدمات عمومی", terminalId: "salam", floorId: "s1", zoneId: "s1-checkin", inspector: "سارا محمدی", shift: "صبح", scheduledAt: "2026-12-01T07:10:00+03:30", status: "completed", progress: 100 },
  { id: "INS-1405-0411", title: "ایمنی سرویس‌های گیت", templateKey: "safety", domain: "ایمنی و آتش‌نشانی", terminalId: "salam", floorId: "s2", zoneId: "s2-wc", inspector: "مریم کریمی", shift: "صبح", scheduledAt: "2026-12-01T08:00:00+03:30", status: "completed", progress: 100 },
  { id: "INS-1405-0412", title: "بازرسی روزانه سالن ترانزیت", templateKey: "transit", domain: "سالن ترانزیت", terminalId: "salam", floorId: "s2", zoneId: "s2-transit", inspector: "سارا محمدی", shift: "صبح", scheduledAt: "2026-12-01T09:30:00+03:30", status: "in_progress", progress: 33 },
  { id: "INS-1405-0413", title: "تأسیسات سالن ورودی", templateKey: "mechanical", domain: "تأسیسات مکانیکی", terminalId: "salam", floorId: "s2", zoneId: "s0-bag", inspector: "علی رضایی", shift: "صبح", scheduledAt: "2026-12-01T10:15:00+03:30", status: "in_progress", progress: 50 },
  { id: "INS-1405-0414", title: "بازبینی سالن اضطراری", templateKey: "safety", domain: "ایمنی و آتش‌نشانی", terminalId: "salam", floorId: "s2", zoneId: "s2-exit", inspector: "مریم کریمی", shift: "صبح", scheduledAt: "2026-12-01T13:30:00+03:30", status: "scheduled", progress: 0 },
  { id: "INS-1405-0415", title: "روشنایی سالن ترانزیت", templateKey: "electrical", domain: "تأسیسات الکتریکی", terminalId: "salam", floorId: "s2", zoneId: "s2-transit", inspector: "رضا نعمتی", shift: "عصر", scheduledAt: "2026-12-01T14:10:00+03:30", status: "scheduled", progress: 0 },
  { id: "INS-1405-0408", title: "بازدید صبح ترمینال ۱", templateKey: "cleaning", domain: "نظافت و خدمات عمومی", terminalId: "t1", floorId: "t1f", zoneId: "t1-hall", inspector: "علی رضایی", shift: "صبح", scheduledAt: "2026-12-01T07:40:00+03:30", status: "completed", progress: 100 },
  { id: "INS-1405-0409", title: "گیت‌های عصر ترمینال ۱", templateKey: "safety", domain: "ایمنی و آتش‌نشانی", terminalId: "t1", floorId: "t1f", zoneId: "t1-gates", inspector: "مریم کریمی", shift: "عصر", scheduledAt: "2026-12-01T13:00:00+03:30", status: "scheduled", progress: 0 },
  { id: "INS-1405-0407", title: "بازدید سالن تشریفات", templateKey: "cleaning", domain: "نظافت و خدمات عمومی", terminalId: "cip", floorId: "cipf", zoneId: "cip-lounge", inspector: "سارا محمدی", shift: "صبح", scheduledAt: "2026-12-01T08:20:00+03:30", status: "completed", progress: 100 },
];

function buildPastInspections(): Inspection[] {
  const inspectors = ["سارا محمدی", "علی رضایی", "مریم کریمی", "رضا نعمتی"];
  const patterns = [
    { templateKey: "cleaning", domain: "نظافت و خدمات عمومی", zoneId: "s1-checkin" },
    { templateKey: "safety", domain: "ایمنی و آتش‌نشانی", zoneId: "s2-exit" },
    { templateKey: "transit", domain: "سالن ترانزیت", zoneId: "s2-transit" },
    { templateKey: "mechanical", domain: "تأسیسات مکانیکی", zoneId: "s0-bag" },
  ];
  const list: Inspection[] = [];
  let sequence = 300;
  for (let day = 0; day < 9; day += 1) {
    const base = Date.parse("2026-11-22T07:30:00+03:30") + day * 86400000;
    patterns.forEach((pattern, index) => {
      if (index > 1 && day % 2 === 1) return;
      const zoneId = pattern.zoneId;
      const zone = zonesOfTerminal("salam").find((item) => item.id === zoneId);
      if (!zone) return;
      const id = `INS-1405-0${sequence}`;
      sequence += 1;
      list.push({
        id,
        title: pattern.domain,
        templateKey: pattern.templateKey,
        domain: pattern.domain,
        terminalId: "salam",
        floorId: zone.floorId,
        zoneId: zone.id,
        inspector: inspectors[(day + index) % inspectors.length],
        shift: "صبح",
        scheduledAt: new Date(base + index * 3600000).toISOString(),
        status: "completed",
        progress: 100,
      });
    });
    if (day % 2 === 0) {
      list.push({
        id: `INS-1405-0${sequence}`,
        title: "بازدید عمومی ترمینال ۱",
        templateKey: "cleaning",
        domain: "نظافت و خدمات عمومی",
        terminalId: "t1",
        floorId: "t1f",
        zoneId: "t1-hall",
        inspector: inspectors[day % inspectors.length],
        shift: "صبح",
        scheduledAt: new Date(base + 2 * 3600000).toISOString(),
        status: "completed",
        progress: 100,
      });
      sequence += 1;
    }
    if (day % 3 === 0) {
      list.push({
        id: `INS-1405-0${sequence}`,
        title: "بازدید تشریفات",
        templateKey: "cleaning",
        domain: "نظافت و خدمات عمومی",
        terminalId: "cip",
        floorId: "cipf",
        zoneId: "cip-lounge",
        inspector: "سارا محمدی",
        shift: "صبح",
        scheduledAt: new Date(base + 3 * 3600000).toISOString(),
        status: "completed",
        progress: 100,
      });
      sequence += 1;
    }
  }
  return list;
}

function answer(status: Answer["status"], comment = ""): Answer {
  return { status, comment, files: [] };
}

function answersFor(templateKey: string, preset: Record<string, Answer>) {
  return Object.fromEntries(
    TEMPLATES[templateKey].map((item) => [item.id, preset[item.id] ?? answer(null)]),
  );
}

export const INITIAL_ANSWERS: Record<string, Record<string, Answer>> = {
  "INS-1405-0412": answersFor("transit", {
    t1: answer("ok"),
    t2: answer("ok"),
    t3: answer("review", "لکه روغن نزدیک ردیف صندلی ۱۲ دیده شد. منشأ آن در این بازدید مشخص نیست."),
    t4: answer("ok"),
  }),
  "INS-1405-0413": answersFor("mechanical", {
    m1: answer("ok"),
    m2: answer("review", "کاروسل ۲ متوقف است و پرونده DF-1405-0836 هنوز باز است."),
    m4: answer("ok"),
  }),
};

export const INITIAL_NOTICES: Notice[] = [
  { id: "n1", unread: true, tone: "red", title: "عبور از مهلت کاروسل ۲", body: "توقف کاروسل تحویل بار از سقف ۴ ساعت تجهیزات حیاتی گذشته است.", href: "/defects/DF-1405-0836", at: "2026-12-01T10:51:00+03:30" },
  { id: "n2", unread: true, tone: "amber", title: "منتظر تأیید شما", body: "رفع روشنایی ردیف شرق ترانزیت برای تأیید مدیر ترمینال ارسال شد.", href: "/defects/DF-1405-0822", at: "2026-12-01T10:40:00+03:30" },
  { id: "n3", unread: true, tone: "red", title: "نقص ایمنی جدید", body: "افت فشار اعلام حریق زون ۳ در مسیر گیت‌های B ثبت شد.", href: "/defects/DF-1405-0847", at: "2026-12-01T11:22:00+03:30" },
  { id: "n4", unread: false, tone: "blue", title: "بازرسی بعدی شیفت", body: "بازبینی مسیر خروج گیت B ساعت ۱۳:۳۰ برنامه‌ریزی شده است.", href: "/inspections/INS-1405-0414", at: "2026-12-01T08:05:00+03:30" },
];

export function createSeed() {
  return {
    defects: [...CURATED_DEFECTS, ...buildClosedDefects()],
    inspections: [...CURATED_INSPECTIONS, ...buildPastInspections()],
    answers: INITIAL_ANSWERS,
    notices: INITIAL_NOTICES,
  };
}

export const DOMAIN_NAMES = DOMAINS.map((domain) => domain.name);

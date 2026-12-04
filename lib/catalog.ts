import type { CheckItem, Equipment, Floor, Terminal, Zone } from "@/lib/types";

export const CURRENT_USER = {
  name: "سارا محمدی",
  initials: "سم",
  role: "مدیر ترمینال",
  scope: "ترمینال سلام",
  code: "IKAC-20418",
  shift: "صبح",
  shiftStart: "2026-12-01T06:00:00+03:30",
  shiftEnd: "2026-12-01T14:00:00+03:30",
  deputy: "رضا نعمتی",
} as const;

export const SLA_HOURS = { critical: 1, high: 4, medium: 24, low: 72 } as const;

export const SLA_RULE = {
  critical: "اقدام فوری · سقف ۱ ساعت",
  high: "حداکثر ۴ ساعت",
  medium: "حداکثر ۲۴ ساعت",
  low: "حداکثر ۷۲ ساعت",
} as const;

export const DEPARTMENTS = [
  "ایمنی و آتش‌نشانی",
  "برق و روشنایی",
  "تأسیسات مکانیکی",
  "سیستم‌های فرودگاهی",
  "علائم و اطلاع‌رسانی",
  "خدمات و نظافت",
] as const;

export const DUTY: Record<string, { contractor: string; assignee: string }> = {
  "ایمنی و آتش‌نشانی": { contractor: "ایمن‌سازه اسپاد", assignee: "جواد اکبری" },
  "برق و روشنایی": { contractor: "شرکت روشنایی پارس‌نیرو", assignee: "پدرام نیک‌فر" },
  "تأسیسات مکانیکی": { contractor: "پیمانکار تأسیسات آسمان", assignee: "کاوه مرادی" },
  "سیستم‌های فرودگاهی": { contractor: "فناوری اطلاعات شهر فرودگاهی", assignee: "شبنم یوسفی" },
  "علائم و اطلاع‌رسانی": { contractor: "فناوری اطلاعات شهر فرودگاهی", assignee: "هستی راد" },
  "خدمات و نظافت": { contractor: "خدمات فرودگاهی سامان", assignee: "ندا صالحی" },
};

export const DOMAINS: { id: string; name: string; department: string }[] = [
  { id: "cleaning", name: "نظافت و خدمات عمومی", department: "خدمات و نظافت" },
  { id: "restroom", name: "سرویس‌های بهداشتی", department: "خدمات و نظافت" },
  { id: "furniture", name: "تجهیزات و مبلمان", department: "خدمات و نظافت" },
  { id: "systems", name: "سیستم‌های فرودگاهی", department: "سیستم‌های فرودگاهی" },
  { id: "mechanical", name: "تأسیسات مکانیکی", department: "تأسیسات مکانیکی" },
  { id: "electrical", name: "تأسیسات الکتریکی", department: "برق و روشنایی" },
  { id: "safety", name: "ایمنی و آتش‌نشانی", department: "ایمنی و آتش‌نشانی" },
  { id: "checkin", name: "سالن پذیرش مسافر", department: "سیستم‌های فرودگاهی" },
  { id: "transit", name: "سالن ترانزیت", department: "خدمات و نظافت" },
  { id: "baggage", name: "سالن ورودی و تحویل بار", department: "تأسیسات مکانیکی" },
  { id: "signage", name: "علائم و راهنمایی مسافران", department: "علائم و اطلاع‌رسانی" },
  { id: "access", name: "دسترسی‌پذیری", department: "خدمات و نظافت" },
];

export const TERMINALS: Terminal[] = [
  { id: "salam", name: "ترمینال سلام", code: "SALAM", role: "پروازهای بین‌المللی" },
  { id: "t1", name: "ترمینال ۱", code: "T1", role: "حج و پرواز برنامه‌ای" },
  { id: "cip", name: "ساختمان CIP", code: "CIP", role: "تشریفات" },
];

export const FLOORS: Floor[] = [
  { id: "s0", terminalId: "salam", name: "همکف", level: "ورودی، تحویل بار و گمرک" },
  { id: "s1", terminalId: "salam", name: "طبقه اول", level: "پذیرش، گذرنامه و بازرسی" },
  { id: "s2", terminalId: "salam", name: "طبقه دوم", level: "ترانزیت و گیت‌های پرواز" },
  { id: "t1f", terminalId: "t1", name: "طبقه اصلی", level: "سالن عمومی و گیت" },
  { id: "cipf", terminalId: "cip", name: "طبقه تشریفات", level: "پذیرش و سالن" },
];

export const ZONES: Zone[] = [
  { id: "s2-entry", terminalId: "salam", floorId: "s2", name: "ورودی هوایی", hint: "پس از بازرسی امنیتی", x: 36, y: 220, w: 150, h: 200 },
  { id: "s2-transit", terminalId: "salam", floorId: "s2", name: "سالن ترانزیت", hint: "انتظار پیش از گیت", x: 202, y: 176, w: 268, h: 288 },
  { id: "s2-a", terminalId: "salam", floorId: "s2", name: "گیت‌های A1 تا A6", hint: "بازوی شمالی", x: 486, y: 156, w: 246, h: 148 },
  { id: "s2-b", terminalId: "salam", floorId: "s2", name: "گیت‌های B1 تا B6", hint: "بازوی جنوبی", x: 486, y: 336, w: 246, h: 148 },
  { id: "s2-exit", terminalId: "salam", floorId: "s2", name: "خروج اضطراری", hint: "مسیر تخلیه گیت B", x: 748, y: 176, w: 128, h: 288, criticalArea: true },
  { id: "s2-wc", terminalId: "salam", floorId: "s2", name: "سرویس بهداشتی", hint: "بلوک گیت‌ها", x: 890, y: 176, w: 122, h: 132 },
  { id: "s2-shop", terminalId: "salam", floorId: "s2", name: "فضای تجاری", hint: "واحدهای انتهای سالن", x: 890, y: 324, w: 122, h: 140 },
  { id: "s1-checkin", terminalId: "salam", floorId: "s1", name: "سالن پذیرش", hint: "کانتر ایرلاین‌ها", x: 40, y: 70, w: 430, h: 250 },
  { id: "s1-cuss", terminalId: "salam", floorId: "s1", name: "کیوسک CUSS", hint: "پذیرش خودکار", x: 40, y: 340, w: 200, h: 210 },
  { id: "s1-queue", terminalId: "salam", floorId: "s1", name: "مسیر صف", hint: "هدایت مسافر به کانتر", x: 258, y: 340, w: 212, h: 210 },
  { id: "s1-security", terminalId: "salam", floorId: "s1", name: "بازرسی امنیتی", hint: "گیت بازرسی و ایکس‌ری", x: 496, y: 70, w: 250, h: 480 },
  { id: "s1-passport", terminalId: "salam", floorId: "s1", name: "کنترل گذرنامه", hint: "خروجی بین‌الملل", x: 766, y: 70, w: 230, h: 480 },
  { id: "s0-arrive", terminalId: "salam", floorId: "s0", name: "ورودی پرواز ورودی", hint: "پل هوایی تا سالن", x: 36, y: 56, w: 210, h: 250 },
  { id: "s0-bag", terminalId: "salam", floorId: "s0", name: "سالن تحویل بار", hint: "کاروسل‌های ورودی", x: 264, y: 56, w: 470, h: 360 },
  { id: "s0-customs", terminalId: "salam", floorId: "s0", name: "گمرک", hint: "کنترل بار همراه", x: 754, y: 56, w: 246, h: 200 },
  { id: "s0-out", terminalId: "salam", floorId: "s0", name: "خروجی عمومی", hint: "ملاقات‌کنندگان", x: 754, y: 276, w: 246, h: 140 },
  { id: "s0-plant", terminalId: "salam", floorId: "s0", name: "اتاق تأسیسات", hint: "هواساز و تابلو برق", x: 36, y: 326, w: 210, h: 220 },
  { id: "t1-hall", terminalId: "t1", floorId: "t1f", name: "سالن عمومی", hint: "پذیرش و انتظار", x: 40, y: 80, w: 500, h: 460 },
  { id: "t1-gates", terminalId: "t1", floorId: "t1f", name: "گیت‌های پروازی", hint: "خروج مسافر", x: 560, y: 80, w: 280, h: 460 },
  { id: "t1-svc", terminalId: "t1", floorId: "t1f", name: "خدمات پشتیبان", hint: "سرویس و انبار مصرفی", x: 860, y: 80, w: 144, h: 460 },
  { id: "cip-in", terminalId: "cip", floorId: "cipf", name: "پذیرش تشریفات", hint: "میزبان و کنترل", x: 70, y: 80, w: 280, h: 460 },
  { id: "cip-lounge", terminalId: "cip", floorId: "cipf", name: "سالن تشریفات", hint: "انتظار مسافر CIP", x: 370, y: 80, w: 430, h: 460 },
  { id: "cip-svc", terminalId: "cip", floorId: "cipf", name: "پشتیبانی سالن", hint: "آبدارخانه و خدمات", x: 820, y: 80, w: 170, h: 460 },
];

export const EQUIPMENT: Equipment[] = [
  { id: "eq-fids-a", name: "خوشه نمایشگر FIDS ردیف A", code: "FIDS-A-03", zoneId: "s2-a", kind: "fids", x: 600, y: 230 },
  { id: "eq-pa", name: "زون صوتی PA ترانزیت", code: "PA-T2-04", zoneId: "s2-transit", kind: "audio", x: 330, y: 250 },
  { id: "eq-facp", name: "پنل اعلام حریق زون ۳", code: "FACP-Z3", zoneId: "s2-exit", kind: "fire", x: 794, y: 250 },
  { id: "eq-exit-b", name: "تابلو خروج اضطراری B4", code: "EX-B4", zoneId: "s2-b", kind: "fire", x: 620, y: 430 },
  { id: "eq-esc", name: "پله‌برقی شمالی پذیرش", code: "ESC-N-01", zoneId: "s1-checkin", kind: "escalator", x: 180, y: 180 },
  { id: "eq-cuss", name: "ردیف کیوسک CUSS", code: "CUSS-12", zoneId: "s1-cuss", kind: "kiosk", x: 130, y: 440 },
  { id: "eq-car2", name: "کاروسل شماره ۲", code: "BHS-C2", zoneId: "s0-bag", kind: "baggage", x: 470, y: 230 },
  { id: "eq-ahu", name: "هواساز سالن ورودی", code: "AHU-A1", zoneId: "s0-plant", kind: "hvac", x: 140, y: 430 },
  { id: "eq-hvac-t1", name: "هواساز سالن ترمینال ۱", code: "AHU-T1", zoneId: "t1-hall", kind: "hvac", x: 250, y: 280 },
  { id: "eq-cip", name: "فن‌کویل سالن تشریفات", code: "FCU-CIP", zoneId: "cip-lounge", kind: "hvac", x: 560, y: 280 },
];

export const TEMPLATES: Record<string, CheckItem[]> = {
  transit: [
    { id: "t1", group: "نظافت و خدمات عمومی", title: "نظافت کف سالن ترانزیت", hint: "لکه، پسماند و رطوبت در مسیر اصلی مسافر", weight: 8, owner: "خدمات و نظافت" },
    { id: "t2", group: "نظافت و خدمات عمومی", title: "سطل‌های پسماند", hint: "سرریز نبودن و وجود کیسه", weight: 5, owner: "خدمات و نظافت" },
    { id: "t3", group: "نظافت و خدمات عمومی", title: "شیشه و سطوح تماس", hint: "اثر دست، گرد و غبار و شکستگی", weight: 5, owner: "خدمات و نظافت" },
    { id: "t4", group: "تجهیزات و مبلمان", title: "صندلی‌های انتظار ردیف شرق", hint: "پارگی، لق بودن و آلودگی روکش", weight: 6, owner: "خدمات و نظافت" },
    { id: "t5", group: "تجهیزات و مبلمان", title: "کانتر اطلاعات", hint: "سلامت بدنه و تجهیزات روی کانتر", weight: 4, owner: "خدمات و نظافت" },
    { id: "t6", group: "سیستم‌های فرودگاهی", title: "نمایشگرهای FIDS گیت A", hint: "روشن بودن و شکست پیکسل", weight: 10, owner: "سیستم‌های فرودگاهی" },
    { id: "t7", group: "سیستم‌های فرودگاهی", title: "سامانه صوتی PA", hint: "وضوح اعلان آزمایشی شیفت", weight: 8, owner: "سیستم‌های فرودگاهی" },
    { id: "t8", group: "ایمنی و آتش‌نشانی", title: "مسیر خروج اضطراری گیت B", hint: "مسیر بدون مانع و درب سالم", weight: 15, owner: "ایمنی و آتش‌نشانی", critical: true },
    { id: "t9", group: "ایمنی و آتش‌نشانی", title: "کپسول و جعبه اطفا", hint: "شارژ، پلمب و دسترسی", weight: 12, owner: "ایمنی و آتش‌نشانی", critical: true },
    { id: "t10", group: "ایمنی و آتش‌نشانی", title: "چراغ و تابلو خروج", hint: "روشنایی حالت عادی و باتری", weight: 12, owner: "برق و روشنایی", critical: true },
    { id: "t11", group: "دسترسی‌پذیری", title: "مسیر توان‌یابان", hint: "عرض مسیر و نبود مانع موقت", weight: 8, owner: "خدمات و نظافت" },
    { id: "t12", group: "دسترسی‌پذیری", title: "سرویس بهداشتی دسترس‌پذیر", hint: "فضای گردش و زنگ اضطرار", weight: 7, owner: "خدمات و نظافت" },
  ],
  mechanical: [
    { id: "m1", group: "تحویل بار", title: "کاروسل شماره ۱", hint: "حرکت یکنواخت و صدای غیرعادی", weight: 10, owner: "تأسیسات مکانیکی" },
    { id: "m2", group: "تحویل بار", title: "کاروسل شماره ۲", hint: "توقف، لرزش یا نشتی", weight: 12, owner: "تأسیسات مکانیکی", critical: true },
    { id: "m3", group: "تحویل بار", title: "حفاظ و لاستیک لبه نوار", hint: "پارگی یا بیرون‌زدگی", weight: 6, owner: "تأسیسات مکانیکی" },
    { id: "m4", group: "خدمات مسافر", title: "چرخ‌دستی‌های سالن", hint: "تعداد آماده و سلامت چرخ", weight: 4, owner: "خدمات و نظافت" },
    { id: "m5", group: "تأسیسات", title: "هواساز اتاق تأسیسات", hint: "صدا، نشتی و نشانگر فشار", weight: 8, owner: "تأسیسات مکانیکی" },
    { id: "m6", group: "ایمنی", title: "مسیر خروج سالن بار", hint: "بدون انسداد تا درب خارجی", weight: 10, owner: "ایمنی و آتش‌نشانی", critical: true },
  ],
  safety: [
    { id: "s1", group: "خروج اضطراری", title: "آزادی مسیر تخلیه", hint: "نبود کالا، مانع و درِ قفل‌شده", weight: 15, owner: "ایمنی و آتش‌نشانی", critical: true },
    { id: "s2", group: "خروج اضطراری", title: "روشنایی اضطراری مسیر", hint: "چراغ‌های همیشه روشن", weight: 12, owner: "برق و روشنایی", critical: true },
    { id: "s3", group: "اطفا", title: "جعبه آتش‌نشانی راهرو", hint: "شلنگ، نازل و پلمب", weight: 10, owner: "ایمنی و آتش‌نشانی", critical: true },
    { id: "s4", group: "اعلام حریق", title: "پنل FACP زون ۳", hint: "فشار، خطا و چراغ آلارم", weight: 12, owner: "ایمنی و آتش‌نشانی", critical: true },
    { id: "s5", group: "علائم", title: "تابلوهای خروج", hint: "دید، نور و جهت صحیح", weight: 6, owner: "علائم و اطلاع‌رسانی" },
    { id: "s6", group: "دسترسی", title: "درب دسترس‌پذیر مسیر امن", hint: "نیروی بازشدن و عرض مفید", weight: 6, owner: "خدمات و نظافت" },
  ],
  electrical: [
    { id: "e1", group: "روشنایی", title: "ردیف چراغ سالن ترانزیت", hint: "خاموشی، چشمک و یکنواختی", weight: 8, owner: "برق و روشنایی" },
    { id: "e2", group: "روشنایی", title: "چراغ اضطراری راهرو C", hint: "تست باتری و روشن بودن", weight: 12, owner: "برق و روشنایی", critical: true },
    { id: "e3", group: "تابلو", title: "تابلو برق انتهای سالن", hint: "دربسته بودن و نبود بوی سوختگی", weight: 8, owner: "برق و روشنایی" },
    { id: "e4", group: "تابلو", title: "پریزهای خدمات کانتر", hint: "لقی، حرارت و درپوش", weight: 4, owner: "برق و روشنایی" },
    { id: "e5", group: "علائم", title: "نور تابلوهای راهنما", hint: "خاموشی موضعی", weight: 5, owner: "علائم و اطلاع‌رسانی" },
    { id: "e6", group: "ایمنی", title: "روشنایی مسیر خروج", hint: "حداقل شدت نور مسیر تخلیه", weight: 10, owner: "برق و روشنایی", critical: true },
  ],
  cleaning: [
    { id: "c1", group: "نظافت", title: "کف سالن پذیرش", hint: "خشک بودن و نبود پسماند", weight: 8, owner: "خدمات و نظافت" },
    { id: "c2", group: "نظافت", title: "کانترها و صف", hint: "سطح تمیز و نوار صف سالم", weight: 5, owner: "خدمات و نظافت" },
    { id: "c3", group: "نظافت", title: "سطل‌های ورودی", hint: "تخلیه به‌موقع", weight: 4, owner: "خدمات و نظافت" },
    { id: "c4", group: "سرویس بهداشتی", title: "مواد مصرفی", hint: "صابون، دستمال و سطل", weight: 6, owner: "خدمات و نظافت" },
    { id: "c5", group: "سرویس بهداشتی", title: "شیرآلات و تهویه", hint: "نشتی، بو و کارکرد فن", weight: 6, owner: "خدمات و نظافت" },
    { id: "c6", group: "مبلمان", title: "نیمکت انتظار", hint: "پارگی و آلودگی", weight: 4, owner: "خدمات و نظافت" },
  ],
};

export const TEMPLATE_OPTIONS = [
  { key: "transit", label: "بازرسی روزانه سالن ترانزیت", domain: "سالن ترانزیت" },
  { key: "mechanical", label: "تأسیسات تحویل بار", domain: "تأسیسات مکانیکی" },
  { key: "safety", label: "ایمنی و مسیر خروج", domain: "ایمنی و آتش‌نشانی" },
  { key: "electrical", label: "روشنایی و برق", domain: "تأسیسات الکتریکی" },
  { key: "cleaning", label: "نظافت و خدمات عمومی", domain: "نظافت و خدمات عمومی" },
];

export function terminalById(id: string) {
  const terminal = TERMINALS.find((item) => item.id === id);
  if (!terminal) throw new Error(`unknown terminal ${id}`);
  return terminal;
}

export function floorById(id: string) {
  const floor = FLOORS.find((item) => item.id === id);
  if (!floor) throw new Error(`unknown floor ${id}`);
  return floor;
}

export function zoneById(id: string) {
  const zone = ZONES.find((item) => item.id === id);
  if (!zone) throw new Error(`unknown zone ${id}`);
  return zone;
}

export function floorsOf(terminalId: string) {
  return FLOORS.filter((floor) => floor.terminalId === terminalId);
}

export function zonesOnFloor(floorId: string) {
  return ZONES.filter((zone) => zone.floorId === floorId);
}

export function zonesOfTerminal(terminalId: string) {
  return ZONES.filter((zone) => zone.terminalId === terminalId);
}

export function equipmentInZone(zoneId: string) {
  return EQUIPMENT.filter((item) => item.zoneId === zoneId);
}

export function equipmentOnFloor(floorId: string) {
  const ids = new Set(zonesOnFloor(floorId).map((zone) => zone.id));
  return EQUIPMENT.filter((item) => ids.has(item.zoneId));
}

export function locationLabel(zoneId: string) {
  const zone = zoneById(zoneId);
  const floor = floorById(zone.floorId);
  const terminal = terminalById(zone.terminalId);
  return `${terminal.name} · ${floor.name} · ${zone.name}`;
}

export function dutyForDepartment(department: string) {
  return DUTY[department] ?? { contractor: "پیمانکار تعیین‌نشده", assignee: "مسئول شیفت واحد" };
}

export function dutyForDomain(domainName: string) {
  const domain = DOMAINS.find((item) => item.name === domainName);
  const department = domain?.department ?? "خدمات و نظافت";
  return { department, ...dutyForDepartment(department) };
}

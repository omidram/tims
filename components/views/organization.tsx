"use client";

import { PageHeader, Panel } from "@/components/ui";
import { CURRENT_USER, DEPARTMENTS, DUTY, ROLES, SLA_RULE } from "@/lib/catalog";

const FLOW = [
  "برنامه بازدید",
  "ثبت شاخص",
  "پرونده نقص",
  "ارجاع واحد",
  "اقدام و تصویر بعد",
  "تأیید مدیر ترمینال",
  "بستن پرونده",
];

export function OrganizationView() {
  return (
    <div>
      <PageHeader
        eyebrow={`${CURRENT_USER.name} · ${CURRENT_USER.code}`}
        title="ساختار و دسترسی"
        lede="هشت نقش مشخصات فنی، ماتریس مسئولیت واحدها، و گردش کاری که اعلام «رفع شد» را با بستن پرونده یکی نمی‌گیرد."
      />
      <Panel title="گردش کار نقص">
        <div className="flow-rail" aria-label="مراحل پرونده">
          {FLOW.map((step, index) => (
            <span key={step}><b>{index + 1}</b>{step}</span>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12 }}>
          وضعیت هر شاخص فقط یکی از این سه است: مطلوب، دارای نقص، نیازمند بررسی. نقص، پرونده مستقل می‌سازد و بر اساس ماتریس زیر به واحد مسئول می‌رود. اگر واحد در مهلت اقدام نکند، مدیر ترمینال پرونده را به سطح بالاتر ارجاع می‌دهد. تصویر و شرح اقدام برای ارسال تأیید لازم است، و فقط مدیر ترمینال یا بازرس تعیین‌شده می‌تواند پرونده را ببندد.
        </p>
      </Panel>
      <div className="role-grid">
        {ROLES.map((role) => (
          <article key={role.id} className={`role-card ${role.name === CURRENT_USER.role ? "is-you" : ""}`}>
            <header>
              <b>{role.name}</b>
              {role.name === CURRENT_USER.role ? <span className="role-chip">نقش شما</span> : null}
            </header>
            <p>{role.access}</p>
          </article>
        ))}
      </div>
      <div className="split">
        <Panel title="ماتریس مسئولیت">
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>واحد مسئول</th><th>پیمانکار</th><th>پاسخگو</th></tr>
              </thead>
              <tbody>
                {DEPARTMENTS.map((name) => (
                  <tr key={name}>
                    <td data-label="واحد">{name}</td>
                    <td data-label="پیمانکار">{DUTY[name].contractor}</td>
                    <td data-label="پاسخگو">{DUTY[name].assignee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">واحد همکار می‌تواند کنار مسئول اصلی بنشیند، ولی یک نفر پاسخگوی مهلت است. جانشین شیفت جاری: {CURRENT_USER.deputy}.</p>
        </Panel>
        <Panel title="مهلت پیشنهادی SLA">
          <ul className="plain-list">
            <li><b>بحرانی.</b> {SLA_RULE.critical}. نمونه: انسداد مسیر یا سالن اضطراری.</li>
            <li><b>زیاد.</b> {SLA_RULE.high}. نمونه: توقف تجهیز حیاتی سالن.</li>
            <li><b>متوسط.</b> {SLA_RULE.medium}. خدمات و تجهیزات عمومی.</li>
            <li><b>کم.</b> {SLA_RULE.low}. نقص ظاهری.</li>
          </ul>
          <p className="muted">این زمان‌ها پیشنهادی‌اند و تا تأیید کارفرما نهایی نیستند. عبور از مهلت اعلان می‌سازد. توقف SLA فقط با علت مکتوب و تأیید مقام مجاز است.</p>
          <p className="muted">دسترسی {CURRENT_USER.name} به {CURRENT_USER.scope} محدود است. نقش‌های واحد، پرونده ترمینال‌های خارج از محدوده خود را نمی‌بینند.</p>
        </Panel>
      </div>
    </div>
  );
}

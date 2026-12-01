"use client";

import Link from "next/link";
import { Badge, Kpi, PageHeader, Panel } from "@/components/ui";
import { locationLabel } from "@/lib/catalog";
import { faNum, formatHours, formatPercent, healthBand, PRIORITY_LABEL, priorityTone, slaView } from "@/lib/format";
import { compliance, contractorStats, departmentStats, executiveBrief, isOpen, monthlyFlow, slaByPriority } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";

export function ExecutiveView() {
  const { defects, inspections } = useTims();
  const now = useNow();
  const brief = executiveBrief(defects, inspections, now);
  const months = monthlyFlow(defects);
  const maxMonth = Math.max(1, ...months.flatMap((month) => [month.opened, month.closed]));
  const departments = departmentStats(defects, undefined, now);
  const contractors = contractorStats(defects, now);
  const priorities = slaByPriority(defects, now);
  const critical = defects.filter((defect) => isOpen(defect) && defect.priority === "critical");
  const sla = compliance(defects, now);

  return (
    <div>
      <PageHeader
        eyebrow="مدیران ارشد و ناظر کارفرما"
        title="نمای مدیریت شهر فرودگاهی"
        lede={brief.text}
      />
      <div className="kpi-grid">
        <Kpi label="رعایت SLA کل" value={formatPercent(sla)} hint="از خرداد تا امروز، همه ترمینال‌ها" tone="green" />
        <Kpi label="نقص بحرانی باز" value={faNum(critical.length)} hint="هنوز تعیین‌تکلیف نهایی نشده" tone="red" />
        <Kpi label="واحدهای در رتبه‌بندی" value={faNum(departments.length)} hint="بر اساس SLA و نرخ بستن" />
        <Kpi label="پیمانکاران فعال" value={faNum(contractors.length)} hint="دارای پرونده در این دوره" />
      </div>
      <Panel title="مقایسه سلامت ترمینال‌ها" extra={<span className="muted">امتیاز پایین‌تر یعنی فشار عملیاتی بیشتر</span>}>
        <div className="rank">
          {[...brief.rows].sort((a, b) => a.score - b.score).map((row) => {
            const band = healthBand(row.score);
            return (
              <div key={row.id}>
                <div className="rank-row">
                  <b>{faNum(row.score)}</b>
                  <div>
                    <strong>{row.name}</strong>
                    <div className={`rank-track ${row.score >= 85 ? "good" : row.score >= 70 ? "" : row.score >= 55 ? "warn" : "bad"}`}>
                      <span style={{ width: `${row.score}%` }} />
                    </div>
                  </div>
                  <Badge tone={band.tone === "blue" ? "blue" : band.tone}>{band.label}</Badge>
                </div>
                <p className="muted">{faNum(row.critical)} بحرانی باز · {faNum(row.overdue)} تأخیر · SLA {formatPercent(row.sla)} · تکمیل بازدید {formatPercent(row.completion)}</p>
              </div>
            );
          })}
        </div>
        <details style={{ marginTop: 12 }}>
          <summary>فرمول امتیاز سلامت</summary>
          <p className="muted">از ۱۰۰ کم می‌شود: هر بحرانی باز ۵، هر اولویت زیاد ۲، هر متوسط ۰٫۵، هر کم ۰٫۲۵، هر تأخیر اضافه ۲، هر درصد فاصله تا SLA کامل ۰٫۱ و هر درصد فاصله تا تکمیل بازدید ۰٫۰۸. مهلت‌ها پیشنهاد RFP هستند و نقص بحرانیِ دارای تأخیر در هر دو بخش اثر دارد.</p>
        </details>
      </Panel>
      <div className="split">
        <Panel title="روند ماهانه ثبت و بستن" extra={<span className="legend"><span><i className="swatch" style={{ background: "#1a6fbf" }} />ثبت</span><span><i className="swatch" style={{ background: "#8fd0b4" }} />بسته</span></span>}>
          <div className="trend" aria-hidden="true">
            {months.map((month) => (
              <div key={month.name} className="trend-col" title={`${month.name}: ثبت ${month.opened}، بسته ${month.closed}`}>
                <div className="trend-bars">
                  <i className="bar bar-open" style={{ height: `${(month.opened / maxMonth) * 100}%` }} />
                  <i className="bar bar-close" style={{ height: `${(month.closed / maxMonth) * 100}%` }} />
                </div>
                <span>{month.name}</span>
              </div>
            ))}
          </div>
          <table className="sr-only">
            <tbody>
              {months.map((month) => <tr key={month.name}><td>{month.name}</td><td>{faNum(month.opened)}</td><td>{faNum(month.closed)}</td></tr>)}
            </tbody>
          </table>
        </Panel>
        <Panel title="رعایت SLA به تفکیک اولویت">
          <div className="rank">
            {priorities.map((row) => (
              <div key={row.priority}>
                <div className="rank-row">
                  <Badge tone={priorityTone(row.priority)}>{PRIORITY_LABEL[row.priority]}</Badge>
                  <div className={`rank-track ${row.sla >= 90 ? "good" : row.sla >= 80 ? "warn" : "bad"}`}><span style={{ width: `${row.sla}%` }} /></div>
                  <b>{formatPercent(row.sla)}</b>
                </div>
                <p className="muted">{faNum(row.met)} داخل مهلت · {faNum(row.breached)} خارج از مهلت · از {faNum(row.total)}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="split">
        <Panel title="رتبه واحدهای مسئول">
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>رتبه</th><th>واحد</th><th>باز</th><th>SLA</th><th>میانگین رفع</th></tr></thead>
              <tbody>
                {departments.map((row, index) => (
                  <tr key={row.name}>
                    <td data-label="رتبه">{faNum(index + 1)}</td>
                    <td data-label="واحد">{row.name}</td>
                    <td data-label="باز">{faNum(row.open)}</td>
                    <td data-label="SLA">{formatPercent(row.sla)}</td>
                    <td data-label="میانگین">{formatHours(row.avg)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="عملکرد پیمانکاران">
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>پیمانکار</th><th>پرونده</th><th>تأخیر باز</th><th>برگشت</th><th>SLA</th></tr></thead>
              <tbody>
                {contractors.map((row) => (
                  <tr key={row.name}>
                    <td data-label="پیمانکار">{row.name}</td>
                    <td data-label="پرونده">{faNum(row.total)}</td>
                    <td data-label="تأخیر">{faNum(row.overdue)}</td>
                    <td data-label="برگشت">{faNum(row.returns)}</td>
                    <td data-label="SLA">{formatPercent(row.sla)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <Panel title="نواقص بحرانی تعیین‌تکلیف‌نشده">
        <div className="incident">
          {critical.map((defect) => {
            const sla = slaView(defect.dueAt, now);
            return (
              <Link key={defect.id} href={`/defects/${defect.id}`}>
                <Badge tone="red">بحرانی</Badge>
                <span><b>{defect.title}</b><small className="muted" style={{ display: "block" }}>{locationLabel(defect.zoneId)} · {defect.department}</small></span>
                <Badge tone={sla.tone}>{sla.text}</Badge>
              </Link>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

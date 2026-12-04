"use client";

import { useMemo, useState } from "react";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { DOMAINS, TEMPLATE_OPTIONS, TEMPLATES } from "@/lib/catalog";
import { faNum } from "@/lib/format";
import { useTims } from "@/lib/store";

export function ChecklistsView() {
  const { disabledChecks, toggleCheck } = useTims();
  const [query, setQuery] = useState("");
  const [key, setKey] = useState(TEMPLATE_OPTIONS[0].key);
  const disabled = disabledChecks;
  const template = TEMPLATE_OPTIONS.find((item) => item.key === key) ?? TEMPLATE_OPTIONS[0];
  const items = TEMPLATES[key] ?? [];
  const visible = useMemo(() => {
    const q = query.trim();
    if (!q) return items;
    return items.filter((item) => `${item.group} ${item.title} ${item.owner} ${item.hint}`.includes(q));
  }, [items, query]);
  const activeWeight = items.filter((item) => !disabled.includes(`${key}:${item.id}`)).reduce((sum, item) => sum + item.weight, 0);

  return (
    <div>
      <PageHeader
        eyebrow="نسخه ۱٫۰ · آذر ۱۴۰۵"
        title="موتور چک‌لیست"
        lede="دوازده حوزه مشخصات فنی، با وزن، شاخص بحرانی و واحد متولی. خاموش کردن شاخص فقط روی بازدید بعدی همین الگو اثر می‌گذارد و سابقه نسخه‌های قبلی پرونده را عوض نمی‌کند."
      />
      <div className="domain-row">
        {DOMAINS.map((domain, index) => (
          <span key={domain.id} className="domain-chip">
            <b>{faNum(index + 1)}</b>
            {domain.name}
          </span>
        ))}
      </div>
      <div className="filters">
        <div className="seg" aria-label="الگوی بازدید">
          {TEMPLATE_OPTIONS.map((item) => (
            <button key={item.key} type="button" className={item.key === key ? "is-on" : ""} onClick={() => setKey(item.key)}>{item.label}</button>
          ))}
        </div>
        <input className="field grow" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجوی شاخص، گروه یا واحد" aria-label="جستجوی شاخص" />
      </div>
      <Panel
        title={template.label}
        extra={<span className="muted">تناوب {template.cadence} · وزن فعال {faNum(activeWeight)}</span>}
      >
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>گروه</th>
                <th>شاخص</th>
                <th>وزن</th>
                <th>متولی نقص</th>
                <th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const id = `${key}:${item.id}`;
                const off = disabled.includes(id);
                return (
                  <tr key={item.id}>
                    <td data-label="گروه">{item.group}</td>
                    <td data-label="شاخص">
                      <b>{item.title}</b>
                      <p className="muted">{item.hint}</p>
                      {item.critical ? <Badge tone="red">بحرانی</Badge> : null}
                    </td>
                    <td data-label="وزن">{faNum(item.weight)}</td>
                    <td data-label="متولی">{item.owner}</td>
                    <td data-label="وضعیت">
                      <button
                        className={`btn btn-ghost ${off ? "" : "is-quiet"}`}
                        type="button"
                        onClick={() => toggleCheck(id)}
                      >
                        {off ? "فعال کن" : "غیرفعال"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/states";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { ArrivalPlan } from "@/components/views/arrival-plan";
import { EQUIPMENT, equipmentInZone, equipmentOnFloor, floorsOf, locationLabel, TERMINALS, terminalById, zoneById, zonesOnFloor } from "@/lib/catalog";
import { faNum, PRIORITY_LABEL, priorityTone, slaView, STATUS_LABEL } from "@/lib/format";
import { isOpen, terminalHealth } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import { healthBand } from "@/lib/format";

export function MapView() {
  const params = useSearchParams();
  const { defects, inspections } = useTims();
  const now = useNow();
  const [terminalId, setTerminalId] = useState(params.get("terminal") || "salam");
  const [floorId, setFloorId] = useState(params.get("zone") ? zoneById(params.get("zone") as string).floorId : terminalId === "salam" ? "s2" : floorsOf(terminalId)[0].id);
  const [zoneId, setZoneId] = useState<string | null>(params.get("zone"));
  const [defectId, setDefectId] = useState<string | null>(params.get("defect"));
  const [equipId, setEquipId] = useState<string | null>(params.get("equip"));

  useEffect(() => {
    const zone = params.get("zone");
    if (!zone) return;
    const found = zoneById(zone);
    setTerminalId(found.terminalId);
    setFloorId(found.floorId);
    setZoneId(found.id);
    setDefectId(params.get("defect"));
  }, [params]);

  const floors = floorsOf(terminalId);
  const zones = zonesOnFloor(floorId);
  const openHere = defects.filter((defect) => isOpen(defect) && defect.floorId === floorId);
  const zone = zoneId ? zones.find((item) => item.id === zoneId) ?? null : null;
  const selectedDefect = defects.find((defect) => defect.id === defectId) ?? null;
  const equipment = equipId ? EQUIPMENT.find((item) => item.id === equipId) ?? null : null;
  const zoneDefects = zone ? defects.filter((defect) => isOpen(defect) && defect.zoneId === zone.id) : [];
  const health = terminalHealth(terminalId, defects, inspections, now);
  const band = healthBand(health.score);
  const hotZones = useMemo(() => new Set(openHere.filter((defect) => defect.priority === "critical").map((defect) => defect.zoneId)), [openHere]);

  function chooseTerminal(next: string) {
    setTerminalId(next);
    const nextFloor = next === "salam" ? "s2" : floorsOf(next)[0].id;
    setFloorId(nextFloor);
    setZoneId(null);
    setDefectId(null);
    setEquipId(null);
  }

  return (
    <div>
      <PageHeader
        eyebrow={`${terminalById(terminalId).name} · ${terminalById(terminalId).role}`}
        title="نقشه عملیاتی ترمینال"
        lede={floorId === "s2" ? "پلان مسافران ورودی و ترانزیت ترمینال سلام. رنگ‌ها همان راهنمای سالن است و نشانگرها نقص باز همین شیفت‌اند." : "نقص باز و تجهیز روی شماتیک همین طبقه. پلان دقیق سالن، طبقه ورودی و ترانزیت است."}
      />
      <div className="filters">
        <div className="seg" aria-label="ترمینال">
          {TERMINALS.map((terminal) => (
            <button key={terminal.id} type="button" className={terminal.id === terminalId ? "is-on" : ""} onClick={() => chooseTerminal(terminal.id)}>{terminal.name}</button>
          ))}
        </div>
        <div className="seg" aria-label="طبقه">
          {floors.map((floor) => (
            <button key={floor.id} type="button" className={floor.id === floorId ? "is-on" : ""} onClick={() => { setFloorId(floor.id); setZoneId(null); setDefectId(null); }}>{floor.name}</button>
          ))}
        </div>
      </div>
      <div className="map-layout">
        <div className="map-stage">
          {floorId === "s2" ? (
            <ArrivalPlan
              zones={zones}
              hotIds={hotZones}
              selectedId={zoneId}
              equipment={equipmentOnFloor(floorId)}
              defects={openHere}
              selectedDefect={defectId}
              onZone={(id) => { setZoneId(id); setDefectId(null); setEquipId(null); }}
              onEquip={(id, zone) => { setEquipId(id); setZoneId(zone); setDefectId(null); }}
              onDefect={(id, zone) => { setDefectId(id); setZoneId(zone); setEquipId(null); }}
            />
          ) : (
            <svg className="map-svg" viewBox="0 0 1040 640" role="img" aria-label="نقشه طبقه">
              <rect x="16" y="16" width="1008" height="608" rx="28" fill="#e7eef5" />
              {zones.map((item) => (
                <g key={item.id} onClick={() => { setZoneId(item.id); setDefectId(null); setEquipId(null); }}>
                  <rect className={`zone-shape ${item.criticalArea ? "is-critical" : ""} ${hotZones.has(item.id) ? "is-hot" : ""} ${zoneId === item.id ? "is-on" : ""}`} x={item.x} y={item.y} width={item.w} height={item.h} rx="14" />
                  <text x={item.x + item.w / 2} y={item.y + 26} textAnchor="middle" className="zone-label">{item.name}</text>
                </g>
              ))}
              {equipmentOnFloor(floorId).map((item) => (
                <rect key={item.id} className="equip" x={item.x - 7} y={item.y - 7} width="14" height="14" transform={`rotate(45 ${item.x} ${item.y})`} onClick={(event) => { event.stopPropagation(); setEquipId(item.id); setZoneId(item.zoneId); setDefectId(null); }}>
                  <title>{item.name}</title>
                </rect>
              ))}
              {openHere.map((defect) => (
                <circle key={defect.id} className={`pin pin-${defect.priority}`} cx={defect.mapX} cy={defect.mapY} r={defectId === defect.id ? 13 : 9} onClick={(event) => { event.stopPropagation(); setDefectId(defect.id); setZoneId(defect.zoneId); setEquipId(null); }}>
                  <title>{defect.title}</title>
                </circle>
              ))}
            </svg>
          )}
          {floorId === "s2" ? <PlanLegend /> : (
            <div className="legend" style={{ marginTop: 8 }}>
              <span><i className="swatch" style={{ background: "#c2353c" }} />بحرانی</span>
              <span><i className="swatch" style={{ background: "#d28a22" }} />زیاد</span>
              <span><i className="swatch" style={{ background: "#1a6fbf" }} />متوسط</span>
              <span><i className="swatch" style={{ background: "#157f93" }} />تجهیز</span>
              <span><i className="swatch" style={{ background: "#f3c1c4" }} />محدوده حساس</span>
            </div>
          )}
          <div className="stack" style={{ marginTop: 12 }}>
            {openHere.length === 0 ? <EmptyState title="روی این طبقه نقص باز نیست" text="نشانگری برای پیگیری فوری وجود ندارد. طبقه‌های دیگر را ببینید." /> : openHere.map((defect) => (
              <button key={defect.id} className="btn btn-ghost" type="button" style={{ justifyContent: "space-between" }} onClick={() => { setDefectId(defect.id); setZoneId(defect.zoneId); }}>
                <span>{defect.title}</span>
                <Badge tone={priorityTone(defect.priority)}>{PRIORITY_LABEL[defect.priority]}</Badge>
              </button>
            ))}
          </div>
        </div>
        <Panel title={zone ? zone.name : terminalById(terminalId).name}>
          {!zone && !selectedDefect ? (
            <div className="stack">
              <p>امتیاز سلامت {faNum(health.score)} · {band.label}</p>
              <p className="muted">{faNum(health.open)} نقص باز در کل ترمینال. یک محدوده یا نشانگر را انتخاب کنید.</p>
            </div>
          ) : null}
          {equipment ? (
            <div className="stack">
              <p><b>{equipment.name}</b></p>
              <p className="ltr">{equipment.code}</p>
              <p className="muted">{locationLabel(equipment.zoneId)}</p>
              <p className="muted">برچسب QR این تجهیز مقدار <span className="ltr">{`TIMS:${equipment.code}`}</span> را برمی‌گرداند و سوابق همین نقطه را باز می‌کند.</p>
            </div>
          ) : null}
          {selectedDefect ? (
            <div className="stack">
              <Badge tone={priorityTone(selectedDefect.priority)}>{PRIORITY_LABEL[selectedDefect.priority]}</Badge>
              <h3>{selectedDefect.title}</h3>
              <p>{selectedDefect.description}</p>
              <p className="muted">{STATUS_LABEL[selectedDefect.status]} · {slaView(selectedDefect.dueAt, now, selectedDefect.closedAt).text}</p>
              <p className="muted">{selectedDefect.department} · {selectedDefect.assignee}</p>
              <Link className="btn" href={`/defects/${selectedDefect.id}`}>باز کردن پرونده</Link>
            </div>
          ) : null}
          {zone && !selectedDefect ? (
            <div className="stack">
              <p className="muted">{zone.hint}</p>
              {zone.criticalArea ? <p className="banner banner-red">سالن اضطراری محدوده حساس است. انسداد یا خاموشی اینجا اولویت بحرانی دارد.</p> : null}
              <p>نواقص باز: {faNum(zoneDefects.length)}</p>
              {zoneDefects.length === 0 ? <EmptyState title="نقص بازی در این محدوده نیست" text="آخرین بازدیدهای همین محل را از فهرست بازرسی می‌توان دید." /> : zoneDefects.map((defect) => (
                <Link key={defect.id} href={`/defects/${defect.id}`}>{defect.title}</Link>
              ))}
              <p className="muted">تجهیزات: {equipmentInZone(zone.id).map((item) => item.name).join("، ") || "موردی ثبت نشده"}</p>
            </div>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}

const PLAN_KEY = [
  ["#f0b45a", "مسیر و سالن ترانزیت"],
  ["#f6e27a", "هتل مسافران عبوری"],
  ["#f3b6c8", "دفتر صدور ویزا"],
  ["#6fbf8d", "کنترل گذرنامه ورودی"],
  ["#f7c1d0", "میز راهنمای ترانسفر"],
  ["#e07070", "سالن اضطراری"],
  ["#7ec8c3", "راهرو متحرک"],
  ["#5c4d86", "VIP"],
  ["#2c3f86", "CIP"],
  ["#1f6f6a", "دفاتر شرکت‌های هواپیمایی"],
  ["#c4a15a", "دفاتر گمرک مسافری"],
  ["#d5dde6", "آسانسور، بانک، سرویس"],
] as const;

function PlanLegend() {
  return (
    <div className="plan-legend">
      <div className="plan-legend-head">راهنمای مسافران ورودی و ترانزیت</div>
      <div className="legend-grid">
        {PLAN_KEY.map(([color, label]) => (
          <span key={label}><i className="swatch" style={{ background: color }} />{label}</span>
        ))}
        <span><i className="swatch pin-dot" />نقص باز</span>
        <span><i className="swatch" style={{ background: "#157f93" }} />تجهیز</span>
      </div>
    </div>
  );
}

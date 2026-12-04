"use client";

import type { Defect, Equipment, Zone } from "@/lib/types";

const CAMERAS = [140, 300, 460, 980, 1120, 1280, 1420];
const LIGHT = new Set(["vip", "cip", "airline", "emergency"]);

export function ArrivalPlan({
  zones,
  hotIds,
  selectedId,
  equipment,
  defects,
  selectedDefect,
  onZone,
  onEquip,
  onDefect,
}: {
  zones: Zone[];
  hotIds: Set<string>;
  selectedId: string | null;
  equipment: Equipment[];
  defects: Defect[];
  selectedDefect: string | null;
  onZone: (id: string) => void;
  onEquip: (id: string, zoneId: string) => void;
  onDefect: (id: string, zoneId: string) => void;
}) {
  const ordered = [...zones].sort((a, b) => b.w * b.h - a.w * a.h);

  return (
    <svg className="map-svg plan-svg" viewBox="0 0 1520 820" role="img" aria-label="پلان مسافران ورودی و ترانزیت">
      <defs>
        <pattern id="hall-hatch" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#e4edf4" />
          <path d="M0 12 L12 0" stroke="#c3d2e0" strokeWidth="1.2" />
        </pattern>
        <marker id="flow-head" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#d97816" />
        </marker>
      </defs>
      <rect className="plan-plate" x="24" y="28" width="1472" height="760" rx="22" />
      <text className="plan-caption" x="760" y="22" textAnchor="middle">سمت هواپیما</text>
      <text className="plan-caption" x="760" y="808" textAnchor="middle">سمت شهر</text>
      <rect className="plan-fascia" x="48" y="48" width="1424" height="188" rx="12" />
      <path className="plan-dome" d="M520 150 C 640 28, 900 28, 1020 150" />
      {CAMERAS.map((x) => (
        <g key={x} className="plan-cam" transform={`translate(${x} 40)`}>
          <path d="M0 10 v8" />
          <circle cx="0" cy="6" r="5" />
          <path d="M4 4 l6 -4" />
        </g>
      ))}
      {ordered.map((zone) => (
        <g key={zone.id} onClick={() => onZone(zone.id)}>
          <rect
            className={`room ${hotIds.has(zone.id) ? "is-hot" : ""} ${selectedId === zone.id ? "is-on" : ""}`}
            data-tone={zone.tone ?? "service"}
            x={zone.x}
            y={zone.y}
            width={zone.w}
            height={zone.h}
            rx={zone.tone === "hall" ? 4 : 8}
          />
          {label(zone)}
        </g>
      ))}
      <path className="plan-flow" d="M760 560 V430 H700 V300 H760 V168" markerEnd="url(#flow-head)" />
      <text className="plan-flow-label" x="776" y="390">مسیر مسافر</text>
      {equipment.map((item) => (
        <rect
          key={item.id}
          className="equip"
          x={item.x - 7}
          y={item.y - 7}
          width="14"
          height="14"
          transform={`rotate(45 ${item.x} ${item.y})`}
          onClick={(event) => {
            event.stopPropagation();
            onEquip(item.id, item.zoneId);
          }}
        >
          <title>{item.name}</title>
        </rect>
      ))}
      {defects.map((defect) => (
        <circle
          key={defect.id}
          className={`pin pin-${defect.priority}`}
          cx={defect.mapX}
          cy={defect.mapY}
          r={selectedDefect === defect.id ? 12 : 8}
          onClick={(event) => {
            event.stopPropagation();
            onDefect(defect.id, defect.zoneId);
          }}
        >
          <title>{defect.title}</title>
        </circle>
      ))}
    </svg>
  );
}

function label(zone: Zone) {
  const cx = zone.x + zone.w / 2;
  const cy = zone.y + zone.h / 2;
  const ink = LIGHT.has(zone.tone ?? "") ? "is-light" : "";
  if (zone.w < 70) {
    return (
      <text className={`zone-label ${ink}`} x={cx} y={cy} textAnchor="middle" transform={`rotate(-90 ${cx} ${cy})`}>
        {zone.name}
      </text>
    );
  }
  const y = zone.tone === "hall" ? zone.y + 32 : zone.tone === "lounge" ? zone.y + zone.h - 16 : cy + 4;
  return (
    <text className={`zone-label ${ink}`} x={cx} y={y} textAnchor="middle">
      {zone.name}
    </text>
  );
}

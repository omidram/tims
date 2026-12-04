import { faNum } from "@/lib/format";

export function FlowChart({
  rows,
}: {
  rows: { label: string; opened: number; closed: number; key?: string }[];
}) {
  const w = 680;
  const h = 240;
  const pad = { l: 32, r: 10, t: 22, b: 32 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const max = Math.max(1, ...rows.flatMap((row) => [row.opened, row.closed]));
  const slot = innerW / Math.max(rows.length, 1);
  const barW = Math.min(12, slot * 0.28);
  const base = pad.t + innerH;
  const y = (value: number) => base - (value / max) * innerH;
  const ticks = [0, Math.ceil(max / 2), max];

  return (
    <svg className="chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="روند روزانه ثبت و بستن نقص">
      {ticks.map((tick) => (
        <g key={tick}>
          <line className="chart-grid" x1={pad.l} x2={w - pad.r} y1={y(tick)} y2={y(tick)} />
          <text className="chart-tick" x={pad.l - 8} y={y(tick) + 4} textAnchor="end">{faNum(tick)}</text>
        </g>
      ))}
      {rows.map((row, index) => {
        const cx = pad.l + slot * index + slot / 2;
        const last = index === rows.length - 1;
        const openH = Math.max(row.opened ? 3 : 0, (row.opened / max) * innerH);
        const closeH = Math.max(row.closed ? 3 : 0, (row.closed / max) * innerH);
        return (
          <g key={row.key ?? `${row.label}-${index}`}>
            {last ? <rect className="chart-today" x={cx - slot / 2 + 2} y={pad.t - 8} width={slot - 4} height={innerH + 8} rx="8" /> : null}
            <rect className="chart-bar-open" x={cx - barW - 1} y={base - openH} width={barW} height={openH} rx="3">
              <title>{`${row.label}: ثبت ${faNum(row.opened)}، بسته ${faNum(row.closed)}`}</title>
            </rect>
            <rect className="chart-bar-close" x={cx + 1} y={base - closeH} width={barW} height={closeH} rx="3" />
            {row.opened > 0 ? <text className="chart-tick" x={cx - barW / 2 - 1} y={base - openH - 4} textAnchor="middle">{faNum(row.opened)}</text> : null}
            {index % 2 === 0 || last ? <text className="chart-tick" x={cx} y={h - 8} textAnchor="middle">{row.label}</text> : null}
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({
  parts,
  center,
  caption,
}: {
  parts: { label: string; value: number; color: string }[];
  center: string;
  caption: string;
}) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cursor = 0;

  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 160 160" role="img" aria-label={caption}>
        <circle className="donut-track" cx="80" cy="80" r={radius} />
        {total > 0
          ? parts.map((part) => {
              const length = (part.value / total) * circumference;
              const node = (
                <circle
                  key={part.label}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={part.color}
                  strokeWidth="16"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-cursor}
                  transform="rotate(-90 80 80)"
                >
                  <title>{`${part.label}: ${faNum(part.value)}`}</title>
                </circle>
              );
              cursor += length;
              return node;
            })
          : null}
        <text className="donut-value" x="80" y="78" textAnchor="middle">{center}</text>
        <text className="donut-caption" x="80" y="98" textAnchor="middle">{caption}</text>
      </svg>
      <ul className="donut-legend">
        {parts.map((part) => (
          <li key={part.label}>
            <i style={{ background: part.color }} />
            <span>{part.label}</span>
            <b>{faNum(part.value)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HealthRing({ score, label, tone }: { score: number; label: string; tone: string }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const length = (Math.max(0, Math.min(100, score)) / 100) * circumference;
  return (
    <svg className="health-ring" viewBox="0 0 140 140" role="img" aria-label={`امتیاز سلامت ${faNum(score)}`}>
      <circle className="donut-track" cx="70" cy="70" r={radius} />
      <circle
        className={`ring-value tone-${tone}`}
        cx="70"
        cy="70"
        r={radius}
        fill="none"
        strokeWidth="12"
        strokeDasharray={`${length} ${circumference - length}`}
        strokeLinecap="round"
        transform="rotate(-90 70 70)"
      />
      <text className="ring-score" x="70" y="68" textAnchor="middle">{faNum(score)}</text>
      <text className="ring-label" x="70" y="88" textAnchor="middle">{label}</text>
    </svg>
  );
}

export function MonthColumns({ rows }: { rows: { name: string; opened: number; closed: number }[] }) {
  const max = Math.max(1, ...rows.flatMap((row) => [row.opened, row.closed]));
  return (
    <div className="month-cols">
      {rows.map((row) => (
        <div key={row.name} className="month-col" title={`${row.name}: ثبت ${faNum(row.opened)}، بسته ${faNum(row.closed)}`}>
          <div className="month-bars">
            <i style={{ height: `${Math.max(4, (row.opened / max) * 100)}%` }} />
            <i className="is-close" style={{ height: `${Math.max(4, (row.closed / max) * 100)}%` }} />
          </div>
          <span>{row.name}</span>
        </div>
      ))}
    </div>
  );
}

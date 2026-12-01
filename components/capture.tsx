import type { SceneId } from "@/lib/types";

export function Capture({
  scene,
  caption,
  time,
  author,
  imageUrl,
}: {
  scene?: SceneId;
  caption: string;
  time: string;
  author: string;
  imageUrl?: string;
}) {
  return (
    <figure className="capture">
      <div className={`capture-frame scene-${scene ?? "none"}`}>
        {imageUrl ? <img src={imageUrl} alt={caption} /> : <Scene scene={scene} />}
        <div className="capture-hud">
          <span>{time}</span>
          <span>{author}</span>
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Scene({ scene }: { scene?: SceneId }) {
  if (!scene) return <div className="scene-empty">تصویری پیوست نشده</div>;
  return (
    <svg viewBox="0 0 320 180" className="scene" role="img" aria-label={scene}>
      <rect width="320" height="180" className="sky" />
      {scene === "lighting-dim" || scene === "lighting-ok" || scene === "lights-out" || scene === "lights-on" ? <Hall bright={scene.endsWith("ok") || scene.endsWith("on")} /> : null}
      {scene === "belt-stop" || scene === "belt-run" ? <Belt moving={scene === "belt-run"} /> : null}
      {scene === "exit-block" || scene === "exit-clear" ? <Exit blocked={scene === "exit-block"} /> : null}
      {scene === "fire-panel" ? <Panel /> : null}
      {scene === "chair" || scene === "chair-ok" ? <Seat torn={scene === "chair"} /> : null}
      {scene === "escalator" ? <Escalator /> : null}
      {scene === "fids" ? <Fids /> : null}
      {scene === "restroom" ? <Wash /> : null}
      {scene === "leak" || scene === "leak-fixed" ? <Ceiling stained={scene === "leak"} /> : null}
      {scene === "sign" ? <Sign /> : null}
      {scene === "hvac" ? <Hvac /> : null}
      <rect width="320" height="180" className="vignette" />
    </svg>
  );
}

function Hall({ bright }: { bright: boolean }) {
  return (
    <g>
      <rect x="0" y="118" width="320" height="62" className="floor" />
      {[40, 110, 180, 250].map((x) => (
        <g key={x}>
          <rect x={x} y="28" width="28" height="8" rx="2" className={bright || x < 120 ? "lamp-on" : "lamp-off"} />
          <rect x={x + 10} y="36" width="8" height="70" className="beam" opacity={bright || x < 120 ? 0.28 : 0.05} />
        </g>
      ))}
      <rect x="36" y="96" width="70" height="22" rx="3" className="seat-row" />
      <rect x="120" y="96" width="70" height="22" rx="3" className="seat-row" />
    </g>
  );
}

function Belt({ moving }: { moving: boolean }) {
  return (
    <g>
      <rect x="0" y="120" width="320" height="60" className="floor" />
      <ellipse cx="160" cy="112" rx="92" ry="28" className="belt" />
      <ellipse cx="160" cy="112" rx="58" ry="14" className="belt-inner" />
      {moving ? <path d="M120 112h80" className="belt-move" /> : <rect x="214" y="70" width="46" height="16" rx="3" className="tag" />}
    </g>
  );
}

function Exit({ blocked }: { blocked: boolean }) {
  return (
    <g>
      <rect x="118" y="36" width="84" height="110" className="door" />
      <rect x="150" y="78" width="10" height="10" className="lamp-on" />
      {blocked ? (
        <g>
          <rect x="70" y="108" width="54" height="28" className="crate" />
          <rect x="132" y="116" width="70" height="22" className="crate" />
        </g>
      ) : (
        <path d="M70 140h180" className="clear-path" />
      )}
    </g>
  );
}

function Panel() {
  return (
    <g>
      <rect x="108" y="28" width="104" height="124" rx="6" className="facp" />
      <circle cx="160" cy="78" r="22" className="gauge" />
      <path d="M160 78 148 66" className="needle" />
      <rect x="128" y="112" width="64" height="8" className="tag" />
    </g>
  );
}

function Seat({ torn }: { torn: boolean }) {
  return (
    <g>
      <rect x="0" y="130" width="320" height="50" className="floor" />
      <rect x="96" y="70" width="128" height="58" rx="8" className="seat-row" />
      {torn ? <path d="M140 84c18 16 28 8 40 20" className="tear" /> : <rect x="112" y="82" width="96" height="8" className="lamp-on" />}
    </g>
  );
}

function Escalator() {
  return (
    <g>
      <path d="M48 140 180 48h92v92H48z" className="esc" />
      <path d="M70 128l110-72M88 128l110-72M106 128l90-60" className="steps" />
      <polygon points="200,96 214,124 186,124" className="cone" />
    </g>
  );
}

function Fids() {
  return (
    <g>
      {[70, 130, 190].map((x) => (
        <g key={x}>
          <rect x={x} y="46" width="48" height="70" rx="3" className="screen" />
          <path d={`M${x + 8} 64h32M${x + 8} 78h22M${x + 8} 92h28`} className="glitch" />
        </g>
      ))}
    </g>
  );
}

function Wash() {
  return (
    <g>
      <rect x="70" y="78" width="180" height="46" rx="6" className="basin" />
      <rect x="118" y="40" width="22" height="36" className="lamp-off" />
      <rect x="168" y="48" width="18" height="28" className="tag" />
    </g>
  );
}

function Ceiling({ stained }: { stained: boolean }) {
  return (
    <g>
      <rect width="320" height="70" className="ceiling" />
      {stained ? <ellipse cx="168" cy="36" rx="34" ry="16" className="stain" /> : <rect x="120" y="24" width="80" height="8" className="lamp-on" />}
      <rect y="120" width="320" height="60" className="floor" />
    </g>
  );
}

function Sign() {
  return (
    <g>
      <rect x="96" y="48" width="128" height="64" rx="6" className="signboard" />
      <path d="M128 80h40l16-14v28L168 80z" className="arrow" />
      <circle cx="210" cy="70" r="4" className="blink" />
    </g>
  );
}

function Hvac() {
  return (
    <g>
      <rect x="78" y="40" width="164" height="96" rx="8" className="facp" />
      <circle cx="160" cy="88" r="26" className="gauge" />
      <path d="M160 88 174 74" className="needle" />
      <rect x="108" y="146" width="104" height="8" className="floor" />
    </g>
  );
}

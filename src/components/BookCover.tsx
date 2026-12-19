import type { ReactNode } from "react";
import type { Book } from "@/lib/types";

/* ---------- small colour + random helpers ---------- */
type RGB = [number, number, number];
const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));

function rgb(hex: string): RGB {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const v = parseInt(full, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mix(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  const out = x.map((c, i) => clamp(c + ((y[i] ?? c) - c) * t));
  return "#" + out.map((c) => c.toString(16).padStart(2, "0")).join("");
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic pseudo-random number in [0, 1). Integer maths only. */
function rnd(seed: number, i: number): number {
  let h = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Round to 2 decimals so trig results are identical on server and client */
const r2 = (n: number): number => Math.round(n * 100) / 100;

function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && (cur + " " + w).length > max) {
      lines.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + " " + w : w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

function starPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return pts.join(" ");
}

/* ---------- artwork per genre (drawn in a 200 x 185 area) ---------- */
interface Palette { base: string; light: string; mid: string; dark: string }
type ArtKind = "sun" | "arch" | "orbit" | "grid" | "bars" | "stars" | "columns" | "waves" | "stripes";

const GENRE_ART: Record<string, ArtKind> = {
  Fiction: "sun",
  Biography: "arch",
  Science: "orbit",
  Technology: "grid",
  Finance: "bars",
  Children: "stars",
  History: "columns",
  "Self-Help": "waves"
};

function art(kind: ArtKind, p: Palette, seed: number): ReactNode {
  switch (kind) {
    case "sun":
      return (
        <g>
          {[96, 74, 52, 30].map((r, i) => (
            <circle key={r} cx={100} cy={165} r={r} fill={[p.mid, p.dark, p.light, p.dark][i]} />
          ))}
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI + (i * Math.PI) / 8;
            return <line key={i} x1={r2(100 + Math.cos(a) * 104)} y1={r2(165 + Math.sin(a) * 104)} x2={r2(100 + Math.cos(a) * 130)} y2={r2(165 + Math.sin(a) * 130)} stroke={p.light} strokeWidth={3} strokeLinecap="round" opacity={0.7} />;
          })}
        </g>
      );
    case "arch":
      return (
        <g>
          {[76, 58, 40, 22].map((w, i) => {
            const apex = 24 + (76 - w);
            return <path key={w} d={`M${100 - w},185 V${apex + w} A${w},${w} 0 0 1 ${100 + w},${apex + w} V185 Z`} fill={[p.mid, p.dark, p.light, p.dark][i]} />;
          })}
        </g>
      );
    case "orbit": {
      const rot = r2(15 + rnd(seed, 1) * 40);
      return (
        <g>
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={r2(rnd(seed, i + 10) * 200)} cy={r2(rnd(seed, i + 40) * 180)} r={r2(0.8 + rnd(seed, i + 70) * 1.6)} fill={p.light} opacity={0.8} />
          ))}
          <g transform={`rotate(${rot} 100 92)`}>
            {[52, 72, 92].map((rx, i) => {
              const t = r2(rnd(seed, i + 3) * Math.PI * 2);
              return (
                <g key={rx}>
                  <ellipse cx={100} cy={92} rx={rx} ry={rx * 0.34} fill="none" stroke={p.light} strokeWidth={1.6} opacity={0.75} />
                  <circle cx={r2(100 + Math.cos(t) * rx)} cy={r2(92 + Math.sin(t) * rx * 0.34)} r={7 - i * 1.5} fill={i % 2 ? p.mid : p.light} />
                </g>
              );
            })}
          </g>
          <circle cx={100} cy={92} r={28} fill={p.light} />
          <circle cx={92} cy={84} r={22} fill={p.mid} opacity={0.5} />
        </g>
      );
    }
    case "grid":
      return (
        <g>
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <line x1={i * 20} y1={0} x2={i * 20} y2={185} stroke={p.light} strokeWidth={0.8} opacity={0.3} />
              <line x1={0} y1={i * 20} x2={200} y2={i * 20} stroke={p.light} strokeWidth={0.8} opacity={0.3} />
            </g>
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={Math.floor(rnd(seed, i) * 9) * 20 + 2} y={Math.floor(rnd(seed, i + 30) * 8) * 20 + 2} width={16} height={16} fill={i % 3 ? p.mid : p.light} opacity={0.75} />
          ))}
          <text x={100} y={112} textAnchor="middle" fontSize={64} fontWeight={700} fill={p.light} fontFamily="ui-monospace, Consolas, monospace">{"{ }"}</text>
        </g>
      );
    case "bars": {
      const pts: string[] = [];
      return (
        <g>
          {Array.from({ length: 6 }, (_, i) => {
            const h = r2(45 + i * 20 + rnd(seed, i) * 14);
            const x = 22 + i * 28;
            pts.push(`${x + 11},${185 - h - 10}`);
            return <rect key={i} x={x} y={185 - h} width={22} height={h} fill={i % 2 ? p.mid : p.light} rx={2} />;
          })}
          <polyline points={pts.join(" ")} fill="none" stroke={p.dark} strokeWidth={3} strokeLinejoin="round" />
          {pts.map((pt, i) => {
            const [x, y] = pt.split(",");
            return <circle key={i} cx={x} cy={y} r={4.5} fill={p.dark} stroke={p.light} strokeWidth={2} />;
          })}
        </g>
      );
    }
    case "stars":
      return (
        <g>
          <circle cx={148} cy={52} r={30} fill={p.light} />
          <circle cx={138} cy={44} r={27} fill={p.base} />
          {Array.from({ length: 13 }, (_, i) => (
            <polygon key={i} points={starPoints(14 + rnd(seed, i) * 172, 14 + rnd(seed, i + 20) * 150, 6 + rnd(seed, i + 50) * 11)} fill={i % 2 ? p.mid : p.light} opacity={0.95} transform={`rotate(${r2(rnd(seed, i + 9) * 60 - 30)} 100 90)`} />
          ))}
        </g>
      );
    case "columns":
      return (
        <g>
          <polygon points="28,72 100,28 172,72" fill={p.light} />
          <rect x={28} y={72} width={144} height={10} fill={p.mid} />
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} x={38 + i * 29} y={86} width={15} height={78} fill={p.light} />
          ))}
          <rect x={22} y={164} width={156} height={12} fill={p.mid} />
          <rect x={16} y={176} width={168} height={9} fill={p.dark} />
        </g>
      );
    case "waves":
      return (
        <g>
          <circle cx={140} cy={62} r={30} fill={p.light} />
          {[105, 128, 150, 172].map((y, i) => (
            <path key={y} d={`M0,${y} Q25,${y - 20} 50,${y} T100,${y} T150,${y} T200,${y} V190 H0 Z`} fill={[p.mid, p.dark, p.light, p.dark][i]} opacity={i === 2 ? 0.85 : 1} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          <g transform="rotate(-22 100 90)">
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={-60 + i * 36} y={-60} width={18} height={330} fill={i % 2 ? p.mid : p.light} opacity={0.8} />
            ))}
          </g>
          <circle cx={100} cy={92} r={34} fill={p.dark} />
        </g>
      );
  }
}

/* ---------- component ---------- */
export default function BookCover({ book, size = "md" }: { book: Book; size?: "sm" | "md" | "lg" }) {
  const uid = `bk-${book.id.replace(/[^a-z0-9]/gi, "")}-${size}`;
  const seed = hash(book.id + book.title);
  const base = book.coverColor;
  const palette: Palette = {
    base,
    light: mix(base, "#fff4d6", 0.8),
    mid: mix(base, "#fff4d6", 0.38),
    dark: mix(base, "#000000", 0.32)
  };
  const kind: ArtKind = GENRE_ART[book.genre] ?? "stripes";

  const titleLines = wrap(book.title, 14);
  const fontSize = titleLines.length > 3 ? 15 : titleLines.length > 2 ? 17 : 20;
  const lineHeight = fontSize + 4;

  return (
    <svg className={`bk bk-${size}`} viewBox="0 0 200 300" role="img" aria-label={`Cover of ${book.title} by ${book.author}`}>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(base, "#ffffff", 0.12)} />
          <stop offset="1" stopColor={palette.dark} />
        </linearGradient>
        <linearGradient id={`${uid}-spine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <rect x="0" y="0" width="200" height="185" />
        </clipPath>
      </defs>

      <rect width="200" height="300" fill={`url(#${uid}-bg)`} />
      <g clipPath={`url(#${uid}-clip)`}>{art(kind, palette, seed)}</g>

      {/* title panel */}
      <rect y="185" width="200" height="115" fill={mix(base, "#000", 0.5)} opacity={0.88} />
      <rect y="185" width="200" height="3" fill={palette.light} opacity={0.8} />
      <text x="100" y={185 + 32} textAnchor="middle" fill="#fff6e0" fontFamily="'Playfair Display', Georgia, serif" fontWeight={700} fontSize={fontSize}>
        {titleLines.map((line, i) => (
          <tspan key={i} x="100" dy={i === 0 ? 0 : lineHeight}>{line}</tspan>
        ))}
      </text>
      <text x="100" y="288" textAnchor="middle" fill={palette.light} fontSize="9.5" letterSpacing="1.8" fontFamily="system-ui, sans-serif">
        {book.author.toUpperCase().slice(0, 28)}
      </text>

      {/* inner frame + spine */}
      <rect x="9" y="9" width="182" height="282" fill="none" stroke="#fff6e0" strokeOpacity="0.35" strokeWidth="1" />
      <rect width="14" height="300" fill={`url(#${uid}-spine)`} />
      <rect x="14" width="1.5" height="300" fill="#fff" opacity="0.18" />
    </svg>
  );
}

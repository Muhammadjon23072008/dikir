import type { ItemName, Visual } from "../core/types";
import { FigureSvg } from "./Figure";

const ITEM_ART: Record<ItemName, React.ReactNode> = {
  apple: <><path d="M20 13c-9-6-16 1-14 10 2 9 8 14 14 11 6 3 12-2 14-11 2-9-5-16-14-10Z" fill="#FF6B5E" /><path d="M20 13c0-5 1-7 3-9" stroke="#875639" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M23 8c4-4 8-3 9-2-2 4-6 5-9 2Z" fill="#2DB56C" /></>,
  star: <path d="m20 3 5 11 12 1.500-9 8 2.500 12L20 29.500 9.500 35.500l2.500-12-9-8L15 14Z" fill="#FFC93C" stroke="#D99B00" strokeWidth="1.500" strokeLinejoin="round" />,
  ball: <><circle cx="20" cy="20" r="16" fill="#3E8BFF" /><path d="M4.500 16c10 5 21 5 31 0M4.500 24c10-5 21-5 31 0" stroke="#fff" strokeWidth="3" fill="none" /></>,
  leaf: <><path d="M6 34C4 14 16 4 35 5c2 19-8 31-29 29Z" fill="#2DB56C" /><path d="M6 34 26 14" stroke="#1D8A4F" strokeWidth="2.500" strokeLinecap="round" /></>,
};

function Items({ item, groups, crossed = 0 }: Extract<Visual, { kind: "items" }>) {
  const total = groups.reduce((a, b) => a + b, 0);
  let index = 0;
  return (
    <div className="v-items">
      {groups.map((count, g) => (
        <div className="v-items__group" key={g}>
          {Array.from({ length: count }, (_, i) => {
            const isCrossed = index++ >= total - crossed;
            return (
              <svg key={i} width="40" height="40" viewBox="0 0 40 40" opacity={isCrossed ? 0.55 : 1}>
                {ITEM_ART[item]}
                {isCrossed && <path d="M4 36 36 4" stroke="#1F2A5A" strokeWidth="4" strokeLinecap="round" />}
              </svg>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function ArrayGrid({ rows, cols }: { rows: number; cols: number }) {
  const step = 26;
  return (
    <svg className="v-fit" viewBox={`0 0 ${cols * step} ${rows * step}`} style={{ maxWidth: cols * 34 }}>
      {Array.from({ length: rows * cols }, (_, i) => (
        <circle key={i} cx={(i % cols) * step + 13} cy={Math.floor(i / cols) * step + 13} r="10"
          fill={Math.floor(i / cols) % 2 ? "#19B5C4" : "#FF7A59"} />
      ))}
    </svg>
  );
}

function Ruler({ length, start }: { length: number; start: number }) {
  const last = 12;
  const x = (cm: number) => 14 + cm * 26;
  return (
    <svg className="v-fit" viewBox={`0 0 ${x(last) + 14} 96`}>
      <path d={`M${x(start)} 24H${x(start + length)}`} stroke="#FF7A59" strokeWidth="14" strokeLinecap="butt" />
      <path d={`M${x(start + length)} 17l12 7-12 7Z`} fill="#1F2A5A" transform={`translate(${-12} 0)`} />
      <path d={`M${x(start)} 14V44M${x(start + length)} 14V44`} stroke="#1F2A5A" strokeWidth="1.500" strokeDasharray="3 3" />
      <rect x="1" y="44" width={x(last) + 12} height="50" rx="8" fill="#FFE08A" stroke="#D99B00" strokeWidth="2" />
      {Array.from({ length: last + 1 }, (_, cm) => (
        <g key={cm}>
          <path d={`M${x(cm)} 45v14`} stroke="#1F2A5A" strokeWidth="2" />
          {cm < last && <path d={`M${x(cm) + 13} 45v8`} stroke="#1F2A5A" strokeWidth="1.200" />}
          <text x={x(cm)} y="80" textAnchor="middle" className="v-text" fontSize="16">{cm}</text>
        </g>
      ))}
    </svg>
  );
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const hand = (turn: number, length: number, width: number, color: string) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    return <path d={`M80 80L${80 + length * Math.cos(a)} ${80 + length * Math.sin(a)}`} stroke={color} strokeWidth={width} strokeLinecap="round" />;
  };
  return (
    <svg className="v-fit" viewBox="0 0 160 160" style={{ maxWidth: 190 }}>
      <circle cx="80" cy="80" r="74" fill="#fff" stroke="#19B5C4" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2;
        return <text key={i} x={80 + 57 * Math.cos(a)} y={80 + 57 * Math.sin(a) + 6} textAnchor="middle" className="v-text" fontSize="17">{i + 1}</text>;
      })}
      {hand(((hour % 12) + minute / 60) / 12, 30, 8, "#1F2A5A")}
      {hand(minute / 60, 46, 5, "#FF7A59")}
      <circle cx="80" cy="80" r="6" fill="#1F2A5A" />
    </svg>
  );
}

function Fraction({ parts, filled }: { parts: number; filled: number }) {
  const point = (i: number) => {
    const a = (i / parts) * Math.PI * 2 - Math.PI / 2;
    return `${70 + 64 * Math.cos(a)} ${70 + 64 * Math.sin(a)}`;
  };
  return (
    <svg className="v-fit" viewBox="0 0 140 140" style={{ maxWidth: 170 }}>
      {Array.from({ length: parts }, (_, i) => (
        <path key={i} d={`M70 70L${point(i)}A64 64 0 0 1 ${point(i + 1)}Z`} fill={i < filled ? "#FF7A59" : "#fff"} stroke="#1F2A5A" strokeWidth="2.500" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

function RectFigure({ width, height, unit, grid }: Extract<Visual, { kind: "rect" }>) {
  const k = Math.min(200 / width, 110 / height);
  const [w, h] = [width * k, height * k];
  const lines = grid
    ? [...Array.from({ length: width - 1 }, (_, i) => `M${(i + 1) * k} 0V${h}`), ...Array.from({ length: height - 1 }, (_, i) => `M0 ${(i + 1) * k}H${w}`)].join("")
    : "";
  return (
    <svg className="v-fit" viewBox={`-6 -28 ${w + 76} ${h + 36}`} style={{ maxWidth: w + 90 }}>
      <rect width={w} height={h} fill="#BDEBEF" stroke="#0E8E9B" strokeWidth="4" />
      <path d={lines} stroke="#0E8E9B" strokeWidth="1.200" />
      <text x={w / 2} y="-10" textAnchor="middle" className="v-text" fontSize="18">{width} {unit}</text>
      <text x={w + 10} y={h / 2 + 6} className="v-text" fontSize="18">{height} {unit}</text>
    </svg>
  );
}

/** Draws the picture that belongs to a task. Long expressions get a smaller font to stay on one line. */
export function TaskVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "expression":
      return <p className="v-expression" style={{ fontSize: Math.min(52, Math.floor(560 / visual.text.length)) }}>{visual.text}</p>;
    case "items": return <Items {...visual} />;
    case "array": return <ArrayGrid {...visual} />;
    case "figure": return <FigureSvg figure={visual.figure} size={150} />;
    case "sequence":
      return (
        <div className="v-sequence">
          {visual.figures.map((figure, i) => <FigureSvg key={i} figure={figure} size={46} />)}
          <span className="v-slot">?</span>
        </div>
      );
    case "numbers":
      return (
        <div className="v-sequence">
          {visual.values.map((value, i) => value === null
            ? <span key={i} className="v-slot">?</span>
            : <span key={i} className="v-number">{value}</span>)}
        </div>
      );
    case "ruler": return <Ruler {...visual} />;
    case "clock": return <Clock {...visual} />;
    case "fraction": return <Fraction {...visual} />;
    case "rect": return <RectFigure {...visual} />;
  }
}

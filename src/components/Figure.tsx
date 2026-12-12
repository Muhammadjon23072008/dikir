import type { Figure, FigureColor, ShapeName } from "../core/types";

const COLORS: Record<FigureColor, [fill: string, edge: string]> = {
  coral: ["#FF7A59", "#D9532F"],
  teal: ["#19B5C4", "#0E8E9B"],
  yellow: ["#FFC93C", "#D99B00"],
  violet: ["#7C6BF2", "#5A49CF"],
  green: ["#2DB56C", "#1D8A4F"],
};

function polygon(sides: number, radius = 42, inner?: number): string {
  const count = inner ? sides * 2 : sides;
  return Array.from({ length: count }, (_, i) => {
    const r = inner && i % 2 ? inner : radius;
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return `${(50 + r * Math.cos(angle)).toFixed(1)},${(50 + r * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

const SHAPES: Record<ShapeName, React.ReactNode> = {
  circle: <circle cx="50" cy="50" r="40" />,
  triangle: <polygon points="50,12 90,84 10,84" />,
  square: <rect x="14" y="14" width="72" height="72" />,
  rectangle: <rect x="5" y="26" width="90" height="48" />,
  pentagon: <polygon points={polygon(5)} />,
  hexagon: <polygon points={polygon(6)} />,
  star: <polygon points={polygon(5, 45, 20)} />,
};

export function FigureSvg({ figure, size = 64 }: { figure: Figure; size?: number }) {
  const [fill, edge] = COLORS[figure.color];
  const scale = figure.size ?? 1;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g fill={fill} stroke={edge} strokeWidth={4 / scale} strokeLinejoin="round" transform={`translate(50 50) scale(${scale}) translate(-50 -50)`}>
        {SHAPES[figure.shape]}
      </g>
    </svg>
  );
}

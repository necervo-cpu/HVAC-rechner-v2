import { useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  formatAxis, linearScale, logScale, niceLogTicks, niceTicks, pathFromPoints,
} from './chartMath';

export interface ChartPoint { x: number; y: number; }
export interface LineSeries { points: readonly ChartPoint[]; dashed?: boolean; label?: string; }
export interface ChartMarker { x: number; y: number; label?: string; variant?: 'accent' | 'neutral'; }
export interface ChartVerticalLine { x: number; label?: string; }

export interface LineChartProps {
  series: readonly LineSeries[];
  markers?: readonly ChartMarker[];
  vLines?: readonly ChartVerticalLine[];
  xUnit?: string;
  yUnit?: string;
  reverseX?: boolean;
  yLog?: boolean;
  yFromZero?: boolean;
  fill?: boolean;
  xDomain?: readonly [number, number];
  yDomain?: readonly [number, number];
  ariaLabel: string;
  className?: string;
}

const W = 320;
const H = 200;
const PAD = { l: 0, r: 0, t: 18, b: 24 };
const INSET_X = 10;
const LABEL_H = 16;
const labelWidth = (text: string) => text.length * 5.6 + 10;

export function LineChart({
  series, markers = [], vLines = [], xUnit, yUnit, reverseX = false, yLog = false,
  yFromZero = false, fill = true, xDomain, yDomain, ariaLabel, className = '',
}: LineChartProps) {
  const gradientId = useId();
  const clipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverPoint, setHoverPoint] = useState<{ point: ChartPoint; cx: number; cy: number } | null>(null);

  const geometry = useMemo(() => {
    const all = series.flatMap((s) => s.points).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && (!yLog || p.y > 0));
    if (all.length === 0) return null;
    const markerPts = markers.filter((m) => Number.isFinite(m.x) && Number.isFinite(m.y) && (!yLog || m.y > 0));
    const xs = [...all.map((p) => p.x), ...markerPts.map((m) => m.x)];
    const ys = [...all.map((p) => p.y), ...markerPts.map((m) => m.y)];
    const xLo = xDomain ? Math.min(...xDomain) : Math.min(...xs);
    const xHi = xDomain ? Math.max(...xDomain) : Math.max(...xs);
    const xTicks = niceTicks(xLo, xHi, 4);
    const xAxis = xHi > xLo
      ? { min: xLo, max: xHi, ticks: xTicks.ticks.filter((t) => t >= xLo - (xHi - xLo) * 1e-9 && t <= xHi + (xHi - xLo) * 1e-9) }
      : xTicks;
    let yAxis = yLog
      ? niceLogTicks(Math.min(...ys), Math.max(...ys))
      : niceTicks(yFromZero ? Math.min(0, ...ys) : Math.min(...ys), Math.max(...ys), 4);
    if (yDomain && !yLog && yDomain[0] !== yDomain[1]) {
      const lo = Math.min(...yDomain);
      const hi = Math.max(...yDomain);
      yAxis = { min: lo, max: hi, ticks: niceTicks(lo, hi, 4).ticks.filter((t) => t >= lo - (hi - lo) * 1e-9 && t <= hi + (hi - lo) * 1e-9) };
    }
    const sx = reverseX ? linearScale(xAxis.min, xAxis.max, W - PAD.r, PAD.l) : linearScale(xAxis.min, xAxis.max, PAD.l, W - PAD.r);
    const sy = yLog ? logScale(yAxis.min, yAxis.max, H - PAD.b, PAD.t) : linearScale(yAxis.min, yAxis.max, H - PAD.b, PAD.t);
    return { xAxis, yAxis, sx, sy, markerPts };
  }, [series, markers, reverseX, yLog, yFromZero, xDomain, yDomain]);

  if (!geometry) return null;
  const { xAxis, yAxis, sx, sy, markerPts } = geometry;

  const validMainData = series[0].points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && (!yLog || p.y > 0));
  const toXY = (p: ChartPoint) => ({ x: sx(p.x), y: sy(p.y) });
  const mainPts = validMainData.map(toXY);
  const mainPath = pathFromPoints(mainPts);
  const areaPath = mainPts.length > 1
    ? `${mainPath} L${mainPts[mainPts.length - 1].x.toFixed(2)} ${H} L${mainPts[0].x.toFixed(2)} ${H} Z`
    : '';
  const sortedScreen = mainPts.slice().sort((a, b) => a.x - b.x);

  const handlePointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg || validMainData.length === 0) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    let best = validMainData[0];
    let bestDist = Math.abs(sx(best.x) - svgX);
    for (let i = 1; i < validMainData.length; i++) {
      const dist = Math.abs(sx(validMainData[i].x) - svgX);
      if (dist < bestDist) { bestDist = dist; best = validMainData[i]; }
    }
    setHoverPoint({ point: best, cx: sx(best.x), cy: sy(best.y) });
  };

  return (
    <figure className={`ios-chart-card ${className}`}>
      <div className="ios-chart-stage">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={ariaLabel}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHoverPoint(null)}
          onPointerCancel={() => setHoverPoint(null)}
          className="block h-auto w-full touch-pan-y text-[var(--text-primary)]"
        >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-area-top)" />
            <stop offset="100%" stopColor="var(--chart-area-bottom)" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x={-2} y={0} width={W + 4} height={H} />
          </clipPath>
        </defs>

        {yAxis.ticks.map((t) => {
          const yPos = sy(t);
          const placeBelow = yPos < PAD.t + 10;
          const skipLabel = yPos > H - 22;
          return (
            <g key={`y${t}`}>
              <line x1={0} x2={W} y1={yPos} y2={yPos} stroke="var(--border-subtle)" strokeDasharray="3 4" />
              {!skipLabel && (
                <text
                  x={INSET_X}
                  y={placeBelow ? yPos + 11 : yPos - 4}
                  textAnchor="start"
                  className="fill-[var(--text-secondary)] text-[10px] tabular-nums"
                >
                  {formatAxis(t)}
                </text>
              )}
            </g>
          );
        })}

        {xAxis.ticks.map((t) => {
          const xPos = sx(t);
          const nearLeft = xPos < 18;
          const nearRight = xPos > W - 18;
          return (
            <text
              key={`x${t}`}
              x={nearLeft ? Math.max(INSET_X, xPos) : nearRight ? Math.min(W - INSET_X, xPos) : xPos}
              y={H - 8}
              textAnchor={nearLeft ? 'start' : nearRight ? 'end' : 'middle'}
              className="fill-[var(--text-secondary)] text-[10px] tabular-nums"
            >
              {formatAxis(t)}
            </text>
          );
        })}

        {yUnit && (
          <text x={W - INSET_X} y={12} textAnchor="end" className="fill-[var(--text-secondary)] text-[10px] font-medium">
            {yUnit}
          </text>
        )}
        {xUnit && (
          <text x={W - INSET_X} y={H - 22} textAnchor="end" className="fill-[var(--text-secondary)] text-[10px] font-medium">
            {xUnit}
          </text>
        )}

        {vLines.map((vl, i) => {
          const vx = sx(vl.x);
          if (!Number.isFinite(vx) || vx < PAD.l - 0.5 || vx > W - PAD.r + 0.5) return null;
          const nearRight = vx > W - 64;
          return (
            <g key={`vl${i}`} data-vline>
              <line
                x1={vx}
                x2={vx}
                y1={PAD.t}
                y2={H - 18}
                stroke="var(--text-tertiary)"
                strokeOpacity={0.6}
                strokeDasharray="4 4"
              />
              {vl.label && (
                <text
                  x={nearRight ? vx - 4 : vx + 4}
                  y={PAD.t + 10}
                  textAnchor={nearRight ? 'end' : 'start'}
                  className="fill-[var(--text-secondary)] text-[9.5px] font-medium tabular-nums"
                >
                  {vl.label}
                </text>
              )}
            </g>
          );
        })}

        <g clipPath={`url(#${clipId})`}>
          {series.slice(1).map((s, i) => (
            <path
              key={i}
              d={pathFromPoints(s.points.filter((p) => !yLog || p.y > 0).map(toXY))}
              fill="none" stroke="var(--text-tertiary)" strokeWidth={2}
              strokeDasharray={s.dashed === false ? undefined : '5 4'}
              strokeLinecap="round" strokeLinejoin="round"
            />
          ))}
          {fill && areaPath && <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />}
          {mainPath && (
            <path
              d={mainPath} fill="none" stroke="var(--accent)" strokeWidth={2.5}
              strokeLinecap="round" strokeLinejoin="round"
            />
          )}
        </g>

        {markerPts.map((m, i) => {
          const cx = sx(m.x);
          const cy = sy(m.y);
          if (!Number.isFinite(cx) || !Number.isFinite(cy) || cx < PAD.l - 0.5 || cx > W - PAD.r + 0.5 || cy < PAD.t - 0.5 || cy > H - PAD.b + 0.5)
            return null;
          const color = m.variant === 'neutral' ? 'var(--text-secondary)' : 'var(--accent)';
          const label = m.label ?? '';
          const lw = labelWidth(label);
          let slope = 0;
          for (let k = 0; k < sortedScreen.length - 1; k++) {
            if (cx >= sortedScreen[k].x && cx <= sortedScreen[k + 1].x && sortedScreen[k + 1].x > sortedScreen[k].x) {
              slope = (sortedScreen[k + 1].y - sortedScreen[k].y) / (sortedScreen[k + 1].x - sortedScreen[k].x);
              break;
            }
          }
          let x0 = slope < -0.15 ? cx - 10 - lw : slope > 0.15 ? cx + 10 : cx - lw / 2;
          x0 = Math.min(Math.max(x0, 8), W - lw - 8);
          let y0 = cy - 10 - LABEL_H;
          if (y0 < PAD.t - 2) y0 = cy + 10;
          if (yUnit && x0 + lw > W - 64 && y0 < 18) y0 = Math.max(18, cy + 10);
          return (
            <g key={i} data-marker={m.variant ?? 'accent'}>
              <line x1={cx} x2={cx} y1={0} y2={H} stroke={color} strokeOpacity={0.32} strokeDasharray="3 3" />
              <circle cx={cx} cy={cy} r={9} fill={color} fillOpacity={0.18} />
              <circle cx={cx} cy={cy} r={4.5} fill={color} stroke="var(--bg-surface)" strokeWidth={1.5} />
              {label && (
                <>
                  <rect x={x0} y={y0} width={lw} height={LABEL_H} rx={4} fill="var(--bg-surface)" fillOpacity={0.85} />
                  <text x={x0 + lw / 2} y={y0 + 11.5} textAnchor="middle" className="fill-[var(--text-primary)] text-[10px] font-medium tabular-nums">
                    {label}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {hoverPoint && (
          <g pointerEvents="none">
            <line x1={hoverPoint.cx} x2={hoverPoint.cx} y1={0} y2={H} stroke="var(--text-secondary)" strokeOpacity={0.4} strokeDasharray="2 3" />
            <circle cx={hoverPoint.cx} cy={hoverPoint.cy} r={4} fill="var(--accent)" stroke="var(--bg-surface)" strokeWidth={1.5} />
          </g>
        )}
      </svg>

        {hoverPoint && (
          <div
            className="ios-chart-tooltip text-[12px] leading-tight text-[var(--text-primary)]"
            style={{
              left: `${Math.min(82, Math.max(18, (hoverPoint.cx / W) * 100))}%`,
              top: `${Math.max(10, (hoverPoint.cy / H) * 100 - 4)}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div className="font-semibold tabular-nums">{formatAxis(hoverPoint.point.y)}{yUnit ? ` ${yUnit}` : ''}</div>
            <div className="text-[11px] tabular-nums text-[var(--text-secondary)]">{formatAxis(hoverPoint.point.x)}{xUnit ? ` ${xUnit}` : ''}</div>
          </div>
        )}
      </div>
    </figure>
  );
}

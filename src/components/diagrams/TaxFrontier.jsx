import { useId } from 'react';
import { Arrowhead, Box, Label } from './parts';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

// One stock held as four tax lots feeds the optimizer, which picks a point on the
// tracking-error-versus-tax frontier. The dot slides along the curve as λ turns up.
const LOTS = [
  { label: 'lot 1 · 2019', gain: '+$9.4k' },
  { label: 'lot 2 · 2021', gain: '+$2.1k' },
  { label: 'lot 3 · 2023', gain: '−$1.8k', loss: true },
  { label: 'lot 4 · 2025', gain: '−$3.2k', loss: true },
];
const LOT = { x: 16, y: 46, w: 178, h: 34, gap: 10 };
const OPT = { x: 218, y: 108, w: 104, h: 52 };
const AX = { x: 344, y: 30, w: 160, h: 190 };
const CURVE = `M${AX.x + 14} ${AX.y + 14} C${AX.x + 40} ${AX.y + 110}, ${AX.x + 80} ${AX.y + 160}, ${AX.x + AX.w - 6} ${AX.y + AX.h - 12}`;

export default function TaxFrontier() {
  const arrow = useId();
  const reduced = usePrefersReducedMotion();
  const optMid = OPT.y + OPT.h / 2;

  return (
    <svg
      viewBox="0 0 520 300"
      className="mx-auto h-auto w-full max-w-[560px]"
      role="img"
      aria-label="One stock is held as four tax lots, two at a gain and two at a loss. The optimizer weighs tracking error against tax, lot by lot, and picks a point on a curve where more tax saved means drifting further from the index."
    >
      <defs>
        <Arrowhead id={arrow} />
      </defs>

      <Label x={LOT.x} y={30}>one stock, four lots</Label>
      {LOTS.map((l, i) => {
        const y = LOT.y + i * (LOT.h + LOT.gap);
        return (
          <g key={l.label}>
            <Box x={LOT.x} y={y} w={LOT.w} h={LOT.h} accent={l.loss} />
            <Label x={LOT.x + 10} y={y + LOT.h / 2 + 5} tone="ink" size={13}>{l.label}</Label>
            <Label x={LOT.x + LOT.w - 10} y={y + LOT.h / 2 + 5} anchor="end" tone={l.loss ? 'accent' : 'muted'} size={13}>{l.gain}</Label>
            <path
              d={`M${LOT.x + LOT.w} ${y + LOT.h / 2} C${LOT.x + LOT.w + 16} ${y + LOT.h / 2}, ${OPT.x - 16} ${optMid}, ${OPT.x - 2} ${optMid}`}
              className="stroke-muted/60"
              strokeWidth="1.25"
              fill="none"
              markerEnd={i === LOTS.length - 1 ? `url(#${arrow})` : undefined}
            />
          </g>
        );
      })}

      <Box x={OPT.x} y={OPT.y} w={OPT.w} h={OPT.h} label="optimizer" sub="TE² + λ·tax" accent />
      <path d={`M${OPT.x + OPT.w} ${optMid} H${AX.x - 6}`} className="stroke-muted" strokeWidth="1.5" markerEnd={`url(#${arrow})`} />

      {/* frontier axes */}
      <line x1={AX.x} x2={AX.x} y1={AX.y} y2={AX.y + AX.h} className="stroke-muted/70" strokeWidth="1.25" />
      <line x1={AX.x} x2={AX.x + AX.w} y1={AX.y + AX.h} y2={AX.y + AX.h} className="stroke-muted/70" strokeWidth="1.25" />
      <path d={CURVE} className="stroke-accent" strokeWidth="2" fill="none" />
      {reduced ? (
        <circle cx={AX.x + 52} cy={AX.y + 118} r="5" className="fill-accent" />
      ) : (
        <circle r="5" className="fill-accent">
          <animateMotion dur="6s" repeatCount="indefinite" path={CURVE} keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" />
        </circle>
      )}
      <Label x={AX.x + 22} y={AX.y + 14} size={12.5}>λ = 0</Label>
      <Label x={AX.x + AX.w - 4} y={AX.y + AX.h - 40} anchor="end" size={12.5}>λ high</Label>
      <Label x={AX.x - 8} y={AX.y + 10} anchor="end" size={12.5}>tax</Label>
      <Label x={AX.x + AX.w} y={AX.y + AX.h + 20} anchor="end" size={12.5}>tracking error</Label>

      <line x1="16" x2="504" y1="262" y2="262" className="stroke-muted/60" strokeWidth="1.5" strokeDasharray="4 5" />
      <Label x={16} y={290}>a second person approves · every step in the audit log</Label>
    </svg>
  );
}

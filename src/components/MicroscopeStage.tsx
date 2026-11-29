import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Eye, ZoomIn, ZoomOut } from 'lucide-react';
import {
  IndentationData,
  MaterialSpec,
  MicrometerPositions,
  ZoomLevel,
  roundTo,
} from '../types/vickers';

interface MicroscopeStageProps {
  indentation: IndentationData;
  material: MaterialSpec;
  isUnknownMaterial: boolean;
  zoom: ZoomLevel;
  onZoomChange: (zoom: ZoomLevel) => void;
  micrometers: MicrometerPositions;
  onMicrometersChange: (next: MicrometerPositions) => void;
  onAutoAlign: () => void;
  onBackToDurometer?: () => void;
}

type DragTarget = 'left' | 'right' | 'top' | 'bottom' | null;

const VIEW_SIZE = 520;
const CENTER = VIEW_SIZE / 2;

// Deterministic PRNG for procedural metallographic texture & scratches
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function MicroscopeStage({
  indentation,
  material,
  isUnknownMaterial,
  zoom,
  onZoomChange,
  micrometers,
  onMicrometersChange,
  onAutoAlign,
  onBackToDurometer,
}: MicroscopeStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState<DragTarget>(null);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);

  // Calibrated optical field of view:
  // 10x -> 3.20 mm total width (fits largest Aluminum 125 kp indentation ~2.57 mm comfortably)
  // 40x -> 0.80 mm total width (exact 4x magnification for precise micro-indentations)
  const fieldWidthMm = zoom === 40 ? 0.8 : 3.2;
  const pxPerMm = VIEW_SIZE / fieldWidthMm;
  const halfFieldMm = fieldWidthMm / 2;

  const mmToPxX = (mm: number) => CENTER + mm * pxPerMm;
  const mmToPxY = (mm: number) => CENTER + mm * pxPerMm;

  const pxToMmX = (px: number) => (px - CENTER) / pxPerMm;
  const pxToMmY = (px: number) => (px - CENTER) / pxPerMm;

  const measuredD1 = Math.max(0, roundTo(micrometers.rightX - micrometers.leftX, 3));
  const measuredD2 = Math.max(0, roundTo(micrometers.bottomY - micrometers.topY, 3));

  // Render procedural metallic surface + optional unpolished scratches/noise onto background Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const rand = mulberry32(indentation.noiseSeed + (zoom === 40 ? 97 : 13));

    const baseColor = isUnknownMaterial ? '#B6BFC9' : material.surfaceBase;
    const hiColor = isUnknownMaterial ? '#E2E8F0' : material.surfaceHighlight;
    const darkColor = isUnknownMaterial ? '#74808E' : material.surfaceDark;

    // 1. Metallic optical illumination radial base (brighter center, realistic optical vignetting)
    const radial = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.58);
    radial.addColorStop(0, hiColor);
    radial.addColorStop(0.55, baseColor);
    radial.addColorStop(1, darkColor);
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle metallographic grain micro-texture
    const grainCount = indentation.wasPolished ? 1200 : 5200;
    for (let i = 0; i < grainCount; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const size = indentation.wasPolished ? 1 : 1 + rand() * 2.2;
      const bright = rand() > 0.5;
      ctx.fillStyle = bright
        ? `rgba(255,255,255,${indentation.wasPolished ? 0.08 : 0.18})`
        : `rgba(15,23,42,${indentation.wasPolished ? 0.06 : 0.24})`;
      ctx.fillRect(x, y, size, size);
    }

    // 3. Very subtle mirror buff marks if polished
    if (indentation.wasPolished) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < 18; i++) {
        const y = rand() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + (rand() - 0.5) * 24);
        ctx.stroke();
      }
    } else {
      // 4. Unpolished surface penalty: heavy grinding scratches, pits & surface noise
      for (let i = 0; i < 110; i++) {
        const angle = -0.35 + (rand() - 0.5) * 0.55;
        const cx = rand() * w;
        const cy = rand() * h;
        const len = 80 + rand() * 360;
        const dx = Math.cos(angle) * len;
        const dy = Math.sin(angle) * len;
        const isDark = rand() > 0.3;
        ctx.strokeStyle = isDark
          ? `rgba(15, 23, 42, ${0.22 + rand() * 0.35})`
          : `rgba(255, 255, 255, ${0.18 + rand() * 0.25})`;
        ctx.lineWidth = 0.8 + rand() * 2.1;
        ctx.beginPath();
        ctx.moveTo(cx - dx / 2, cy - dy / 2);
        ctx.lineTo(cx + dx / 2, cy + dy / 2);
        ctx.stroke();
      }

      // Cross-direction rough abrasion marks
      for (let i = 0; i < 45; i++) {
        const angle = 0.9 + (rand() - 0.5) * 0.5;
        const cx = rand() * w;
        const cy = rand() * h;
        const len = 60 + rand() * 220;
        ctx.strokeStyle = `rgba(30, 41, 59, ${0.18 + rand() * 0.28})`;
        ctx.lineWidth = 0.9 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
        ctx.stroke();
      }

      // Oxide/grinding dark pits
      for (let i = 0; i < 95; i++) {
        const px = rand() * w;
        const py = rand() * h;
        const r = 1 + rand() * 3.5;
        ctx.fillStyle = `rgba(15, 23, 42, ${0.25 + rand() * 0.35})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [indentation.noiseSeed, indentation.wasPolished, isUnknownMaterial, material, zoom]);

  // Overlay scratches drawn directly over indentation vertices when unpolished
  const unpolishedOverlayLines = useMemo(() => {
    if (indentation.wasPolished) return [];
    const rand = mulberry32(indentation.noiseSeed + 555);
    return Array.from({ length: 24 }).map((_, idx) => {
      const y1 = 100 + rand() * 320;
      const y2 = y1 + (rand() - 0.5) * 140;
      const x1 = 40 + rand() * 140;
      const x2 = 340 + rand() * 140;
      return {
        id: idx,
        x1,
        y1,
        x2,
        y2,
        opacity: 0.28 + rand() * 0.36,
        width: 1 + rand() * 1.8,
        light: rand() > 0.68,
      };
    });
  }, [indentation.noiseSeed, indentation.wasPolished]);

  // Compute SVG pointer coordinates
  const getSvgCoords = (e: React.PointerEvent<SVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * VIEW_SIZE;
    const y = ((e.clientY - rect.top) / rect.height) * VIEW_SIZE;
    return { x, y };
  };

  const handlePointerDown = (target: DragTarget) => (e: React.PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    setDragging(target);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = getSvgCoords(e);
    if (!pt) return;

    const mmX = pxToMmX(pt.x);
    const mmY = pxToMmY(pt.y);
    setHoverCoord({ x: mmX, y: mmY });

    if (!dragging) return;

    const minBound = -halfFieldMm * 0.96;
    const maxBound = halfFieldMm * 0.96;
    const minSep = 0.01;

    if (dragging === 'left') {
      const clamped = Math.max(minBound, Math.min(micrometers.rightX - minSep, mmX));
      onMicrometersChange({ ...micrometers, leftX: roundTo(clamped, 3) });
    } else if (dragging === 'right') {
      const clamped = Math.min(maxBound, Math.max(micrometers.leftX + minSep, mmX));
      onMicrometersChange({ ...micrometers, rightX: roundTo(clamped, 3) });
    } else if (dragging === 'top') {
      const clamped = Math.max(minBound, Math.min(micrometers.bottomY - minSep, mmY));
      onMicrometersChange({ ...micrometers, topY: roundTo(clamped, 3) });
    } else if (dragging === 'bottom') {
      const clamped = Math.min(maxBound, Math.max(micrometers.topY + minSep, mmY));
      onMicrometersChange({ ...micrometers, bottomY: roundTo(clamped, 3) });
    }
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  // True indentation vertices in SVG coordinates
  const halfD1Px = (indentation.trueD1 / 2) * pxPerMm;
  const halfD2Px = (indentation.trueD2 / 2) * pxPerMm;

  const vLeft = { x: CENTER - halfD1Px, y: CENTER };
  const vRight = { x: CENTER + halfD1Px, y: CENTER };
  const vTop = { x: CENTER, y: CENTER - halfD2Px };
  const vBottom = { x: CENTER, y: CENTER + halfD2Px };

  // Check if indentation exceeds current 40x field of view
  const exceedsCurrentView =
    indentation.trueD1 > fieldWidthMm * 0.92 || indentation.trueD2 > fieldWidthMm * 0.92;

  // Micrometer line pixel coordinates (clamped visually to viewport edges if zoomed in)
  const lineLeftX = Math.max(8, Math.min(VIEW_SIZE - 8, mmToPxX(micrometers.leftX)));
  const lineRightX = Math.max(8, Math.min(VIEW_SIZE - 8, mmToPxX(micrometers.rightX)));
  const lineTopY = Math.max(8, Math.min(VIEW_SIZE - 8, mmToPxY(micrometers.topY)));
  const lineBottomY = Math.max(8, Math.min(VIEW_SIZE - 8, mmToPxY(micrometers.bottomY)));

  // Reticle tick spacing: 40x -> 0.05 mm minor, 0.1 mm major; 10x -> 0.2 mm minor, 0.4 mm major
  const minorStepMm = zoom === 40 ? 0.02 : 0.1;
  const majorStepMm = zoom === 40 ? 0.1 : 0.5;
  const tickCountHalf = Math.floor(halfFieldMm / minorStepMm);

  // Fine adjustment helpers
  const adjustLine = (key: keyof MicrometerPositions, delta: number) => {
    const next = { ...micrometers };
    next[key] = roundTo(next[key] + delta, 3);
    if (next.rightX - next.leftX < 0.01) return;
    if (next.bottomY - next.topY < 0.01) return;
    onMicrometersChange(next);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Optical Instrument Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span className="font-medium text-slate-800 dark:text-slate-200">
            Microscopio Óptico
          </span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span className="font-mono text-slate-500 dark:text-slate-400">
            Campo {fieldWidthMm.toFixed(2)} mm
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom 10x / 40x Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onZoomChange(10)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                zoom === 10
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
              10x
            </button>
            <button
              type="button"
              onClick={() => onZoomChange(40)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                zoom === 40
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              40x
            </button>
          </div>

          <button
            type="button"
            onClick={onAutoAlign}
            title="Alinear automáticamente los micrómetros a los vértices reales de la huella"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/70 hover:bg-sky-100 dark:hover:bg-sky-900/70 border border-sky-200 dark:border-sky-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5" />
            Auto-alinear (Asistencia)
          </button>

          {onBackToDurometer && (
            <button
              type="button"
              onClick={onBackToDurometer}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver durómetro
            </button>
          )}
        </div>
      </div>

      {/* Warning if indentation is too big for 40x */}
      {exceedsCurrentView && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800/80 flex items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
          <span>
            La huella excede el campo visual de 40x. Cambia al objetivo 10x para medir ambos vértices completos.
          </span>
          <button
            type="button"
            onClick={() => onZoomChange(10)}
            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-medium rounded shrink-0 cursor-pointer"
          >
            Cambiar a 10x
          </button>
        </div>
      )}

      {/* Unpolished surface notice */}
      {!indentation.wasPolished && (
        <div className="px-4 py-2 bg-rose-50 dark:bg-rose-950/50 border-b border-rose-200 dark:border-rose-900/70 text-xs text-rose-900 dark:text-rose-200">
          <strong>Superficie sin pulir:</strong> las rayaduras de desbaste y el ruido óptico dificultan distinguir los vértices de la huella romboidal.
        </div>
      )}

      {/* Eyepiece Viewport */}
      <div className="relative flex-1 flex flex-col items-center justify-center p-4 bg-slate-900 dark:bg-slate-950">
        <div className="relative w-full max-w-[460px] aspect-square rounded-xl overflow-hidden border-2 border-slate-700 shadow-inner bg-slate-800 touch-none select-none">
          {/* Procedural Metallographic Surface Canvas */}
          <canvas
            ref={canvasRef}
            width={VIEW_SIZE}
            height={VIEW_SIZE}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Interactive Optical Reticle + Faceted Rhombus + Draggable Micrometers SVG */}
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
            className="relative w-full h-full cursor-crosshair"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              setHoverCoord(null);
              setDragging(null);
            }}
            role="application"
            aria-label="Retícula interactiva del microscopio óptico Vickers con líneas micrométricas arrastrables"
          >
            <defs>
              {/* 4 directional facet shades for realistic indented pyramid impression */}
              <linearGradient id="facetTopLeft" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E293B" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="facetTopRight" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#475569" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#1E293B" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="facetBottomLeft" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#334155" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="facetBottomRight" x1="1" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#64748B" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#1E293B" stopOpacity="0.92" />
              </linearGradient>
              <filter id="unpolishedBlur">
                <feGaussianBlur stdDeviation="0.9" />
              </filter>
            </defs>

            {/* Calibrated Millimeter Reticle Crosshair Axes */}
            <g className="pointer-events-none">
              <line
                x1="0"
                y1={CENTER}
                x2={VIEW_SIZE}
                y2={CENTER}
                stroke="rgba(15, 23, 42, 0.35)"
                strokeWidth="1"
              />
              <line
                x1={CENTER}
                y1="0"
                x2={CENTER}
                y2={VIEW_SIZE}
                stroke="rgba(15, 23, 42, 0.35)"
                strokeWidth="1"
              />

              {/* Horizontal & Vertical Graduated Ticks */}
              {Array.from({ length: tickCountHalf * 2 + 1 }).map((_, idx) => {
                const i = idx - tickCountHalf;
                if (i === 0) return null;
                const mmVal = roundTo(i * minorStepMm, 3);
                const isMajor = Math.abs(Math.round(mmVal / majorStepMm) * majorStepMm - mmVal) < 0.001;
                const pos = CENTER + mmVal * pxPerMm;
                const tickLen = isMajor ? 8 : 4;
                return (
                  <g key={i}>
                    {/* Horizontal axis ticks */}
                    <line
                      x1={pos}
                      y1={CENTER - tickLen}
                      x2={pos}
                      y2={CENTER + tickLen}
                      stroke="rgba(15, 23, 42, 0.48)"
                      strokeWidth={isMajor ? 1.2 : 0.8}
                    />
                    {/* Vertical axis ticks */}
                    <line
                      x1={CENTER - tickLen}
                      y1={pos}
                      x2={CENTER + tickLen}
                      y2={pos}
                      stroke="rgba(15, 23, 42, 0.48)"
                      strokeWidth={isMajor ? 1.2 : 0.8}
                    />
                    {isMajor && pos > 30 && pos < VIEW_SIZE - 30 && (
                      <text
                        x={pos}
                        y={CENTER + 19}
                        textAnchor="middle"
                        className="fill-slate-900/70 text-[9px] font-mono font-medium"
                      >
                        {Math.abs(mmVal).toFixed(zoom === 40 ? 1 : 1)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Scale Bar in bottom-right corner */}
              <g transform={`translate(${VIEW_SIZE - 118}, ${VIEW_SIZE - 26})`}>
                <rect x="-6" y="-14" width="114" height="24" rx="3" fill="rgba(15,23,42,0.72)" />
                <line
                  x1="4"
                  y1="2"
                  x2={4 + (zoom === 40 ? 0.1 : 0.5) * pxPerMm}
                  y2="2"
                  stroke="#F8FAFC"
                  strokeWidth="2"
                />
                <text
                  x="4"
                  y="-3"
                  className="fill-slate-100 text-[10px] font-mono"
                >
                  Escala: {zoom === 40 ? '0.10 mm' : '0.50 mm'}
                </text>
              </g>
            </g>

            {/* Vickers Diamond Pyramid Indentation (4 Faceted Triangles) */}
            <g
              className="pointer-events-none"
              filter={!indentation.wasPolished ? 'url(#unpolishedBlur)' : undefined}
              opacity={indentation.wasPolished ? 1 : 0.8}
            >
              {/* Subtle plastic pile-up rim */}
              <polygon
                points={`${vTop.x},${vTop.y} ${vRight.x},${vRight.y} ${vBottom.x},${vBottom.y} ${vLeft.x},${vLeft.y}`}
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="3"
              />
              {/* Top-left facet */}
              <polygon
                points={`${vTop.x},${vTop.y} ${CENTER},${CENTER} ${vLeft.x},${vLeft.y}`}
                fill="url(#facetTopLeft)"
              />
              {/* Top-right facet */}
              <polygon
                points={`${vTop.x},${vTop.y} ${vRight.x},${vRight.y} ${CENTER},${CENTER}`}
                fill="url(#facetTopRight)"
              />
              {/* Bottom-left facet */}
              <polygon
                points={`${vLeft.x},${vLeft.y} ${CENTER},${CENTER} ${vBottom.x},${vBottom.y}`}
                fill="url(#facetBottomLeft)"
              />
              {/* Bottom-right facet */}
              <polygon
                points={`${vRight.x},${vRight.y} ${vBottom.x},${vBottom.y} ${CENTER},${CENTER}`}
                fill="url(#facetBottomRight)"
              />
              {/* Crisp indentation edges & internal pyramid ridges */}
              <polygon
                points={`${vTop.x},${vTop.y} ${vRight.x},${vRight.y} ${vBottom.x},${vBottom.y} ${vLeft.x},${vLeft.y}`}
                fill="none"
                stroke="rgba(15, 23, 42, 0.88)"
                strokeWidth="1.25"
              />
              <line
                x1={vLeft.x}
                y1={vLeft.y}
                x2={vRight.x}
                y2={vRight.y}
                stroke="rgba(15, 23, 42, 0.5)"
                strokeWidth="0.9"
              />
              <line
                x1={vTop.x}
                y1={vTop.y}
                x2={vBottom.x}
                y2={vBottom.y}
                stroke="rgba(15, 23, 42, 0.5)"
                strokeWidth="0.9"
              />
            </g>

            {/* Unpolished Scratches Drawn Over the Indentation Edges */}
            {!indentation.wasPolished && (
              <g className="pointer-events-none">
                {unpolishedOverlayLines.map((line) => (
                  <line
                    key={line.id}
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke={line.light ? 'rgba(241,245,249,0.5)' : 'rgba(15,23,42,0.58)'}
                    strokeWidth={line.width}
                    opacity={line.opacity}
                  />
                ))}
              </g>
            )}

            {/* DRAGGABLE MICROMETER PAIR 1: d1 (Left & Right Vertical Lines -> Cyan/Sky) */}
            {/* Measurement span indicator for d1 */}
            <line
              x1={lineLeftX}
              y1="38"
              x2={lineRightX}
              y2="38"
              stroke="#0284C7"
              strokeWidth="1.5"
              strokeDasharray="3 2"
              className="pointer-events-none"
            />
            <g className="pointer-events-none">
              <rect
                x={(lineLeftX + lineRightX) / 2 - 42}
                y="26"
                width="84"
                height="20"
                rx="3"
                fill="#0284C7"
              />
              <text
                x={(lineLeftX + lineRightX) / 2}
                y="39.5"
                textAnchor="middle"
                className="fill-white text-[10.5px] font-mono font-semibold tabular-nums"
              >
                d₁ {measuredD1.toFixed(3)}
              </text>
            </g>

            {/* Left Vertical Micrometer Line */}
            <g
              onPointerDown={handlePointerDown('left')}
              className="cursor-ew-resize"
            >
              <rect x={lineLeftX - 12} y="0" width="24" height={VIEW_SIZE} fill="transparent" />
              <line
                x1={lineLeftX}
                y1="0"
                x2={lineLeftX}
                y2={VIEW_SIZE}
                stroke={dragging === 'left' ? '#38BDF8' : '#0284C7'}
                strokeWidth={dragging === 'left' ? '2.5' : '1.8'}
              />
              {/* Top drag grip */}
              <rect
                x={lineLeftX - 13}
                y="4"
                width="26"
                height="18"
                rx="3"
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <text
                x={lineLeftX}
                y="16"
                textAnchor="middle"
                className="fill-white text-[9.5px] font-mono font-bold pointer-events-none"
              >
                ◀ L
              </text>
            </g>

            {/* Right Vertical Micrometer Line */}
            <g
              onPointerDown={handlePointerDown('right')}
              className="cursor-ew-resize"
            >
              <rect x={lineRightX - 12} y="0" width="24" height={VIEW_SIZE} fill="transparent" />
              <line
                x1={lineRightX}
                y1="0"
                x2={lineRightX}
                y2={VIEW_SIZE}
                stroke={dragging === 'right' ? '#38BDF8' : '#0284C7'}
                strokeWidth={dragging === 'right' ? '2.5' : '1.8'}
              />
              {/* Top drag grip */}
              <rect
                x={lineRightX - 13}
                y="4"
                width="26"
                height="18"
                rx="3"
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <text
                x={lineRightX}
                y="16"
                textAnchor="middle"
                className="fill-white text-[9.5px] font-mono font-bold pointer-events-none"
              >
                R ▶
              </text>
            </g>

            {/* DRAGGABLE MICROMETER PAIR 2: d2 (Top & Bottom Horizontal Lines -> Amber) */}
            <line
              x1="44"
              y1={lineTopY}
              x2="44"
              y2={lineBottomY}
              stroke="#D97706"
              strokeWidth="1.5"
              strokeDasharray="3 2"
              className="pointer-events-none"
            />
            <g className="pointer-events-none">
              <rect
                x="6"
                y={(lineTopY + lineBottomY) / 2 - 10}
                width="78"
                height="20"
                rx="3"
                fill="#D97706"
              />
              <text
                x="45"
                y={(lineTopY + lineBottomY) / 2 + 3.5}
                textAnchor="middle"
                className="fill-white text-[10.5px] font-mono font-semibold tabular-nums"
              >
                d₂ {measuredD2.toFixed(3)}
              </text>
            </g>

            {/* Top Horizontal Micrometer Line */}
            <g
              onPointerDown={handlePointerDown('top')}
              className="cursor-ns-resize"
            >
              <rect x="0" y={lineTopY - 12} width={VIEW_SIZE} height="24" fill="transparent" />
              <line
                x1="0"
                y1={lineTopY}
                x2={VIEW_SIZE}
                y2={lineTopY}
                stroke={dragging === 'top' ? '#FBBF24' : '#D97706'}
                strokeWidth={dragging === 'top' ? '2.5' : '1.8'}
              />
              <rect
                x={VIEW_SIZE - 34}
                y={lineTopY - 10}
                width="30"
                height="20"
                rx="3"
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <text
                x={VIEW_SIZE - 19}
                y={lineTopY + 3.5}
                textAnchor="middle"
                className="fill-white text-[9.5px] font-mono font-bold pointer-events-none"
              >
                ▲ S
              </text>
            </g>

            {/* Bottom Horizontal Micrometer Line */}
            <g
              onPointerDown={handlePointerDown('bottom')}
              className="cursor-ns-resize"
            >
              <rect x="0" y={lineBottomY - 12} width={VIEW_SIZE} height="24" fill="transparent" />
              <line
                x1="0"
                y1={lineBottomY}
                x2={VIEW_SIZE}
                y2={lineBottomY}
                stroke={dragging === 'bottom' ? '#FBBF24' : '#D97706'}
                strokeWidth={dragging === 'bottom' ? '2.5' : '1.8'}
              />
              <rect
                x={VIEW_SIZE - 34}
                y={lineBottomY - 10}
                width="30"
                height="20"
                rx="3"
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <text
                x={VIEW_SIZE - 19}
                y={lineBottomY + 3.5}
                textAnchor="middle"
                className="fill-white text-[9.5px] font-mono font-bold pointer-events-none"
              >
                ▼ I
              </text>
            </g>

            {/* Live Coordinate Probe HUD */}
            {hoverCoord && (
              <g className="pointer-events-none" transform="translate(8, 492)">
                <rect x="0" y="0" width="136" height="20" rx="3" fill="rgba(15,23,42,0.75)" />
                <text x="8" y="13.5" className="fill-slate-200 text-[10px] font-mono tabular-nums">
                  X:{hoverCoord.x >= 0 ? '+' : ''}
                  {hoverCoord.x.toFixed(3)} Y:{hoverCoord.y >= 0 ? '+' : ''}
                  {hoverCoord.y.toFixed(3)}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Instruction hint below eyepiece */}
        <p className="text-[11px] text-slate-400 mt-2.5 text-center">
          Arrastra las líneas azules (Izq./Der.) a los vértices horizontales (d₁) y las líneas ámbar (Sup./Inf.) a los vértices verticales (d₂).
        </p>
      </div>

      {/* Digital Optical Readout & Fine-Tune Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* d1 readout + fine steppers */}
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Diagonal horizontal (d₁)
            </div>
            <div className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {measuredD1.toFixed(3)}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">mm</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-[11px]">
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-mono w-7">Izq</span>
              <button
                type="button"
                onClick={() => adjustLine('leftX', -0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea izquierda hacia la izquierda"
              >
                ◀
              </button>
              <button
                type="button"
                onClick={() => adjustLine('leftX', 0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea izquierda hacia la derecha"
              >
                ▶
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-mono w-7">Der</span>
              <button
                type="button"
                onClick={() => adjustLine('rightX', -0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea derecha hacia la izquierda"
              >
                ◀
              </button>
              <button
                type="button"
                onClick={() => adjustLine('rightX', 0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea derecha hacia la derecha"
              >
                ▶
              </button>
            </div>
          </div>
        </div>

        {/* d2 readout + fine steppers */}
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Diagonal vertical (d₂)
            </div>
            <div className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {measuredD2.toFixed(3)}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">mm</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-[11px]">
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-mono w-7">Sup</span>
              <button
                type="button"
                onClick={() => adjustLine('topY', -0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea superior hacia arriba"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => adjustLine('topY', 0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea superior hacia abajo"
              >
                ▼
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-mono w-7">Inf</span>
              <button
                type="button"
                onClick={() => adjustLine('bottomY', -0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea inferior hacia arriba"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => adjustLine('bottomY', 0.002)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-mono text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="Mover línea inferior hacia abajo"
              >
                ▼
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

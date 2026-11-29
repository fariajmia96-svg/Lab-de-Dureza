import { IndentationAnimState, MaterialSpec } from '../types/vickers';

interface DurometerStageProps {
  material: MaterialSpec;
  isUnknownMaterial: boolean;
  loadKp: number;
  polishProgress: number;
  isPolishing: boolean;
  animState: IndentationAnimState;
  dwellRemainingMs: number;
  hasIndentation: boolean;
  onSwitchToMicroscope?: () => void;
}

export function DurometerStage({
  material,
  isUnknownMaterial,
  loadKp,
  polishProgress,
  isPolishing,
  animState,
  dwellRemainingMs,
  hasIndentation,
  onSwitchToMicroscope,
}: DurometerStageProps) {
  const isThin = Boolean(material.isThinSheet) && !isUnknownMaterial;

  // Vertical travel of the movable head & diamond indenter
  // Idle/retracted: y = 0; Descending/Dwelling: touches specimen surface
  // Standard specimen top is at y=312; Thin sheet top is at y=332
  const specimenTopY = isThin ? 332 : 310;
  const specimenHeight = isThin ? 10 : 32;
  // Tip of indenter at rest is at y = 248
  const travelDistance = specimenTopY - 248 + (animState === 'dwelling' ? 4 : 0);

  let headTranslateY = 0;
  if (animState === 'descending' || animState === 'dwelling') {
    headTranslateY = travelDistance;
  } else if (animState === 'retracting' || animState === 'complete' || animState === 'idle') {
    headTranslateY = 0;
  }

  const transitionDuration =
    animState === 'descending'
      ? '900ms'
      : animState === 'retracting'
      ? '750ms'
      : animState === 'dwelling'
      ? '180ms'
      : '350ms';

  const roughnessOpacity = Math.max(0, 1 - polishProgress / 100);
  const sheenOpacity = Math.min(1, polishProgress / 100);

  // Neutral metallic look when unknown material in Reto 3
  const specBase = isUnknownMaterial ? '#AEB7C2' : material.surfaceBase;
  const specHighlight = isUnknownMaterial ? '#E5EBF2' : material.surfaceHighlight;
  const specDark = isUnknownMaterial ? '#6B7685' : material.surfaceDark;

  const statusText =
    animState === 'descending'
      ? 'Descendiendo cabezal...'
      : animState === 'dwelling'
      ? `Aplicando carga · Permanencia ${(dwellRemainingMs / 1000).toFixed(1)} s`
      : animState === 'retracting'
      ? 'Retirando indentador...'
      : animState === 'complete' || hasIndentation
      ? 'Indentación completada'
      : isPolishing
      ? `Puliendo probeta (${Math.round(polishProgress)}%)`
      : polishProgress >= 100
      ? 'Superficie pulida · Listo para ensayo'
      : 'En espera de preparación superficial';

  const dwellPercent =
    animState === 'dwelling' ? Math.max(0, Math.min(100, ((2000 - dwellRemainingMs) / 2000) * 100)) : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Stage Top Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
          <span>Vista lateral: Durómetro Vickers</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            F = {loadKp} kp
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
            {statusText}
          </span>
          {hasIndentation && onSwitchToMicroscope && (
            <button
              type="button"
              onClick={onSwitchToMicroscope}
              className="px-2.5 py-1 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Abrir Microscopio
            </button>
          )}
        </div>
      </div>

      {/* Main SVG Machine Viewport */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-6 bg-slate-100/70 dark:bg-slate-950 overflow-hidden min-h-[380px]">
        {/* Subtle technical engineering grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <svg
          viewBox="0 0 680 460"
          className="relative w-full max-w-[650px] h-auto select-none"
          role="img"
          aria-label="Esquema animado del durómetro Vickers con cabezal móvil, indentador piramidal de diamante de 136 grados, probeta metálica y platina"
        >
          <defs>
            <linearGradient id="chassisGradLight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="steelColumn" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="35%" stopColor="#E2E8F0" />
              <stop offset="70%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="specimenGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={specHighlight} />
              <stop offset="45%" stopColor={specBase} />
              <stop offset="100%" stopColor={specDark} />
            </linearGradient>
            <linearGradient id="diamondGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id="polishSweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>

          {/* Laboratory Bench Surface */}
          <rect
            x="24"
            y="428"
            width="632"
            height="14"
            rx="3"
            className="fill-slate-300 dark:fill-slate-800"
          />

          {/* Machine Heavy Base */}
          <path
            d="M 80,428 L 480,428 L 470,398 L 95,398 Z"
            fill="url(#chassisGradLight)"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          {/* Rubber leveling feet */}
          <rect x="100" y="424" width="32" height="5" rx="1" fill="#0F172A" />
          <rect x="428" y="424" width="32" height="5" rx="1" fill="#0F172A" />

          {/* Main C-Frame Rear Column */}
          <path
            d="M 105,398 L 105,60 Q 105,40 125,40 L 420,40 Q 436,40 436,56 L 436,125 L 250,125 Q 210,125 210,165 L 210,398 Z"
            fill="url(#chassisGradLight)"
            stroke="#0F172A"
            strokeWidth="1.5"
          />

          {/* Recessed Instrument Front Panel on C-Frame */}
          <rect
            x="124"
            y="60"
            width="284"
            height="46"
            rx="5"
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth="1"
          />
          <text
            x="138"
            y="78"
            className="fill-slate-400 text-[10px] font-mono"
            letterSpacing="0.06em"
          >
            CARGA SELECCIONADA
          </text>
          <text
            x="138"
            y="97"
            className="fill-sky-400 text-[16px] font-mono font-semibold tabular-nums"
          >
            {loadKp.toFixed(0)} kp
          </text>

          {/* Dwell / Load Active Bar inside Frame */}
          <text
            x="284"
            y="78"
            className="fill-slate-400 text-[10px] font-mono"
            letterSpacing="0.06em"
          >
            PERMANENCIA
          </text>
          <rect x="284" y="86" width="108" height="10" rx="2" fill="#1E293B" />
          <rect
            x="284"
            y="86"
            width={animState === 'dwelling' ? (dwellPercent / 100) * 108 : animState === 'complete' ? 108 : 0}
            height="10"
            rx="2"
            fill={animState === 'dwelling' ? '#F59E0B' : '#10B981'}
            style={{ transition: 'width 120ms linear' }}
          />

          {/* Vertical Precision Rail */}
          <rect
            x="212"
            y="135"
            width="10"
            height="255"
            fill="url(#steelColumn)"
            stroke="#475569"
            strokeWidth="1"
          />
          {/* Millimeter guide markings on column */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="212"
              y1={150 + i * 20}
              x2="218"
              y2={150 + i * 20}
              stroke="#334155"
              strokeWidth="1"
            />
          ))}

          {/* Specimen Stage / Platina & Elevation Screw */}
          {/* Threaded Screw */}
          <rect
            x="342"
            y="356"
            width="28"
            height="44"
            fill="url(#steelColumn)"
            stroke="#334155"
            strokeWidth="1.2"
          />
          {Array.from({ length: 7 }).map((_, i) => (
            <line
              key={i}
              x1="342"
              y1={361 + i * 6}
              x2="370"
              y2={363 + i * 6}
              stroke="#475569"
              strokeWidth="1"
            />
          ))}
          {/* Handwheel */}
          <rect x="316" y="378" width="80" height="10" rx="3" fill="#1E293B" stroke="#0F172A" />
          <circle cx="322" cy="383" r="2.5" fill="#94A3B8" />
          <circle cx="390" cy="383" r="2.5" fill="#94A3B8" />

          {/* Anvil / Platina */}
          <rect
            x="284"
            y="342"
            width="144"
            height="16"
            rx="2"
            fill="#334155"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          <rect x="292" y="344" width="128" height="3" fill="#64748B" />

          {/* Metallic Specimen (Probeta) */}
          <g>
            <rect
              x="300"
              y={specimenTopY}
              width="112"
              height={specimenHeight}
              rx="1.5"
              fill="url(#specimenGrad)"
              stroke="#334155"
              strokeWidth="1.4"
            />
            {/* Thin sheet clamps when Lámina delgada is selected */}
            {isThin && (
              <>
                <rect x="294" y="328" width="14" height="14" rx="1" fill="#475569" stroke="#0F172A" strokeWidth="1" />
                <rect x="404" y="328" width="14" height="14" rx="1" fill="#475569" stroke="#0F172A" strokeWidth="1" />
              </>
            )}

            {/* Rough unpolished surface scratches overlay */}
            {roughnessOpacity > 0.02 && (
              <g opacity={roughnessOpacity * 0.85}>
                <line x1="304" y1={specimenTopY + 2} x2="408" y2={specimenTopY + 3} stroke="#475569" strokeWidth="1.2" strokeDasharray="7 3" />
                <line x1="306" y1={specimenTopY + 5} x2="405" y2={specimenTopY + 4} stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                {!isThin && (
                  <>
                    <line x1="308" y1={specimenTopY + 12} x2="402" y2={specimenTopY + 16} stroke="#475569" strokeWidth="0.9" strokeDasharray="9 5" />
                    <line x1="312" y1={specimenTopY + 22} x2="396" y2={specimenTopY + 20} stroke="#475569" strokeWidth="0.9" strokeDasharray="6 4" />
                  </>
                )}
              </g>
            )}

            {/* Mirror specular gleam once polished */}
            {sheenOpacity > 0.1 && (
              <rect
                x="301"
                y={specimenTopY + 1}
                width="110"
                height="2.5"
                fill="#FFFFFF"
                opacity={sheenOpacity * 0.75}
              />
            )}

            {/* Animated polishing buffing sweep */}
            {isPolishing && (
              <rect
                x="300"
                y={specimenTopY}
                width="36"
                height={specimenHeight}
                fill="url(#polishSweep)"
                className="animate-pulse"
              />
            )}

            {/* Micro-impression notch left on specimen after indentation */}
            {(hasIndentation || animState === 'dwelling' || animState === 'retracting') && (
              <polygon
                points={`348,${specimenTopY} 356,${specimenTopY + 5} 364,${specimenTopY}`}
                fill="#0F172A"
              />
            )}
          </g>

          {/* Movable Head & 136° Diamond Indenter Assembly */}
          <g
            style={{
              transform: `translateY(${headTranslateY}px)`,
              transition: `transform ${transitionDuration} cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            {/* Hydraulic / Load Piston Shaft */}
            <rect
              x="344"
              y="125"
              width="24"
              height="48"
              fill="url(#steelColumn)"
              stroke="#475569"
              strokeWidth="1.2"
            />
            {/* Movable Head Housing (Cabezal móvil) */}
            <rect
              x="316"
              y="165"
              width="80"
              height="46"
              rx="4"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="1.5"
            />
            <rect x="324" y="173" width="64" height="6" rx="2" fill="#334155" />
            {/* Optical Turret Lens on Side */}
            <rect
              x="396"
              y="175"
              width="20"
              height="28"
              rx="2"
              fill="#334155"
              stroke="#0F172A"
              strokeWidth="1.2"
            />
            <rect x="401" y="203" width="10" height="8" rx="1" fill="#0284C7" />

            {/* Indenter Holder Chuck */}
            <polygon
              points="343,211 369,211 365,232 347,232"
              fill="url(#steelColumn)"
              stroke="#334155"
              strokeWidth="1.2"
            />

            {/* Diamond Pyramidal Indenter (136°) */}
            <polygon
              points="347,232 365,232 365,241 356,248 347,241"
              fill="url(#diamondGrad)"
              stroke="#0369A1"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Pyramid center ridge */}
            <line x1="356" y1="232" x2="356" y2="248" stroke="#E0F2FE" strokeWidth="1" />

            {/* Active Force Arrow during descending/dwelling */}
            {(animState === 'descending' || animState === 'dwelling') && (
              <g>
                <line
                  x1="356"
                  y1="132"
                  x2="356"
                  y2="156"
                  stroke="#F59E0B"
                  strokeWidth="3"
                />
                <polygon points="356,161 350,151 362,151" fill="#F59E0B" />
              </g>
            )}
          </g>

          {/* Magnified Callout Inset for 136° Diamond Pyramid */}
          <g transform="translate(476, 130)">
            <rect
              x="0"
              y="0"
              width="178"
              height="132"
              rx="6"
              className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.2"
            />
            <text
              x="12"
              y="20"
              className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold"
            >
              Detalle del indentador
            </text>
            <text
              x="12"
              y="34"
              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
            >
              Pirámide de diamante · 136°
            </text>

            {/* Enlarged pyramid */}
            <rect
              x="76"
              y="46"
              width="26"
              height="16"
              className="fill-slate-300 dark:fill-slate-700 stroke-slate-500"
              strokeWidth="1"
            />
            <polygon
              points="36,84 89,105 142,84 102,62 76,62"
              fill="url(#diamondGrad)"
              fillOpacity="0.35"
              stroke="#0284C7"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="89" y1="62" x2="89" y2="105" stroke="#0284C7" strokeWidth="1" strokeDasharray="3 2" />
            {/* 136 degree arc */}
            <path
              d="M 65,95 A 26 26 0 0 1 113,95"
              fill="none"
              stroke="#D97706"
              strokeWidth="1.8"
            />
            <text
              x="89"
              y="88"
              textAnchor="middle"
              className="fill-amber-600 dark:fill-amber-400 text-[12px] font-mono font-bold"
            >
              136°
            </text>
            <text
              x="89"
              y="121"
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
            >
              Base cuadrada regular
            </text>
          </g>

          {/* Dashed leader line from indenter area to inset */}
          <line
            x1="376"
            y1="238"
            x2="476"
            y2="210"
            className="stroke-sky-600/50 dark:stroke-sky-400/50"
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          {/* Clean Technical Callout Labels */}
          <g className="text-[11px] font-medium">
            {/* Cabezal móvil */}
            <line x1="416" y1="185" x2="462" y2="108" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1" />
            <text x="466" y="106" className="fill-slate-700 dark:fill-slate-300">
              Cabezal móvil
            </text>

            {/* Probeta metálica */}
            <line x1="414" y1={specimenTopY + specimenHeight / 2} x2="476" y2="322" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1" />
            <text x="482" y="320" className="fill-slate-800 dark:fill-slate-200 font-semibold">
              {isUnknownMaterial ? 'Probeta desconocida' : material.shortName}
            </text>
            <text x="482" y="335" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              {isThin
                ? 'Lámina 0.8 mm · '
                : ''}
              Pulido: {Math.round(polishProgress)}%
            </text>

            {/* Platina */}
            <line x1="428" y1="350" x2="476" y2="368" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1" />
            <text x="482" y="372" className="fill-slate-600 dark:fill-slate-400">
              Platina elevadora
            </text>
          </g>
        </svg>

        {/* Dwell countdown floating HUD when pressing */}
        {animState === 'dwelling' && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-64 bg-slate-900/95 text-white border border-amber-500/50 rounded-lg px-4 py-3 shadow-lg">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-amber-400">Carga aplicada ({loadKp} kp)</span>
              <span className="font-mono tabular-nums font-semibold">
                {(dwellRemainingMs / 1000).toFixed(1)} s
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400"
                style={{ width: `${dwellPercent}%`, transition: 'width 100ms linear' }}
              />
            </div>
            <p className="text-[11px] text-slate-300 mt-1.5">
              Manteniendo penetración plástica estable...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

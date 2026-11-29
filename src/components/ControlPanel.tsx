import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Check,
  CheckCircle2,
  ChevronRight,
  Lock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ChallengeId,
  IndentationAnimState,
  IndentationData,
  LabMode,
  MATERIALS,
  MaterialSpec,
  TestPhase,
  VICKERS_CONSTANT,
  ValidationReport,
  calculateIdealDiagonal,
  formatNotation,
} from '../types/vickers';

interface ControlPanelProps {
  mode: LabMode;
  activeChallenge: ChallengeId;
  phase: TestPhase;
  maxUnlockedPhase: TestPhase;
  onSelectPhase: (p: TestPhase) => void;

  // Phase 1
  material: MaterialSpec;
  isUnknownMaterial: boolean;
  isMaterialLocked: boolean;
  onSelectMaterial: (id: string) => void;
  polishProgress: number;
  isPolishing: boolean;
  onStartPolish: () => void;
  onConfirmPhase1: (allowUnpolished: boolean) => void;

  // Phase 2
  loadKp: number;
  isLoadLocked: boolean;
  onLoadChange: (load: number) => void;
  onConfirmPhase2: () => void;

  // Phase 3
  animState: IndentationAnimState;
  dwellRemainingMs: number;
  onApplyLoad: () => void;

  // Phase 4
  indentation: IndentationData | null;
  measuredD1: number;
  measuredD2: number;
  onConfirmMicroscope: () => void;

  // Phase 5
  inputMeanD: string;
  inputHV: string;
  inputNotation: string;
  selectedMaterialGuess: string;
  onInputMeanDChange: (v: string) => void;
  onInputHVChange: (v: string) => void;
  onInputNotationChange: (v: string) => void;
  onSelectedMaterialGuessChange: (id: string) => void;
  validationReport: ValidationReport | null;
  onVerifyManual: (e: React.FormEvent) => void;
  onStartNewTest: () => void;
}

const PHASE_TITLES: Record<TestPhase, string> = {
  1: '1. Probeta y preparación superficial',
  2: '2. Configuración de la carga (F)',
  3: '3. Indentación (136°)',
  4: '4. Medición en microscopio',
  5: '5. Cálculo y expresión normalizada',
};

export function ControlPanel({
  mode,
  activeChallenge,
  phase,
  maxUnlockedPhase,
  onSelectPhase,
  material,
  isUnknownMaterial,
  isMaterialLocked,
  onSelectMaterial,
  polishProgress,
  isPolishing,
  onStartPolish,
  onConfirmPhase1,
  loadKp,
  isLoadLocked,
  onLoadChange,
  onConfirmPhase2,
  animState,
  dwellRemainingMs,
  onApplyLoad,
  indentation,
  measuredD1,
  measuredD2,
  onConfirmMicroscope,
  inputMeanD,
  inputHV,
  inputNotation,
  selectedMaterialGuess,
  onInputMeanDChange,
  onInputHVChange,
  onInputNotationChange,
  onSelectedMaterialGuessChange,
  validationReport,
  onVerifyManual,
  onStartNewTest,
}: ControlPanelProps) {
  const [showUnpolishedWarning, setShowUnpolishedWarning] = useState(false);

  const handlePhase1Next = () => {
    if (polishProgress < 100) {
      setShowUnpolishedWarning(true);
    } else {
      setShowUnpolishedWarning(false);
      onConfirmPhase1(false);
    }
  };

  // Conceptual diagonal estimate for Phase 2 real-time relationship display
  const estimatedDiagonal = calculateIdealDiagonal(loadKp, material.nominalHV);
  const relativeSizePct = Math.min(100, Math.max(8, (estimatedDiagonal / 2.6) * 100));

  const digitalMeanD = (measuredD1 + measuredD2) / 2;
  const digitalMeanD2 = digitalMeanD * digitalMeanD;
  const digitalHV = digitalMeanD2 > 0 ? (VICKERS_CONSTANT * loadKp) / digitalMeanD2 : 0;
  const digitalNotation = formatNotation(digitalHV, loadKp);

  const polishStageLabel =
    polishProgress >= 100
      ? 'Pulido especular completado (100%)'
      : polishProgress >= 65
      ? 'Puliendo con alúmina 1 µm...'
      : polishProgress >= 30
      ? 'Desbaste fino (lija 600)...'
      : polishProgress > 0
      ? 'Iniciando desbaste (lija 320)...'
      : 'Superficie rugosa sin preparar (0%)';

  const isPhaseLocked = (p: TestPhase) => p > maxUnlockedPhase;
  const isPhaseDone = (p: TestPhase) => p < maxUnlockedPhase || (p === 5 && Boolean(validationReport?.allPassed || (mode === 'digital' && phase === 5)));

  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      {/* PHASE 1: Material & Surface Polishing */}
      <section className="bg-white dark:bg-slate-900">
        <button
          type="button"
          onClick={() => onSelectPhase(1)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {PHASE_TITLES[1]}
          </span>
          <span className="shrink-0">
            {isPhaseDone(1) ? (
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  phase === 1 ? 'rotate-90 text-sky-600 dark:text-sky-400' : ''
                }`}
              />
            )}
          </span>
        </button>

        {phase === 1 && (
          <div className="px-4 pb-4 pt-1 space-y-4">
            {/* Specimen selector */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Selección de probeta metálica
              </label>

              {isUnknownMaterial ? (
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-300">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Probeta desconocida (Reto 3)
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">
                    La composición y dureza nominal están ocultas. Completa el ensayo y deduce el material al final.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {MATERIALS.map((mat) => {
                    const selected = mat.id === material.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        disabled={isMaterialLocked}
                        onClick={() => {
                          setShowUnpolishedWarning(false);
                          onSelectMaterial(mat.id);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                          selected
                            ? 'bg-sky-50/80 dark:bg-sky-950/50 border-sky-400 dark:border-sky-600 text-slate-900 dark:text-slate-100'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium flex items-center gap-2">
                            <span
                              className="inline-block w-3 h-3 rounded-xs border border-slate-400/50 shrink-0"
                              style={{ backgroundColor: mat.surfaceBase }}
                            />
                            {mat.name}
                          </span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                            ~{mat.nominalHV} HV
                          </span>
                        </div>
                        {selected && (
                          <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                            {mat.description}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Surface Polishing Interactive Progress */}
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Preparación superficial
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {Math.round(polishProgress)}%
                </span>
              </div>

              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    polishProgress >= 100
                      ? 'bg-emerald-500'
                      : 'bg-sky-600 dark:bg-sky-400'
                  }`}
                  style={{ width: `${polishProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {polishStageLabel}
                </span>
                <button
                  type="button"
                  disabled={isPolishing || polishProgress >= 100}
                  onClick={() => {
                    setShowUnpolishedWarning(false);
                    onStartPolish();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {polishProgress >= 100
                    ? 'Pulida'
                    : isPolishing
                    ? 'Puliendo...'
                    : 'Pulir superficie'}
                </button>
              </div>
            </div>

            {/* Didactic warning if user attempts to skip polishing */}
            {showUnpolishedWarning && polishProgress < 100 && (
              <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 space-y-2.5 text-xs text-amber-950 dark:text-amber-100">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Advertencia metalográfica</p>
                    <p className="mt-1 text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                      El método Vickers exige una excelente preparación superficial (pulido especular).
                      Sin pulir, la huella en el microscopio mostrará rayaduras y ruido visual que
                      dificultan localizar los vértices.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUnpolishedWarning(false);
                      onStartPolish();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 rounded-md cursor-pointer"
                  >
                    Pulir ahora (recomendado)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUnpolishedWarning(false);
                      onConfirmPhase1(true);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-200/60 dark:hover:bg-amber-900/50 border border-amber-400/70 dark:border-amber-700 rounded-md cursor-pointer"
                  >
                    Continuar sin pulir
                  </button>
                </div>
              </div>
            )}

            {!showUnpolishedWarning && (
              <button
                type="button"
                disabled={isPolishing}
                onClick={handlePhase1Next}
                className="w-full py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                Continuar a configuración de carga
              </button>
            )}
          </div>
        )}
      </section>

      {/* PHASE 2: Load Configuration (5 to 125 kp in strict steps of 5) */}
      <section className="bg-white dark:bg-slate-900">
        <button
          type="button"
          disabled={isPhaseLocked(2)}
          onClick={() => onSelectPhase(2)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {PHASE_TITLES[2]}
          </span>
          <span className="shrink-0">
            {isPhaseLocked(2) ? (
              <Lock className="w-4 h-4 text-slate-400" />
            ) : isPhaseDone(2) ? (
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  phase === 2 ? 'rotate-90 text-sky-600 dark:text-sky-400' : ''
                }`}
              />
            )}
          </span>
        </button>

        {phase === 2 && !isPhaseLocked(2) && (
          <div className="px-4 pb-4 pt-1 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="load-slider"
                  className="text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Carga de ensayo (F)
                </label>
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {loadKp}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                    kp (kgf)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isLoadLocked || loadKp <= 5}
                  onClick={() => onLoadChange(Math.max(5, loadKp - 5))}
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 rounded-md text-slate-800 dark:text-slate-200 cursor-pointer disabled:cursor-not-allowed"
                >
                  −5
                </button>
                <input
                  id="load-slider"
                  type="range"
                  min={5}
                  max={125}
                  step={5}
                  disabled={isLoadLocked}
                  value={loadKp}
                  onChange={(e) => onLoadChange(Number(e.target.value))}
                  className="lab-slider flex-1 bg-slate-200 dark:bg-slate-800 rounded-full"
                />
                <button
                  type="button"
                  disabled={isLoadLocked || loadKp >= 125}
                  onClick={() => onLoadChange(Math.min(125, loadKp + 5))}
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 rounded-md text-slate-800 dark:text-slate-200 cursor-pointer disabled:cursor-not-allowed"
                >
                  +5
                </button>
              </div>

              <div className="flex justify-between text-[10px] font-mono text-slate-400 tabular-nums px-10">
                <span>5 kp</span>
                <span>35 kp</span>
                <span>65 kp</span>
                <span>95 kp</span>
                <span>125 kp</span>
              </div>

              {isLoadLocked && (
                <p className="text-[11px] text-sky-700 dark:text-sky-400">
                  Carga bloqueada en {loadKp} kp por el reto activo.
                </p>
              )}
            </div>

            {/* Real-time physical relationship card */}
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Relación física teórica
                </span>
                <span className="font-mono text-sky-700 dark:text-sky-400 font-semibold">
                  d = √(1.854·F / HV)
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                A mayor carga <strong>F</strong> o en materiales más blandos (menor <strong>HV</strong>),
                la diagonal <strong>d</strong> de la huella aumenta.
              </p>

              {!isUnknownMaterial && (
                <div className="pt-1 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Tamaño relativo esperado de huella</span>
                    <span className="font-mono tabular-nums">
                      {estimatedDiagonal > 0.65 ? 'Amplia (óptima 10x)' : 'Fina (óptima 40x)'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-200"
                      style={{ width: `${relativeSizePct}%` }}
                    />
                  </div>
                </div>
              )}

              {material.isThinSheet && !isUnknownMaterial && loadKp > 45 && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400 pt-1">
                  Nota ISO 6507: en láminas delgadas (0.8 mm) se recomienda usar cargas bajas (5–30 kp)
                  para evitar deformación en la cara posterior.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onConfirmPhase2}
              className="w-full py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors cursor-pointer"
            >
              Confirmar carga ({loadKp} kp) y pasar a indentación
            </button>
          </div>
        )}
      </section>

      {/* PHASE 3: Indentation Animation */}
      <section className="bg-white dark:bg-slate-900">
        <button
          type="button"
          disabled={isPhaseLocked(3)}
          onClick={() => onSelectPhase(3)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {PHASE_TITLES[3]}
          </span>
          <span className="shrink-0">
            {isPhaseLocked(3) ? (
              <Lock className="w-4 h-4 text-slate-400" />
            ) : isPhaseDone(3) ? (
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  phase === 3 ? 'rotate-90 text-sky-600 dark:text-sky-400' : ''
                }`}
              />
            )}
          </span>
        </button>

        {phase === 3 && !isPhaseLocked(3) && (
          <div className="px-4 pb-4 pt-1 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Al aplicar la carga, el indentador piramidal de diamante (136°) descenderá sobre la probeta,
              mantendrá <strong>{loadKp} kp</strong> durante <strong>2.0 segundos</strong> de permanencia
              y luego se retirará para abrir el microscopio óptico.
            </p>

            <button
              type="button"
              disabled={animState === 'descending' || animState === 'dwelling' || animState === 'retracting'}
              onClick={onApplyLoad}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-lg transition-colors cursor-pointer disabled:cursor-wait"
            >
              <ArrowDownToLine className="w-4 h-4" />
              {animState === 'descending'
                ? 'Descendiendo indentador...'
                : animState === 'dwelling'
                ? `Manteniendo carga (${(dwellRemainingMs / 1000).toFixed(1)} s)...`
                : animState === 'retracting'
                ? 'Retirando cabezal...'
                : 'Aplicar Carga'}
            </button>
          </div>
        )}
      </section>

      {/* PHASE 4: Optical Microscope Measurement */}
      <section className="bg-white dark:bg-slate-900">
        <button
          type="button"
          disabled={isPhaseLocked(4)}
          onClick={() => onSelectPhase(4)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {PHASE_TITLES[4]}
          </span>
          <span className="shrink-0">
            {isPhaseLocked(4) ? (
              <Lock className="w-4 h-4 text-slate-400" />
            ) : isPhaseDone(4) ? (
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  phase === 4 ? 'rotate-90 text-sky-600 dark:text-sky-400' : ''
                }`}
              />
            )}
          </span>
        </button>

        {phase === 4 && !isPhaseLocked(4) && indentation && (
          <div className="px-4 pb-4 pt-1 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Alinea en el microscopio las líneas azules con los vértices izquierdo y derecho (<strong>d₁</strong>)
              y las líneas ámbar con los vértices superior e inferior (<strong>d₂</strong>).
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                  Lectura d₁
                </div>
                <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {measuredD1.toFixed(3)} <span className="text-xs font-normal text-slate-500">mm</span>
                </div>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                  Lectura d₂
                </div>
                <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {measuredD2.toFixed(3)} <span className="text-xs font-normal text-slate-500">mm</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onConfirmMicroscope}
              className="w-full py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors cursor-pointer"
            >
              {mode === 'digital'
                ? 'Confirmar líneas y calcular en durómetro digital'
                : 'Confirmar lecturas y pasar al cálculo manual'}
            </button>
          </div>
        )}
      </section>

      {/* PHASE 5: Calculation & Normalized Expression */}
      <section className="bg-white dark:bg-slate-900">
        <button
          type="button"
          disabled={isPhaseLocked(5)}
          onClick={() => onSelectPhase(5)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {PHASE_TITLES[5]}
          </span>
          <span className="shrink-0">
            {isPhaseLocked(5) ? (
              <Lock className="w-4 h-4 text-slate-400" />
            ) : isPhaseDone(5) ? (
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  phase === 5 ? 'rotate-90 text-sky-600 dark:text-sky-400' : ''
                }`}
              />
            )}
          </span>
        </button>

        {phase === 5 && !isPhaseLocked(5) && indentation && (
          <div className="px-4 pb-5 pt-1 space-y-4">
            {/* Summary strip of measured parameters */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
              <span>F = {indentation.loadKp} kp</span>
              <span>d₁ = {measuredD1.toFixed(3)} mm</span>
              <span>d₂ = {measuredD2.toFixed(3)} mm</span>
            </div>

            {mode === 'digital' ? (
              /* DIGITAL DUROMETER READOUT */
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-slate-900 dark:bg-slate-950 border border-slate-700 text-white space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-slate-400">Resultado normalizado ISO 6507</span>
                    <span className="font-mono text-2xl font-bold text-sky-400 tabular-nums">
                      {digitalNotation}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2 text-xs font-mono tabular-nums text-slate-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">1. Media d = (d₁ + d₂) / 2</span>
                      <span className="text-white">{digitalMeanD.toFixed(4)} mm</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">2. Diagonal al cuadrado (d²)</span>
                      <span className="text-white">{digitalMeanD2.toFixed(6)} mm²</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">3. HV = (1.854 × {indentation.loadKp}) / d²</span>
                      <span className="text-emerald-400 font-semibold">
                        {digitalHV.toFixed(2)} kp/mm²
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  La lectura se ha registrado automáticamente en la tabla de historial inferior.
                </p>

                <button
                  type="button"
                  onClick={onStartNewTest}
                  className="w-full py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors cursor-pointer"
                >
                  Realizar nuevo ensayo
                </button>
              </div>
            ) : (
              /* MANUAL CALCULATION FORM (Free Lab & Challenges) */
              <form onSubmit={onVerifyManual} className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="input-mean-d"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    1. Media aritmética d = (d₁ + d₂) / 2 <span className="text-slate-400 font-mono">(mm)</span>
                  </label>
                  <input
                    id="input-mean-d"
                    type="text"
                    inputMode="decimal"
                    placeholder="Ej. 0.320"
                    value={inputMeanD}
                    onChange={(e) => onInputMeanDChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="input-hv"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    2. Dureza HV = (1.854 × F) / d² <span className="text-slate-400 font-mono">(kp/mm²)</span>
                  </label>
                  <input
                    id="input-hv"
                    type="text"
                    inputMode="decimal"
                    placeholder="Ej. 724.22"
                    value={inputHV}
                    onChange={(e) => onInputHVChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="input-notation"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    3. Notación normalizada final <span className="text-slate-400 font-mono">(Entero HV Carga)</span>
                  </label>
                  <input
                    id="input-notation"
                    type="text"
                    placeholder={`Ej. 347 HV ${indentation.loadKp}`}
                    value={inputNotation}
                    onChange={(e) => onInputNotationChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                {/* Challenge 3 Unknown Material Guess */}
                {mode === 'challenges' && activeChallenge === 'challenge3' && (
                  <div className="space-y-1.5 pt-1">
                    <label
                      htmlFor="select-unknown-material"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      4. Deduce el material desconocido (tabla de referencia)
                    </label>
                    <select
                      id="select-unknown-material"
                      value={selectedMaterialGuess}
                      onChange={(e) => onSelectedMaterialGuessChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="">Selecciona el material identificado...</option>
                      {MATERIALS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (~{m.nominalHV} HV · rango {m.rangeHV[0]}–{m.rangeHV[1]} HV)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors cursor-pointer"
                >
                  Verificar resultados
                </button>

                {/* Detailed Validation Diagnostics */}
                {validationReport && (
                  <div
                    className={`p-3.5 rounded-lg border space-y-2.5 text-xs ${
                      validationReport.allPassed
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span>
                        {validationReport.allPassed
                          ? 'Ensayo verificado con éxito'
                          : 'Revisa los puntos señalados'}
                      </span>
                      {validationReport.allPassed && (
                        <span className="font-mono text-emerald-700 dark:text-emerald-400">
                          {validationReport.expectedNotation}
                        </span>
                      )}
                    </div>

                    <ul className="space-y-2">
                      {validationReport.items.map((item) => (
                        <li key={item.field} className="flex items-start gap-2">
                          {item.ok ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-semibold">{item.label}: </span>
                            <span className="text-slate-700 dark:text-slate-300">{item.message}</span>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {validationReport.allPassed && (
                      <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800/70">
                        <button
                          type="button"
                          onClick={onStartNewTest}
                          className="w-full py-2 px-3 text-xs font-semibold text-emerald-900 dark:text-emerald-100 bg-emerald-200/70 dark:bg-emerald-900/60 hover:bg-emerald-200 dark:hover:bg-emerald-900 rounded-md transition-colors cursor-pointer"
                        >
                          Preparar siguiente ensayo
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

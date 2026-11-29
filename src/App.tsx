import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  ChallengeId,
  IndentationAnimState,
  IndentationData,
  LabMode,
  MATERIALS,
  MeasurementRecord,
  MicrometerPositions,
  TestPhase,
  VICKERS_CONSTANT,
  ValidationReport,
  ZoomLevel,
  createFixedChallengeIndentation,
  formatNotation,
  generateIndentation,
  getAlignedMicrometers,
  getInitialMicrometers,
  getMaterialById,
  roundTo,
  validateManualCalculation,
} from './types/vickers';
import { TopBar } from './components/TopBar';
import { ChallengesBanner } from './components/ChallengesBanner';
import { DurometerStage } from './components/DurometerStage';
import { MicroscopeStage } from './components/MicroscopeStage';
import { ControlPanel } from './components/ControlPanel';
import { HistoryTable } from './components/HistoryTable';
import { TheoryDrawer } from './components/TheoryDrawer';

const HISTORY_STORAGE_KEY = 'vickers_lab_history_v1';

const STEP_LABELS: { phase: TestPhase; short: string }[] = [
  { phase: 1, short: '1. Probeta' },
  { phase: 2, short: '2. Carga F' },
  { phase: 3, short: '3. Indentación' },
  { phase: 4, short: '4. Microscopio' },
  { phase: 5, short: '5. Cálculo HV' },
];

const CHALLENGE3_LOADS = [10, 15, 20, 25, 30, 40, 50];

function pickRandomChallenge3Config(): { materialId: string; loadKp: number } {
  const mat = MATERIALS[Math.floor(Math.random() * MATERIALS.length)];
  // For aluminum (very soft, ~35 HV), cap load at 30 kp so impression stays crisp and well within 10x
  const pool =
    mat.id === 'aluminio'
      ? [10, 15, 20, 25, 30]
      : mat.id === 'acero-templado'
      ? [20, 25, 30, 40, 50]
      : CHALLENGE3_LOADS;
  const loadKp = pool[Math.floor(Math.random() * pool.length)];
  return { materialId: mat.id, loadKp };
}

function loadInitialHistory(): MeasurementRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState(false);

  // Mode & Challenge state
  const [mode, setMode] = useState<LabMode>('free');
  const [activeChallenge, setActiveChallenge] = useState<ChallengeId>('challenge1');
  const [completedChallenges, setCompletedChallenges] = useState<Record<ChallengeId, boolean>>({
    challenge1: false,
    challenge2: false,
    challenge3: false,
  });

  // Procedure phase state
  const [phase, setPhase] = useState<TestPhase>(1);
  const [maxUnlockedPhase, setMaxUnlockedPhase] = useState<TestPhase>(1);
  const [stageView, setStageView] = useState<'durometer' | 'microscope'>('durometer');

  // Phase 1: Material & Polishing
  const [materialId, setMaterialId] = useState<string>('acero-suave');
  const [polishProgress, setPolishProgress] = useState<number>(0);
  const [isPolishing, setIsPolishing] = useState<boolean>(false);

  // Phase 2: Load (5 to 125 kp in steps of 5)
  const [loadKp, setLoadKp] = useState<number>(30);

  // Phase 3: Indentation animation
  const [animState, setAnimState] = useState<IndentationAnimState>('idle');
  const [dwellRemainingMs, setDwellRemainingMs] = useState<number>(2000);

  // Phase 4: Indentation result & Microscope optical micrometers
  const [indentation, setIndentation] = useState<IndentationData | null>(null);
  const [zoom, setZoom] = useState<ZoomLevel>(40);
  const [micrometers, setMicrometers] = useState<MicrometerPositions>({
    leftX: -0.2,
    rightX: 0.2,
    topY: -0.2,
    bottomY: 0.2,
  });

  // Phase 5: Manual calculation inputs & validation report
  const [inputMeanD, setInputMeanD] = useState('');
  const [inputHV, setInputHV] = useState('');
  const [inputNotation, setInputNotation] = useState('');
  const [selectedMaterialGuess, setSelectedMaterialGuess] = useState('');
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  // Theory drawer & History records
  const [theoryOpen, setTheoryOpen] = useState(false);
  const [history, setHistory] = useState<MeasurementRecord[]>(loadInitialHistory);

  // Track active timers and whether current test run was already logged
  const timersRef = useRef<number[]>([]);
  const loggedCurrentRunRef = useRef<boolean>(false);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist measurement history
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const currentMaterial = getMaterialById(materialId);
  const isUnknownMaterial = mode === 'challenges' && activeChallenge === 'challenge3';
  const isFixedChallenge =
    mode === 'challenges' && (activeChallenge === 'challenge1' || activeChallenge === 'challenge2');

  const measuredD1 = Math.max(0, roundTo(micrometers.rightX - micrometers.leftX, 3));
  const measuredD2 = Math.max(0, roundTo(micrometers.bottomY - micrometers.topY, 3));

  const appendRecord = useCallback((record: Omit<MeasurementRecord, 'id' | 'timestamp'>) => {
    if (loggedCurrentRunRef.current) return;
    loggedCurrentRunRef.current = true;
    const now = new Date();
    const timestamp = now.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const fullRecord: MeasurementRecord = {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp,
    };
    setHistory((prev) => [fullRecord, ...prev]);
  }, []);

  // Reset helper for Free Lab & Digital Mode
  const resetStandardTest = useCallback(
    (keepMaterial = true) => {
      clearAllTimers();
      loggedCurrentRunRef.current = false;
      if (!keepMaterial) setMaterialId('acero-suave');
      setPolishProgress(0);
      setIsPolishing(false);
      setAnimState('idle');
      setDwellRemainingMs(2000);
      setIndentation(null);
      setPhase(1);
      setMaxUnlockedPhase(1);
      setStageView('durometer');
      setInputMeanD('');
      setInputHV('');
      setInputNotation('');
      setSelectedMaterialGuess('');
      setValidationReport(null);
    },
    [clearAllTimers]
  );

  // Initialize a specific practice challenge
  const setupChallenge = useCallback(
    (chId: ChallengeId) => {
      clearAllTimers();
      loggedCurrentRunRef.current = false;
      setActiveChallenge(chId);
      setInputMeanD('');
      setInputHV('');
      setInputNotation('');
      setSelectedMaterialGuess('');
      setValidationReport(null);
      setIsPolishing(false);
      setDwellRemainingMs(2000);

      if (chId === 'challenge1') {
        const fixedIndent = createFixedChallengeIndentation(40, 0.32, 0.32, 'acero-templado');
        setMaterialId('acero-templado');
        setLoadKp(40);
        setPolishProgress(100);
        setAnimState('complete');
        setIndentation(fixedIndent);
        setZoom(40);
        setMicrometers(getInitialMicrometers(fixedIndent, 40));
        setPhase(4);
        setMaxUnlockedPhase(4);
        setStageView('microscope');
      } else if (chId === 'challenge2') {
        const fixedIndent = createFixedChallengeIndentation(25, 0.28, 0.3, 'acero-templado');
        setMaterialId('acero-templado');
        setLoadKp(25);
        setPolishProgress(100);
        setAnimState('complete');
        setIndentation(fixedIndent);
        setZoom(40);
        setMicrometers(getInitialMicrometers(fixedIndent, 40));
        setPhase(4);
        setMaxUnlockedPhase(4);
        setStageView('microscope');
      } else {
        // Reto 3: Unknown material & random load; full procedure from Phase 1
        const cfg = pickRandomChallenge3Config();
        setMaterialId(cfg.materialId);
        setLoadKp(cfg.loadKp);
        setPolishProgress(0);
        setAnimState('idle');
        setIndentation(null);
        setPhase(1);
        setMaxUnlockedPhase(1);
        setStageView('durometer');
      }
    },
    [clearAllTimers]
  );

  const handleModeChange = (nextMode: LabMode) => {
    setMode(nextMode);
    if (nextMode === 'challenges') {
      setupChallenge(activeChallenge);
    } else {
      resetStandardTest(true);
    }
  };

  const handleReset = () => {
    if (mode === 'challenges') {
      setupChallenge(activeChallenge);
    } else {
      resetStandardTest(true);
    }
  };

  // Phase 1: Interactive surface polishing animation (0% -> 100%)
  const handleStartPolish = () => {
    if (isPolishing || polishProgress >= 100) return;
    clearAllTimers();
    setIsPolishing(true);

    const startVal = polishProgress;
    const startTime = performance.now();
    const durationMs = 1350;

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const next = startVal + (100 - startVal) * t;
      setPolishProgress(next);
      if (t >= 1) {
        window.clearInterval(intervalId);
        setPolishProgress(100);
        setIsPolishing(false);
      }
    }, 35);

    timersRef.current.push(intervalId);
  };

  const handleSelectMaterial = (id: string) => {
    if (id === materialId) return;
    clearAllTimers();
    setMaterialId(id);
    setPolishProgress(0);
    setIsPolishing(false);
    setIndentation(null);
    setAnimState('idle');
    setMaxUnlockedPhase(1);
    setPhase(1);
    setStageView('durometer');
    setValidationReport(null);
  };

  const handleConfirmPhase1 = () => {
    setMaxUnlockedPhase((prev) => (prev < 2 ? 2 : prev));
    setPhase(2);
    setStageView('durometer');
  };

  const handleConfirmPhase2 = () => {
    setMaxUnlockedPhase((prev) => (prev < 3 ? 3 : prev));
    setPhase(3);
    setStageView('durometer');
  };

  // Phase 3: Animated Indentation (descend -> 2s dwell -> retract -> Microscope)
  const handleApplyLoad = () => {
    if (animState === 'descending' || animState === 'dwelling' || animState === 'retracting') {
      return;
    }
    clearAllTimers();
    loggedCurrentRunRef.current = false;
    setValidationReport(null);
    setInputMeanD('');
    setInputHV('');
    setInputNotation('');
    setSelectedMaterialGuess('');
    setStageView('durometer');
    setAnimState('descending');
    setDwellRemainingMs(2000);

    // 1. After 900ms descent, start 2000ms dwell countdown
    const tDescend = window.setTimeout(() => {
      setAnimState('dwelling');
      const dwellStart = performance.now();

      const dwellInterval = window.setInterval(() => {
        const remaining = Math.max(0, 2000 - (performance.now() - dwellStart));
        setDwellRemainingMs(remaining);
        if (remaining <= 0) {
          window.clearInterval(dwellInterval);
        }
      }, 60);
      timersRef.current.push(dwellInterval);

      // 2. After 2000ms dwell, retract head
      const tRetract = window.setTimeout(() => {
        window.clearInterval(dwellInterval);
        setDwellRemainingMs(0);
        setAnimState('retracting');

        // 3. After 750ms retraction, finalize indentation and open Microscope
        const tDone = window.setTimeout(() => {
          const mat = getMaterialById(materialId);
          const wasPolished = polishProgress >= 100;
          const result = generateIndentation(mat, loadKp, wasPolished);
          const optimalZoom: ZoomLevel = Math.max(result.trueD1, result.trueD2) <= 0.62 ? 40 : 10;

          setIndentation(result);
          setZoom(optimalZoom);
          setMicrometers(getInitialMicrometers(result, optimalZoom));
          setAnimState('complete');
          setMaxUnlockedPhase(4);
          setPhase(4);
          setStageView('microscope');
        }, 750);

        timersRef.current.push(tDone);
      }, 2000);

      timersRef.current.push(tRetract);
    }, 900);

    timersRef.current.push(tDescend);
  };

  const handleAutoAlign = () => {
    if (!indentation) return;
    setMicrometers(getAlignedMicrometers(indentation));
  };

  // Phase 4 -> Phase 5 confirmation
  const handleConfirmMicroscope = () => {
    if (!indentation) return;
    setMaxUnlockedPhase(5);
    setPhase(5);
    setStageView('microscope');

    // In Digital Durometer mode, compute & log automatically
    if (mode === 'digital') {
      const meanD = (measuredD1 + measuredD2) / 2;
      const hv = meanD > 0 ? (VICKERS_CONSTANT * indentation.loadKp) / (meanD * meanD) : 0;
      const notation = formatNotation(hv, indentation.loadKp);

      appendRecord({
        modeLabel: 'Durómetro Digital',
        materialName: currentMaterial.name,
        loadKp: indentation.loadKp,
        d1: measuredD1,
        d2: measuredD2,
        meanD: roundTo(meanD, 3),
        hvValue: roundTo(hv, 2),
        notation,
        wasPolished: indentation.wasPolished,
        verified: true,
      });
    }
  };

  // Phase 5: Manual validation handler (Free Lab & Challenges)
  const handleVerifyManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!indentation) return;

    const report = validateManualCalculation({
      measuredD1,
      measuredD2,
      indentation,
      inputMeanD,
      inputHV,
      inputNotation,
      requireMaterialGuess: isUnknownMaterial,
      selectedMaterialGuessId: selectedMaterialGuess,
      isExactChallenge: isFixedChallenge,
    });

    setValidationReport(report);

    if (report.allPassed) {
      if (mode === 'challenges') {
        setCompletedChallenges((prev) => ({ ...prev, [activeChallenge]: true }));
      }

      const modeLabel =
        mode === 'free'
          ? 'Laboratorio Libre'
          : activeChallenge === 'challenge1'
          ? 'Reto 1 (Iguales)'
          : activeChallenge === 'challenge2'
          ? 'Reto 2 (Desiguales)'
          : 'Reto 3 (Desconocido)';

      const displayMat =
        activeChallenge === 'challenge1' && mode === 'challenges'
          ? 'Probeta Reto 1'
          : activeChallenge === 'challenge2' && mode === 'challenges'
          ? 'Probeta Reto 2'
          : currentMaterial.name;

      appendRecord({
        modeLabel,
        materialName: displayMat,
        loadKp: indentation.loadKp,
        d1: isFixedChallenge ? indentation.trueD1 : measuredD1,
        d2: isFixedChallenge ? indentation.trueD2 : measuredD2,
        meanD: report.expectedMeanD,
        hvValue: report.expectedHV,
        notation: report.expectedNotation,
        wasPolished: indentation.wasPolished,
        verified: true,
      });
    }
  };

  const handleSelectPhase = (target: TestPhase) => {
    if (target > maxUnlockedPhase) return;
    setPhase(target);
    if (target >= 4 && indentation) {
      setStageView('microscope');
    } else if (target <= 3) {
      setStageView('durometer');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Zone 1: Top Navigation Bar */}
      <TopBar
        mode={mode}
        onModeChange={handleModeChange}
        onReset={handleReset}
        onOpenTheory={() => setTheoryOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      {/* Practice Challenges Selector Strip (when in Challenges Mode) */}
      {mode === 'challenges' && (
        <ChallengesBanner
          activeChallenge={activeChallenge}
          completedChallenges={completedChallenges}
          onSelectChallenge={(id) => setupChallenge(id)}
          onRerollChallenge3={() => setupChallenge('challenge3')}
        />
      )}

      {/* Main Laboratory Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Two-Column Split: Central Stage (Left/Center) + Progressive Controls (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Zone 2: Central Interactive Stage (Durometer & Optical Microscope) */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            {/* 5-Phase Progress Stepper Bar */}
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
              <ol className="flex items-center justify-between gap-2 min-w-max">
                {STEP_LABELS.map((step, idx) => {
                  const isActive = phase === step.phase;
                  const isCompleted =
                    step.phase < maxUnlockedPhase ||
                    (step.phase === 5 &&
                      Boolean(validationReport?.allPassed || (mode === 'digital' && phase === 5)));
                  const isLocked = step.phase > maxUnlockedPhase;

                  return (
                    <li key={step.phase} className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleSelectPhase(step.phase)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                          isActive
                            ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 font-semibold'
                            : isCompleted
                            ? 'text-emerald-700 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            : 'text-slate-400 dark:text-slate-600'
                        }`}
                      >
                        {isCompleted && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span>{step.short}</span>
                      </button>
                      {idx < STEP_LABELS.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 text-xs">
                          /
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Active Stage Viewport: Durometer OR Optical Microscope */}
            {stageView === 'microscope' && indentation ? (
              <MicroscopeStage
                indentation={indentation}
                material={currentMaterial}
                isUnknownMaterial={isUnknownMaterial && !validationReport?.allPassed}
                zoom={zoom}
                onZoomChange={setZoom}
                micrometers={micrometers}
                onMicrometersChange={setMicrometers}
                onAutoAlign={handleAutoAlign}
                onBackToDurometer={() => setStageView('durometer')}
              />
            ) : (
              <DurometerStage
                material={currentMaterial}
                isUnknownMaterial={isUnknownMaterial && !validationReport?.allPassed}
                loadKp={loadKp}
                polishProgress={polishProgress}
                isPolishing={isPolishing}
                animState={animState}
                dwellRemainingMs={dwellRemainingMs}
                hasIndentation={Boolean(indentation)}
                onSwitchToMicroscope={
                  indentation ? () => setStageView('microscope') : undefined
                }
              />
            )}
          </div>

          {/* Zone 3: Right Lateral Panel (Step-by-Step Controls & Calculator) */}
          <aside className="lg:col-span-5 xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-between gap-2">
              <h1 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Procedimiento del Ensayo
              </h1>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Fase {phase} / 5
              </span>
            </div>

            <ControlPanel
              mode={mode}
              activeChallenge={activeChallenge}
              phase={phase}
              maxUnlockedPhase={maxUnlockedPhase}
              onSelectPhase={handleSelectPhase}
              material={currentMaterial}
              isUnknownMaterial={isUnknownMaterial && !validationReport?.allPassed}
              isMaterialLocked={isFixedChallenge || isUnknownMaterial}
              onSelectMaterial={handleSelectMaterial}
              polishProgress={polishProgress}
              isPolishing={isPolishing}
              onStartPolish={handleStartPolish}
              onConfirmPhase1={handleConfirmPhase1}
              loadKp={loadKp}
              isLoadLocked={mode === 'challenges'}
              onLoadChange={setLoadKp}
              onConfirmPhase2={handleConfirmPhase2}
              animState={animState}
              dwellRemainingMs={dwellRemainingMs}
              onApplyLoad={handleApplyLoad}
              indentation={indentation}
              measuredD1={measuredD1}
              measuredD2={measuredD2}
              onConfirmMicroscope={handleConfirmMicroscope}
              inputMeanD={inputMeanD}
              inputHV={inputHV}
              inputNotation={inputNotation}
              selectedMaterialGuess={selectedMaterialGuess}
              onInputMeanDChange={setInputMeanD}
              onInputHVChange={setInputHV}
              onInputNotationChange={setInputNotation}
              onSelectedMaterialGuessChange={setSelectedMaterialGuess}
              validationReport={validationReport}
              onVerifyManual={handleVerifyManual}
              onStartNewTest={handleReset}
            />
          </aside>
        </div>

        {/* Bottom Measurement History & CSV Export Table */}
        <HistoryTable
          records={history}
          onClearHistory={() => setHistory([])}
        />
      </main>

      {/* Slide-over Quick Theory Drawer */}
      <TheoryDrawer open={theoryOpen} onClose={() => setTheoryOpen(false)} />
    </div>
  );
}

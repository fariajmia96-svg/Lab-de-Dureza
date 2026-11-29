export type LabMode = 'free' | 'digital' | 'challenges';

export type ChallengeId = 'challenge1' | 'challenge2' | 'challenge3';

export type TestPhase = 1 | 2 | 3 | 4 | 5;

export type ZoomLevel = 10 | 40;

export type IndentationAnimState = 'idle' | 'descending' | 'dwelling' | 'retracting' | 'complete';

export interface MaterialSpec {
  id: string;
  name: string;
  shortName: string;
  nominalHV: number;
  rangeHV: [number, number];
  isThinSheet?: boolean;
  thicknessMm: number;
  description: string;
  // Visual surface colors for durometer & microscope rendering
  surfaceBase: string;
  surfaceHighlight: string;
  surfaceDark: string;
  unpolishedTint: string;
}

export interface IndentationData {
  trueD1: number; // Horizontal diagonal (mm, 3 decimals)
  trueD2: number; // Vertical diagonal (mm, 3 decimals)
  trueMeanD: number; // (trueD1 + trueD2) / 2
  trueHV: number; // (1.854 * F) / trueMeanD^2
  loadKp: number;
  materialId: string;
  wasPolished: boolean;
  noiseSeed: number;
}

export interface MicrometerPositions {
  // Coordinates in mm relative to center (0, 0)
  leftX: number; // negative
  rightX: number; // positive
  topY: number; // negative
  bottomY: number; // positive
}

export interface MeasurementRecord {
  id: string;
  timestamp: string;
  modeLabel: string;
  materialName: string;
  loadKp: number;
  d1: number;
  d2: number;
  meanD: number;
  hvValue: number;
  notation: string;
  wasPolished: boolean;
  verified: boolean;
}

export interface ValidationFeedbackItem {
  field: 'optical' | 'meanD' | 'hv' | 'notation' | 'material';
  label: string;
  ok: boolean;
  message: string;
}

export interface ValidationReport {
  allPassed: boolean;
  items: ValidationFeedbackItem[];
  expectedMeanD: number;
  expectedHV: number;
  expectedNotation: string;
}

export const VICKERS_CONSTANT = 1.854;

export const MATERIALS: MaterialSpec[] = [
  {
    id: 'aluminio',
    name: 'Aluminio recocido',
    shortName: 'Aluminio recocido',
    nominalHV: 35,
    rangeHV: [30, 42],
    thicknessMm: 12,
    description:
      'Metal ligero y muy dúctil en estado recocido. Produce huellas amplias incluso con cargas bajas.',
    surfaceBase: '#D9DFE6',
    surfaceHighlight: '#F4F7FA',
    surfaceDark: '#9CA6B2',
    unpolishedTint: '#B4BCC6',
  },
  {
    id: 'laton',
    name: 'Latón',
    shortName: 'Latón (Cu-Zn)',
    nominalHV: 110,
    rangeHV: [95, 128],
    thicknessMm: 12,
    description:
      'Aleación cobre-zinc de dureza moderada y buena maquinabilidad; acabado dorado especular tras el pulido.',
    surfaceBase: '#D7BC76',
    surfaceHighlight: '#F2E2AF',
    surfaceDark: '#997E3B',
    unpolishedTint: '#B1995B',
  },
  {
    id: 'acero-suave',
    name: 'Acero al carbono suave',
    shortName: 'Acero al carbono suave',
    nominalHV: 180,
    rangeHV: [160, 205],
    thicknessMm: 12,
    description:
      'Acero estructural ferrítico-perlítico de uso general. Referencia estándar en laboratorios mecánicos.',
    surfaceBase: '#B6BFC9',
    surfaceHighlight: '#DCE3EB',
    surfaceDark: '#737F8D',
    unpolishedTint: '#8F98A3',
  },
  {
    id: 'acero-templado',
    name: 'Acero templado',
    shortName: 'Acero templado',
    nominalHV: 650,
    rangeHV: [590, 710],
    thicknessMm: 12,
    description:
      'Microestructura martensítica de muy alta dureza. Genera huellas muy pequeñas que exigen aumento 40x.',
    surfaceBase: '#8D98A6',
    surfaceHighlight: '#C0C9D4',
    surfaceDark: '#4D5766',
    unpolishedTint: '#6F7987',
  },
  {
    id: 'lamina-inoxidable',
    name: 'Lámina delgada de acero inoxidable',
    shortName: 'Lámina acero inox.',
    nominalHV: 250,
    rangeHV: [225, 280],
    isThinSheet: true,
    thicknessMm: 0.8,
    description:
      'Espesor reducido (0.8 mm). El ensayo Vickers permite evaluar láminas delgadas sin perforarlas gracias a su huella microscópica.',
    surfaceBase: '#CFD7E0',
    surfaceHighlight: '#F3F6FA',
    surfaceDark: '#8793A2',
    unpolishedTint: '#A4AEBA',
  },
];

export interface ChallengeDefinition {
  id: ChallengeId;
  shortTitle: string;
  title: string;
  summary: string;
  fixedLoadKp?: number;
  fixedD1?: number;
  fixedD2?: number;
  requiresFullProcedure: boolean;
}

export const CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'challenge1',
    shortTitle: 'Reto 1',
    title: 'Diagonales iguales',
    summary:
      'Carga fija de 40 kp con huella simétrica (d₁ = 0.320 mm, d₂ = 0.320 mm). Mide en el microscopio, calcula HV y redacta la notación normalizada.',
    fixedLoadKp: 40,
    fixedD1: 0.32,
    fixedD2: 0.32,
    requiresFullProcedure: false,
  },
  {
    id: 'challenge2',
    shortTitle: 'Reto 2',
    title: 'Diagonales desiguales',
    summary:
      'Carga fija de 25 kp con huella ligeramente asimétrica (d₁ = 0.280 mm, d₂ = 0.300 mm). Obtén la media aritmética, calcula HV y su expresión normalizada.',
    fixedLoadKp: 25,
    fixedD1: 0.28,
    fixedD2: 0.3,
    requiresFullProcedure: false,
  },
  {
    id: 'challenge3',
    shortTitle: 'Reto 3',
    title: 'Material desconocido',
    summary:
      'Probeta sin identificar y carga asignada al azar. Pule la superficie, aplica la carga, mide las diagonales, calcula HV e identifica el material.',
    requiresFullProcedure: true,
  },
];

export function getMaterialById(id: string): MaterialSpec {
  return MATERIALS.find((m) => m.id === id) ?? MATERIALS[2];
}

export function calculateIdealDiagonal(loadKp: number, nominalHv: number): number {
  return Math.sqrt((VICKERS_CONSTANT * loadKp) / nominalHv);
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function generateIndentation(
  material: MaterialSpec,
  loadKp: number,
  wasPolished: boolean
): IndentationData {
  // Base ideal diagonal from inverse Vickers formula
  const dBase = calculateIdealDiagonal(loadKp, material.nominalHV);

  // Realistic ±2% material/surface diagonal variation
  const variationFactor = 1 + (Math.random() * 0.04 - 0.02);
  const dTarget = dBase * variationFactor;

  // Asymmetry between d1 and d2: 0.005 mm to 0.015 mm
  // Ensure asymmetry stays physically sensible for very tiny indentations
  const rawDiff = 0.005 + Math.random() * 0.01;
  const maxSafeDiff = Math.max(0.005, dTarget * 0.08);
  const diff = Math.min(rawDiff, maxSafeDiff);
  const sign = Math.random() < 0.5 ? 1 : -1;

  const trueD1 = roundTo(Math.max(0.04, dTarget + (sign * diff) / 2), 3);
  const trueD2 = roundTo(Math.max(0.04, dTarget - (sign * diff) / 2), 3);
  const trueMeanD = roundTo((trueD1 + trueD2) / 2, 4);
  const trueHV = roundTo((VICKERS_CONSTANT * loadKp) / (trueMeanD * trueMeanD), 2);

  return {
    trueD1,
    trueD2,
    trueMeanD,
    trueHV,
    loadKp,
    materialId: material.id,
    wasPolished,
    noiseSeed: Math.floor(Math.random() * 100000),
  };
}

export function createFixedChallengeIndentation(
  loadKp: number,
  d1: number,
  d2: number,
  materialId: string
): IndentationData {
  const meanD = (d1 + d2) / 2;
  const hv = (VICKERS_CONSTANT * loadKp) / (meanD * meanD);
  return {
    trueD1: roundTo(d1, 3),
    trueD2: roundTo(d2, 3),
    trueMeanD: roundTo(meanD, 4),
    trueHV: roundTo(hv, 2),
    loadKp,
    materialId,
    wasPolished: true,
    noiseSeed: 4219,
  };
}

export function getInitialMicrometers(indentation: IndentationData, zoom: ZoomLevel): MicrometerPositions {
  const fieldWidth = zoom === 40 ? 0.8 : 3.2;
  // Place micrometers intentionally slightly offset from vertices so student must align them
  const halfField = fieldWidth / 2;
  const targetHalfX = indentation.trueD1 / 2;
  const targetHalfY = indentation.trueD2 / 2;

  const offset = Math.min(halfField * 0.18, Math.max(0.04, targetHalfX * 0.35));
  const clampedX = Math.min(halfField * 0.88, targetHalfX + offset);
  const clampedY = Math.min(halfField * 0.88, targetHalfY + offset * 0.85);

  return {
    leftX: roundTo(-clampedX, 3),
    rightX: roundTo(clampedX * 0.92, 3),
    topY: roundTo(-clampedY * 0.9, 3),
    bottomY: roundTo(clampedY, 3),
  };
}

export function getAlignedMicrometers(indentation: IndentationData): MicrometerPositions {
  return {
    leftX: roundTo(-indentation.trueD1 / 2, 3),
    rightX: roundTo(indentation.trueD1 / 2, 3),
    topY: roundTo(-indentation.trueD2 / 2, 3),
    bottomY: roundTo(indentation.trueD2 / 2, 3),
  };
}

export function parseLocalizedNumber(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return NaN;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : NaN;
}

export function formatNotation(hvValue: number, loadKp: number): string {
  return `${Math.round(hvValue)} HV ${loadKp}`;
}

export function validateManualCalculation(params: {
  measuredD1: number;
  measuredD2: number;
  indentation: IndentationData;
  inputMeanD: string;
  inputHV: string;
  inputNotation: string;
  requireMaterialGuess?: boolean;
  selectedMaterialGuessId?: string;
  isExactChallenge?: boolean;
}): ValidationReport {
  const {
    measuredD1,
    measuredD2,
    indentation,
    inputMeanD,
    inputHV,
    inputNotation,
    requireMaterialGuess,
    selectedMaterialGuessId,
    isExactChallenge,
  } = params;

  const items: ValidationFeedbackItem[] = [];

  // 1. Check optical alignment accuracy
  const opticalTolerance = isExactChallenge
    ? 0.008
    : Math.max(0.015, indentation.trueMeanD * 0.035);

  const errD1 = Math.abs(measuredD1 - indentation.trueD1);
  const errD2 = Math.abs(measuredD2 - indentation.trueD2);
  const opticalOk = errD1 <= opticalTolerance && errD2 <= opticalTolerance;

  if (opticalOk) {
    items.push({
      field: 'optical',
      label: 'Alineación óptica',
      ok: true,
      message: `Lectura óptica precisa (d₁ = ${measuredD1.toFixed(3)} mm, d₂ = ${measuredD2.toFixed(3)} mm).`,
    });
  } else {
    items.push({
      field: 'optical',
      label: 'Alineación óptica',
      ok: false,
      message: `Las líneas del micrómetro se desvían de los vértices de la huella (desviación: Δd₁ = ${errD1.toFixed(3)} mm, Δd₂ = ${errD2.toFixed(3)} mm). Reajusta los micrómetros en el microscopio.`,
    });
  }

  // Use measured values for checking the student's arithmetic (or exact values if optical is right)
  const calcD1 = opticalOk && isExactChallenge ? indentation.trueD1 : measuredD1;
  const calcD2 = opticalOk && isExactChallenge ? indentation.trueD2 : measuredD2;
  const expectedMeanD = (calcD1 + calcD2) / 2;
  const expectedHV = (VICKERS_CONSTANT * indentation.loadKp) / (expectedMeanD * expectedMeanD);
  const expectedRoundedHV = Math.round(expectedHV);
  const expectedNotation = `${expectedRoundedHV} HV ${indentation.loadKp}`;

  // 2. Check Mean Diagonal d = (d1 + d2) / 2
  const userMeanD = parseLocalizedNumber(inputMeanD);
  const meanTol = Math.max(0.003, expectedMeanD * 0.02);
  let meanOk = false;
  let meanMsg = '';

  if (Number.isNaN(userMeanD)) {
    meanMsg = 'Ingresa un valor numérico para la media aritmética d en mm.';
  } else if (Math.abs(userMeanD - expectedMeanD) <= meanTol) {
    meanOk = true;
    meanMsg = `Correcto: d = (${calcD1.toFixed(3)} + ${calcD2.toFixed(3)}) / 2 = ${expectedMeanD.toFixed(3)} mm.`;
  } else if (Math.abs(userMeanD - (calcD1 + calcD2)) <= meanTol * 2) {
    meanMsg = `Error en el promedio: sumaste d₁ + d₂ (${(calcD1 + calcD2).toFixed(3)} mm) pero olvidaste dividir entre 2.`;
  } else {
    meanMsg = `Error en el promedio aritmético: con d₁ = ${calcD1.toFixed(3)} mm y d₂ = ${calcD2.toFixed(3)} mm, el promedio debe ser cercano a ${expectedMeanD.toFixed(3)} mm.`;
  }
  items.push({ field: 'meanD', label: 'Media aritmética (d)', ok: meanOk, message: meanMsg });

  // 3. Check Vickers Hardness HV = (1.854 * F) / d^2
  const userHV = parseLocalizedNumber(inputHV);
  const hvTol = Math.max(1.5, expectedHV * 0.02);
  let hvOk = false;
  let hvMsg = '';

  const forgotSquareHV = (VICKERS_CONSTANT * indentation.loadKp) / expectedMeanD;
  const invertedRatio = (expectedMeanD * expectedMeanD) / (VICKERS_CONSTANT * indentation.loadKp);
  const forgotConstant = indentation.loadKp / (expectedMeanD * expectedMeanD);

  if (Number.isNaN(userHV)) {
    hvMsg = 'Ingresa un valor numérico para la dureza HV en kp/mm².';
  } else if (Math.abs(userHV - expectedHV) <= hvTol) {
    hvOk = true;
    hvMsg = `Correcto: HV = (1.854 × ${indentation.loadKp}) / ${expectedMeanD.toFixed(3)}² = ${expectedHV.toFixed(2)} kp/mm².`;
  } else if (Math.abs(userHV - forgotSquareHV) <= Math.max(2, forgotSquareHV * 0.04)) {
    hvMsg = `Error al elevar al cuadrado: dividiste entre d en lugar de d². Recuerda que HV = (1.854 × F) / d².`;
  } else if (Math.abs(userHV - forgotConstant) <= Math.max(2, forgotConstant * 0.04)) {
    hvMsg = `Error en la constante geométrica: faltó multiplicar por 1.854 (factor 2·sen(68°) de la pirámide de 136°).`;
  } else if (Math.abs(userHV - invertedRatio) <= Math.max(0.05, invertedRatio * 0.1)) {
    hvMsg = `Error en la fórmula: invertiste numerador y denominador. La carga F multiplica en el numerador y d² divide.`;
  } else {
    hvMsg = `Error en el cálculo de HV: verifica la operación (1.854 × ${indentation.loadKp}) / (${expectedMeanD.toFixed(3)})² ≈ ${expectedHV.toFixed(2)} kp/mm².`;
  }
  items.push({ field: 'hv', label: 'Dureza Vickers (HV)', ok: hvOk, message: hvMsg });

  // 4. Check Normalized Notation: e.g. "724 HV 40"
  const rawNot = inputNotation.trim().replace(/\s+/g, ' ');
  let notationOk = false;
  let notationMsg = '';

  const exactMatch = /^(\d+(?:[.,]\d+)?)\s*HV\s*(\d+(?:[.,]\d+)?)$/i.exec(rawNot);
  const reverseMatch = /^HV\s*(\d+(?:[.,]\d+)?)\s*(\d+(?:[.,]\d+)?)$/i.exec(rawNot);

  if (!rawNot) {
    notationMsg = `Ingresa la notación normalizada ISO 6507, por ejemplo: ${expectedNotation}.`;
  } else if (reverseMatch) {
    notationMsg = `Error en el orden de la notación: el número de dureza va primero, seguido de "HV" y la carga (ejemplo: ${expectedNotation}).`;
  } else if (!exactMatch) {
    notationMsg = `Error de formato: la norma exige "[Entero] HV [Carga]", sin unidades ni símbolos extra (ejemplo: ${expectedNotation}).`;
  } else {
    const hvStr = exactMatch[1];
    const loadStr = exactMatch[2];
    const hasDecimalInHV = hvStr.includes('.') || hvStr.includes(',');
    const parsedNotHV = parseLocalizedNumber(hvStr);
    const parsedNotLoad = parseLocalizedNumber(loadStr);
    const notTol = isExactChallenge ? 1 : Math.max(2, Math.round(expectedRoundedHV * 0.02));

    if (hasDecimalInHV) {
      notationMsg = `Error de redondeo: en la notación normalizada la dureza HV debe escribirse como número entero redondeado sin decimales (${expectedRoundedHV} HV ${indentation.loadKp}).`;
    } else if (parsedNotLoad !== indentation.loadKp) {
      notationMsg = `Error en la carga de la notación: aplicaste F = ${indentation.loadKp} kp, pero escribiste ${loadStr}. Debe terminar en "${indentation.loadKp}".`;
    } else if (Math.abs(parsedNotHV - expectedRoundedHV) > notTol) {
      notationMsg = `Error en el valor entero redondeado: ${expectedHV.toFixed(2)} se redondea a ${expectedRoundedHV}, por lo que la notación es "${expectedNotation}".`;
    } else if (!rawNot.includes('HV')) {
      notationMsg = `Usa letras mayúsculas para "HV" según norma ISO 6507 (ejemplo: ${expectedNotation}).`;
    } else {
      notationOk = true;
      notationMsg = `Notación normalizada válida: ${parsedNotHV} HV ${parsedNotLoad}.`;
    }
  }
  items.push({ field: 'notation', label: 'Notación normalizada', ok: notationOk, message: notationMsg });

  // 5. Optional Unknown Material Identification (Reto 3)
  if (requireMaterialGuess) {
    const actualMaterial = getMaterialById(indentation.materialId);
    const matOk = selectedMaterialGuessId === indentation.materialId;
    items.push({
      field: 'material',
      label: 'Identificación de material',
      ok: matOk,
      message: matOk
        ? `Material identificado correctamente: ${actualMaterial.name} (rango típico ${actualMaterial.rangeHV[0]}–${actualMaterial.rangeHV[1]} HV).`
        : selectedMaterialGuessId
        ? `El material seleccionado no corresponde a una dureza de ~${expectedRoundedHV} HV. Compara tu valor calculado con la tabla de referencia.`
        : 'Selecciona qué material de la tabla de referencia corresponde a la dureza obtenida.',
    });
  }

  return {
    allPassed: items.every((i) => i.ok),
    items,
    expectedMeanD: roundTo(expectedMeanD, 3),
    expectedHV: roundTo(expectedHV, 2),
    expectedNotation,
  };
}

export function exportHistoryToCSV(records: MeasurementRecord[]): void {
  const headers = [
    'N°',
    'Fecha y Hora',
    'Modo / Caso',
    'Material',
    'Carga F (kp)',
    'd1 (mm)',
    'd2 (mm)',
    'Media d (mm)',
    'Dureza HV (kp/mm2)',
    'Notación Normalizada',
    'Superficie Pulida',
    'Verificado',
  ];

  const rows = records.map((r, idx) => [
    String(idx + 1),
    `"${r.timestamp}"`,
    `"${r.modeLabel}"`,
    `"${r.materialName}"`,
    String(r.loadKp),
    r.d1.toFixed(3),
    r.d2.toFixed(3),
    r.meanD.toFixed(3),
    r.hvValue.toFixed(2),
    `"${r.notation}"`,
    r.wasPolished ? 'Sí' : 'No (sin pulir)',
    r.verified ? 'Correcto' : 'Registrado',
  ]);

  const csvContent =
    '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `informe_dureza_vickers_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

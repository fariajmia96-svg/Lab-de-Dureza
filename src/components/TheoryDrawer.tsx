import { X } from 'lucide-react';
import { MATERIALS } from '../types/vickers';

interface TheoryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function TheoryDrawer({ open, onClose }: TheoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theory-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-950 h-full overflow-y-auto border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
          <div>
            <h2
              id="theory-drawer-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Teoría Rápida: Ensayo de Dureza Vickers
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Norma ISO 6507 / ASTM E92 · Método de penetración piramidal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de teoría"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 space-y-8 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {/* 1. Diagrama geométrico de la pirámide de 136° */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              1. Geometría del Indentador de Diamante (136°)
            </h3>
            <p>
              El penetrador Vickers es una <strong>pirámide regular de diamante de base cuadrada</strong>{' '}
              cuyas caras opuestas forman un ángulo exacto de <strong>136°</strong> (elegido para mantener
              la equivalencia geométrica con la relación ideal diámetro de huella/bola <em>d/D = 0.375</em>{' '}
              del ensayo Brinell).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Side Profile SVG */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-900/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Perfil lateral de penetración
                </p>
                <svg viewBox="0 0 260 155" className="w-full h-auto" aria-label="Diagrama de perfil de la pirámide Vickers de 136 grados">
                  {/* Force Arrow */}
                  <line x1="130" y1="8" x2="130" y2="34" stroke="#0284C7" strokeWidth="2.5" />
                  <polygon points="130,38 125,29 135,29" fill="#0284C7" />
                  <text x="140" y="25" className="fill-sky-600 dark:fill-sky-400 text-[13px] font-mono font-semibold">
                    F (kp)
                  </text>

                  {/* Indenter Shank */}
                  <rect
                    x="114"
                    y="42"
                    width="32"
                    height="24"
                    className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400"
                    strokeWidth="1.2"
                  />
                  {/* Diamond Pyramid 136° */}
                  <polygon
                    points="66,94 130,120 194,94 146,66 114,66"
                    className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-600 dark:stroke-sky-400"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  {/* Internal facet edge */}
                  <line
                    x1="130"
                    y1="66"
                    x2="130"
                    y2="120"
                    className="stroke-sky-600/50 dark:stroke-sky-400/50"
                    strokeWidth="1"
                    strokeDasharray="3 2"
                  />

                  {/* Specimen block */}
                  <path
                    d="M 20,104 L 91,104 L 130,120 L 169,104 L 240,104 L 240,145 L 20,145 Z"
                    className="fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-600"
                    strokeWidth="1.5"
                  />

                  {/* Angle 136° arc */}
                  <path
                    d="M 103,109 A 29 29 0 0 1 157,109"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="1.8"
                  />
                  <text
                    x="130"
                    y="98"
                    textAnchor="middle"
                    className="fill-amber-600 dark:fill-amber-400 text-[12px] font-mono font-semibold"
                  >
                    136°
                  </text>

                  {/* Depth indicator h ≈ d/7 */}
                  <line x1="176" y1="104" x2="215" y2="104" stroke="#64748B" strokeWidth="1" strokeDasharray="2 2" />
                  <line x1="130" y1="120" x2="215" y2="120" stroke="#64748B" strokeWidth="1" strokeDasharray="2 2" />
                  <line x1="208" y1="104" x2="208" y2="120" stroke="#64748B" strokeWidth="1.2" />
                  <text x="214" y="116" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
                    h ≈ d/7
                  </text>
                </svg>
              </div>

              {/* Plan View SVG */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-900/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Vista superior de la huella (Microscopio)
                </p>
                <svg viewBox="0 0 260 155" className="w-full h-auto" aria-label="Vista en planta de la huella romboidal con diagonales d1 y d2">
                  {/* Specimen background */}
                  <rect
                    x="30"
                    y="16"
                    width="200"
                    height="122"
                    rx="4"
                    className="fill-slate-200/80 dark:fill-slate-800/80 stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1.2"
                  />
                  {/* Rhombus indentation */}
                  <polygon
                    points="130,32 184,77 130,122 76,77"
                    className="fill-slate-700/80 dark:fill-slate-950 stroke-slate-900 dark:stroke-slate-300"
                    strokeWidth="1.5"
                  />
                  {/* 4 pyramid facet lines */}
                  <line x1="130" y1="32" x2="130" y2="122" stroke="#F59E0B" strokeWidth="1.6" strokeDasharray="4 2" />
                  <line x1="76" y1="77" x2="184" y2="77" stroke="#0284C7" strokeWidth="1.6" strokeDasharray="4 2" />

                  {/* d1 dimension callout */}
                  <line x1="76" y1="77" x2="76" y2="134" stroke="#0284C7" strokeWidth="1" strokeOpacity="0.6" />
                  <line x1="184" y1="77" x2="184" y2="134" stroke="#0284C7" strokeWidth="1" strokeOpacity="0.6" />
                  <line x1="76" y1="130" x2="184" y2="130" stroke="#0284C7" strokeWidth="1.4" />
                  <text x="130" y="147" textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[12px] font-mono font-semibold">
                    d₁ (diagonal horizontal)
                  </text>

                  {/* d2 dimension callout */}
                  <line x1="130" y1="32" x2="210" y2="32" stroke="#D97706" strokeWidth="1" strokeOpacity="0.6" />
                  <line x1="130" y1="122" x2="210" y2="122" stroke="#D97706" strokeWidth="1" strokeOpacity="0.6" />
                  <line x1="205" y1="32" x2="205" y2="122" stroke="#D97706" strokeWidth="1.4" />
                  <text x="212" y="81" className="fill-amber-600 dark:fill-amber-400 text-[12px] font-mono font-semibold">
                    d₂
                  </text>
                </svg>
              </div>
            </div>
          </section>

          {/* 2. Ecuación y Notación Normalizada */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              2. Fórmula de Cálculo y Expresión Normalizada
            </h3>
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-900/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="font-mono text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  HV = (1.854 × F) / d²
                </div>
                <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  donde d = (d₁ + d₂) / 2
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">F</span>: Carga aplicada en kp (kgf), de 5 a 125 kp.
                </div>
                <div>
                  <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">d</span>: Media aritmética de las diagonales en mm.
                </div>
                <div>
                  <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">1.854</span>: Constante geométrica 2·sen(136°/2).
                </div>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Anatomía de la expresión normalizada (ISO 6507)
              </p>
              <div className="flex items-baseline gap-2 font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                <span className="text-sky-600 dark:text-sky-400">724</span>
                <span>HV</span>
                <span className="text-amber-600 dark:text-amber-400">40</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                <strong className="text-sky-700 dark:text-sky-400">724</strong> = valor HV redondeado al número entero ·{' '}
                <strong className="text-slate-800 dark:text-slate-200">HV</strong> = escala Vickers ·{' '}
                <strong className="text-amber-700 dark:text-amber-400">40</strong> = carga aplicada en kp (para tiempo estándar de 10–15 s).
              </p>
            </div>
          </section>

          {/* 3. Tabla de Referencia de Materiales del Laboratorio */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              3. Tabla de Referencia de Probetas del Laboratorio
            </h3>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-semibold">Material</th>
                    <th className="py-2.5 px-3 font-semibold text-right">HV Nominal</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Rango Típico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {MATERIALS.map((mat) => (
                    <tr key={mat.id} className="bg-white dark:bg-slate-950">
                      <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                        {mat.name}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                        ~{mat.nominalHV} HV
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-500 dark:text-slate-400">
                        {mat.rangeHV[0]} – {mat.rangeHV[1]} HV
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Comparativa Vickers vs Brinell vs Rockwell */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              4. Comparativa: Vickers vs. Brinell vs. Rockwell
            </h3>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-semibold">Criterio</th>
                    <th className="py-2.5 px-3 font-semibold text-sky-700 dark:text-sky-400">Vickers (HV)</th>
                    <th className="py-2.5 px-3 font-semibold">Brinell (HB)</th>
                    <th className="py-2.5 px-3 font-semibold">Rockwell (HR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">Indentador</td>
                    <td className="py-2.5 px-3">Pirámide de diamante (136°)</td>
                    <td className="py-2.5 px-3">Esfera de acero o carburo</td>
                    <td className="py-2.5 px-3">Cono de diamante (120°) o bola</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">Escala y rango</td>
                    <td className="py-2.5 px-3">Escala continua única (desde metales muy blandos hasta cerámicos)</td>
                    <td className="py-2.5 px-3">Limitado en aceros muy duros (&gt; 450 HB)</td>
                    <td className="py-2.5 px-3">Múltiples escalas discontinuas (HRA, HRB, HRC)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">Láminas delgadas</td>
                    <td className="py-2.5 px-3 font-medium text-emerald-700 dark:text-emerald-400">Excelente (cargas bajas y huella mínima)</td>
                    <td className="py-2.5 px-3">No apto (huella grande y profunda)</td>
                    <td className="py-2.5 px-3">Solo en escala superficial (HRN/HRT)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">Preparación superficial</td>
                    <td className="py-2.5 px-3 font-medium text-amber-700 dark:text-amber-400">Muy exigente (pulido especular)</td>
                    <td className="py-2.5 px-3">Moderada (desbaste fino)</td>
                    <td className="py-2.5 px-3">Baja (rápido en planta)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">Velocidad de ensayo</td>
                    <td className="py-2.5 px-3">Lenta (lectura óptica de diagonales)</td>
                    <td className="py-2.5 px-3">Lenta (lectura óptica del diámetro)</td>
                    <td className="py-2.5 px-3">Muy rápida (lectura directa en carátula)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">Ventaja clave</td>
                    <td className="py-2.5 px-3">Alta precisión e independencia de la carga</td>
                    <td className="py-2.5 px-3">Promedia microestructuras heterogéneas</td>
                    <td className="py-2.5 px-3">Ideal para control de calidad en serie</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

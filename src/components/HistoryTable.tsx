import { Download, Trash2 } from 'lucide-react';
import { MeasurementRecord, exportHistoryToCSV } from '../types/vickers';

interface HistoryTableProps {
  records: MeasurementRecord[];
  onClearHistory: () => void;
}

export function HistoryTable({ records, onClearHistory }: HistoryTableProps) {
  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            Historial de Mediciones
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {records.length === 0
              ? 'Aún no hay ensayos registrados en esta sesión.'
              : `${records.length} ${records.length === 1 ? 'ensayo registrado' : 'ensayos registrados'} · Listo para exportar como informe CSV`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {records.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar
            </button>
          )}
          <button
            type="button"
            disabled={records.length === 0}
            onClick={() => exportHistoryToCSV(records)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      {records.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 font-semibold">#</th>
                <th className="py-2.5 px-4 font-semibold">Modo / Caso</th>
                <th className="py-2.5 px-4 font-semibold">Material</th>
                <th className="py-2.5 px-4 font-semibold text-right">Carga F</th>
                <th className="py-2.5 px-4 font-semibold text-right">d₁ (mm)</th>
                <th className="py-2.5 px-4 font-semibold text-right">d₂ (mm)</th>
                <th className="py-2.5 px-4 font-semibold text-right">Media d</th>
                <th className="py-2.5 px-4 font-semibold text-right">HV (kp/mm²)</th>
                <th className="py-2.5 px-4 font-semibold">Notación ISO</th>
                <th className="py-2.5 px-4 font-semibold">Superficie</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {records.map((rec, index) => (
                <tr
                  key={rec.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {records.length - index}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {rec.modeLabel}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {rec.materialName}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-800 dark:text-slate-200">
                    {rec.loadKp} kp
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-700 dark:text-slate-300">
                    {rec.d1.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-700 dark:text-slate-300">
                    {rec.d2.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100 font-medium">
                    {rec.meanD.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100 font-semibold">
                    {rec.hvValue.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                    {rec.notation}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-slate-600 dark:text-slate-400">
                    {rec.wasPolished ? 'Pulida' : 'Sin pulir'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-6 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Completa un ensayo en Modo Libre, Durómetro Digital o Retos de Práctica para registrar tus
          mediciones aquí y exportarlas a CSV.
        </div>
      )}
    </section>
  );
}

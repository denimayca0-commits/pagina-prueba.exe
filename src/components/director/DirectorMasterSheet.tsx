import { useState } from 'react';
import { Download } from 'lucide-react';
import type { AcademicDatabase, PeriodSelection } from '../../types/academic';
import { downloadCsvFile } from '../../utils/files';
import {
  BIMESTRE_IDS,
  buildMasterSheetCsv,
  calculateAnnualGrade,
  calculateBimestreGrade,
  calculateStudentAnnualAverage,
  calculateStudentBimestreAverage,
  PASSING_GRADE,
} from '../../utils/grades';

interface DirectorMasterSheetProps {
  db: AcademicDatabase;
  initialPeriod: PeriodSelection;
}

export function DirectorMasterSheet({ db, initialPeriod }: DirectorMasterSheetProps) {
  const [period, setPeriod] = useState<PeriodSelection>(initialPeriod);

  const handleExportMasterCsv = () => {
    const csv = buildMasterSheetCsv(db, period);
    const label = period === 'ANUAL' ? 'Sabana_Consolidado_Anual' : `Sabana_${period}`;
    downloadCsvFile(label, csv);
  };

  return (
    <div className="space-y-5">
      {/* Selector de período y exportación */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-1 rounded bg-[#F1F3F6] p-1" role="tablist" aria-label="Período de sábana consolidada">
          {BIMESTRE_IDS.map((b) => (
            <button
              key={b}
              type="button"
              role="tab"
              aria-selected={period === b}
              onClick={() => setPeriod(b)}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                period === b
                  ? 'bg-[#10243E] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {b} · {db.bimestres[b].roman} Bim.
            </button>
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={period === 'ANUAL'}
            onClick={() => setPeriod('ANUAL')}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              period === 'ANUAL'
                ? 'bg-[#10243E] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consolidado Anual (I–IV)
          </button>
        </div>

        <button
          type="button"
          onClick={handleExportMasterCsv}
          className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Exportar Sábana CSV
        </button>
      </div>

      {/* Leyenda de códigos */}
      <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-2.5 text-xs text-slate-600">
        <span className="font-semibold text-[#10243E]">Referencias de columnas: </span>
        {db.courses.map((c, i) => (
          <span key={c.id}>
            <strong className="font-mono-tabular text-slate-800">{c.code}</strong> {c.name}
            {i < db.courses.length - 1 ? ' · ' : ''}
          </span>
        ))}
      </div>

      {/* Sábana consolidada compacta */}
      <section className="overflow-x-auto rounded-md border border-[#DCE1E8] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-[#10243E]">
              <th className="px-3 py-2.5">Carné</th>
              <th className="px-3 py-2.5">Estudiante</th>
              {db.courses.map((course) => (
                <th
                  key={course.id}
                  title={course.name}
                  className="px-2.5 py-2.5 text-right font-mono-tabular whitespace-nowrap"
                >
                  {course.code}
                </th>
              ))}
              <th className="px-3 py-2.5 text-right whitespace-nowrap">Prom.</th>
              <th className="px-3 py-2.5 text-right whitespace-nowrap">Reprob.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF1F5]">
            {db.students.map((student) => {
              let failed = 0;
              const scores = db.courses.map((course) => {
                if (period === 'ANUAL') {
                  const ann = calculateAnnualGrade(db, student.id, course.id);
                  if (!ann.approved) failed += 1;
                  return { id: course.id, score: ann.annualAverage, approved: ann.approved };
                }
                const g = calculateBimestreGrade(
                  db.assignments,
                  db.submissions,
                  db.gradeEntries,
                  student.id,
                  course.id,
                  period
                );
                if (!g.approved) failed += 1;
                return { id: course.id, score: g.total, approved: g.approved };
              });

              const avg =
                period === 'ANUAL'
                  ? calculateStudentAnnualAverage(db, student.id)
                  : calculateStudentBimestreAverage(db, student.id, period);

              return (
                <tr key={student.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-3 py-2.5 font-mono-tabular text-xs text-slate-500 whitespace-nowrap">
                    {student.carnet}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-900">
                    {student.fullName}
                  </td>
                  {scores.map((cell) => (
                    <td
                      key={cell.id}
                      className={`px-2.5 py-2.5 text-right font-mono-tabular ${
                        cell.approved ? 'text-slate-800' : 'font-bold text-[#B91C1C]'
                      }`}
                    >
                      {cell.score}
                    </td>
                  ))}
                  <td
                    className={`px-3 py-2.5 text-right font-mono-tabular font-bold ${
                      avg >= PASSING_GRADE ? 'text-[#10243E]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {avg.toFixed(1)}
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono-tabular font-semibold ${
                      failed > 0 ? 'text-[#B91C1C]' : 'text-[#157347]'
                    }`}
                  >
                    {failed}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

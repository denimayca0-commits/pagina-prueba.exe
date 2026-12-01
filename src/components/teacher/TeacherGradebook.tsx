import { useState } from 'react';
import { Download, Lock } from 'lucide-react';
import type { AcademicDatabase, BimestreId, Course, PeriodSelection } from '../../types/academic';
import { downloadCsvFile } from '../../utils/files';
import {
  BIMESTRE_IDS,
  buildCourseGradesCsv,
  calculateAnnualGrade,
  calculateBimestreGrade,
  MAX_EXAM,
  MAX_ZONE,
  PASSING_GRADE,
} from '../../utils/grades';

interface TeacherGradebookProps {
  db: AcademicDatabase;
  assignedCourses: Course[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  bimestre: BimestreId;
  onUpdateGradeEntry: (payload: {
    studentId: string;
    courseId: string;
    bimestre: BimestreId;
    classZone?: number;
    examScore?: number;
  }) => Promise<void>;
}

export function TeacherGradebook({
  db,
  assignedCourses,
  selectedCourseId,
  onSelectCourse,
  bimestre,
  onUpdateGradeEntry,
}: TeacherGradebookProps) {
  const [viewMode, setViewMode] = useState<PeriodSelection>(bimestre);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeCourse =
    assignedCourses.find((c) => c.id === selectedCourseId) ?? assignedCourses[0];
  if (!activeCourse) return null;

  const isAnnual = viewMode === 'ANUAL';
  const activeBimestre: BimestreId = isAnnual ? bimestre : viewMode;
  const bimestreControl = db.bimestres[activeBimestre];
  const isLocked = !bimestreControl.isOpen;

  const handleNumberUpdate = async (
    studentId: string,
    field: 'classZone' | 'examScore',
    rawValue: string
  ) => {
    setErrorMsg(null);
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    if (Number.isNaN(parsed)) return;

    try {
      await onUpdateGradeEntry({
        studentId,
        courseId: activeCourse.id,
        bimestre: activeBimestre,
        [field]: parsed,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo actualizar la calificación.');
    }
  };

  const handleExportCsv = () => {
    const csv = buildCourseGradesCsv(db, activeCourse, activeBimestre);
    downloadCsvFile(`Cuadro_${activeCourse.code}_${activeBimestre}`, csv);
  };

  const courseAverage =
    db.students.reduce((sum, st) => {
      if (isAnnual) {
        return sum + calculateAnnualGrade(db, st.id, activeCourse.id).annualAverage;
      }
      return (
        sum +
        calculateBimestreGrade(
          db.assignments,
          db.submissions,
          db.gradeEntries,
          st.id,
          activeCourse.id,
          activeBimestre
        ).total
      );
    }, 0) / (db.students.length || 1);

  return (
    <div className="space-y-5">
      {/* Barra superior de control */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="gb-course" className="text-xs font-semibold text-slate-700">
            Asignatura:
          </label>
          <select
            id="gb-course"
            value={activeCourse.id}
            onChange={(e) => onSelectCourse(e.target.value)}
            className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-sm font-medium text-[#10243E]"
          >
            {assignedCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1 rounded bg-[#F1F3F6] p-1" role="tablist" aria-label="Período del cuadro de calificaciones">
            {BIMESTRE_IDS.map((b) => (
              <button
                key={b}
                type="button"
                role="tab"
                aria-selected={viewMode === b}
                onClick={() => setViewMode(b)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === b
                    ? 'bg-[#10243E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {b}
              </button>
            ))}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ANUAL'}
              onClick={() => setViewMode('ANUAL')}
              className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'ANUAL'
                  ? 'bg-[#10243E] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Anual (I–IV)
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Exportar CSV ({activeBimestre})
        </button>
      </div>

      {!isAnnual && isLocked && (
        <div className="flex items-center gap-2.5 rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-sm text-[#6B1D2F]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            El {bimestreControl.label} se encuentra cerrado por Dirección y Registro Académico. Los campos de Zona en Clase y Evaluación Bimestral son de solo lectura.
          </span>
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-xs font-medium text-[#6B1D2F]">
          {errorMsg}
        </div>
      )}

      {/* Cuadro de notas multi-estudiante */}
      <section className="overflow-x-auto rounded-md border border-[#DCE1E8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE1E8] px-5 py-3">
          <div className="text-xs text-slate-600">
            <strong className="text-[#10243E]">{activeCourse.name}</strong> ·{' '}
            {isAnnual ? 'Consolidado Anual (I–IV)' : bimestreControl.label} · Zona máx. {MAX_ZONE} pts + Evaluación máx. {MAX_EXAM} pts · Aprobación ≥ {PASSING_GRADE} pts
          </div>
          <div className="text-xs text-slate-600">
            Promedio de sección:{' '}
            <strong className="font-mono-tabular text-[#10243E]">
              {courseAverage.toFixed(1)} pts
            </strong>
          </div>
        </div>

        {!isAnnual ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                <th className="px-3 py-2.5">Carné</th>
                <th className="px-3 py-2.5">Estudiante</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Tareas (Auto)</th>
                <th className="w-28 px-3 py-2.5 text-right whitespace-nowrap">Zona Clase</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Zona (70)</th>
                <th className="w-28 px-3 py-2.5 text-right whitespace-nowrap">Eval. (30)</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Total</th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F5]">
              {db.students.map((student) => {
                const g = calculateBimestreGrade(
                  db.assignments,
                  db.submissions,
                  db.gradeEntries,
                  student.id,
                  activeCourse.id,
                  activeBimestre
                );
                const maxClassZone = Math.max(0, MAX_ZONE - g.tasksZone);

                return (
                  <tr key={student.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2.5 font-mono-tabular text-xs text-slate-500 whitespace-nowrap">
                      {student.carnet}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {student.fullName}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                      {g.tasksZone}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={maxClassZone}
                        step="1"
                        disabled={isLocked}
                        aria-label={`Zona en clase de ${student.fullName}`}
                        value={g.effectiveClassZone}
                        onChange={(e) =>
                          handleNumberUpdate(student.id, 'classZone', e.target.value)
                        }
                        className="font-mono-tabular ml-auto block w-20 rounded border border-[#DCE1E8] bg-white px-2 py-1 text-right text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular font-medium text-slate-900">
                      {g.totalZone}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={MAX_EXAM}
                        step="1"
                        disabled={isLocked}
                        aria-label={`Evaluación bimestral de ${student.fullName}`}
                        value={g.examScore}
                        onChange={(e) =>
                          handleNumberUpdate(student.id, 'examScore', e.target.value)
                        }
                        className="font-mono-tabular ml-auto block w-20 rounded border border-[#DCE1E8] bg-white px-2 py-1 text-right text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
                      />
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono-tabular text-base font-bold ${
                        g.approved ? 'text-[#10243E]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {g.total}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-semibold whitespace-nowrap">
                      <span className={g.approved ? 'text-[#157347]' : 'text-[#B91C1C]'}>
                        {g.approved ? 'Aprobado' : 'Reprobado'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                <th className="px-3 py-2.5">Carné</th>
                <th className="px-3 py-2.5">Estudiante</th>
                <th className="px-3 py-2.5 text-right">I Bim.</th>
                <th className="px-3 py-2.5 text-right">II Bim.</th>
                <th className="px-3 py-2.5 text-right">III Bim.</th>
                <th className="px-3 py-2.5 text-right">IV Bim.</th>
                <th className="px-3 py-2.5 text-right">Anual</th>
                <th className="px-3 py-2.5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F5]">
              {db.students.map((student) => {
                const annual = calculateAnnualGrade(db, student.id, activeCourse.id);
                return (
                  <tr key={student.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2.5 font-mono-tabular text-xs text-slate-500 whitespace-nowrap">
                      {student.carnet}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {student.fullName}
                    </td>
                    {BIMESTRE_IDS.map((b) => {
                      const score = annual.byBimestre[b].total;
                      return (
                        <td
                          key={b}
                          className={`px-3 py-2.5 text-right font-mono-tabular ${
                            score < PASSING_GRADE ? 'font-semibold text-[#B91C1C]' : 'text-slate-700'
                          }`}
                        >
                          {score}
                        </td>
                      );
                    })}
                    <td
                      className={`px-3 py-2.5 text-right font-mono-tabular text-base font-bold ${
                        annual.approved ? 'text-[#10243E]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {annual.annualAverage}
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs font-semibold whitespace-nowrap">
                      <span className={annual.approved ? 'text-[#157347]' : 'text-[#B91C1C]'}>
                        {annual.approved ? 'Aprobado' : 'Reprobado'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

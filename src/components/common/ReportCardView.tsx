import { Printer, X } from 'lucide-react';
import { INSTITUTION_CONFIG } from '../../config/institutionConfig';
import type { AcademicDatabase, PeriodSelection, Student } from '../../types/academic';
import {
  BIMESTRE_IDS,
  calculateAnnualGrade,
  calculateBimestreGrade,
  calculateStudentAnnualAverage,
  calculateStudentBimestreAverage,
  PASSING_GRADE,
} from '../../utils/grades';
import { InstitutionCrest } from './InstitutionCrest';

interface ReportCardViewProps {
  db: AcademicDatabase;
  student: Student;
  period: PeriodSelection;
  onPeriodChange: (period: PeriodSelection) => void;
  onClose?: () => void;
}

export function ReportCardView({
  db,
  student,
  period,
  onPeriodChange,
  onClose,
}: ReportCardViewProps) {
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));
  const isAnnual = period === 'ANUAL';

  const generalAverage = isAnnual
    ? calculateStudentAnnualAverage(db, student.id)
    : calculateStudentBimestreAverage(db, student.id, period);

  const failedCount = db.courses.reduce((acc, course) => {
    if (isAnnual) {
      return acc + (calculateAnnualGrade(db, student.id, course.id).approved ? 0 : 1);
    }
    const g = calculateBimestreGrade(
      db.assignments,
      db.submissions,
      db.gradeEntries,
      student.id,
      course.id,
      period
    );
    return acc + (g.approved ? 0 : 1);
  }, 0);

  const periodTitle = isAnnual
    ? 'Consolidado Anual (Bimestres I – IV)'
    : `${db.bimestres[period].label} (${db.bimestres[period].dateRange})`;

  const todayFormatted = new Date().toLocaleDateString('es-GT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-4">
      {/* Barra de controles (oculta al imprimir) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-1 rounded bg-[#F1F3F6] p-1" role="tablist" aria-label="Período de boleta">
          {BIMESTRE_IDS.map((b) => (
            <button
              key={b}
              type="button"
              role="tab"
              aria-selected={period === b}
              onClick={() => onPeriodChange(b)}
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
            onClick={() => onPeriodChange('ANUAL')}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              period === 'ANUAL'
                ? 'bg-[#10243E] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consolidado Anual (I–IV)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded bg-[#10243E] px-4 py-2 text-sm font-medium text-white hover:bg-[#19355A] whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimir Boleta
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista de boleta"
              className="inline-flex items-center gap-1.5 rounded border border-[#DCE1E8] bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Cerrar
            </button>
          )}
        </div>
      </div>

      {/* Documento oficial imprimible */}
      <article className="print-document rounded-md border border-[#DCE1E8] bg-white p-6 sm:p-8">
        {/* Membrete institucional */}
        <header className="flex flex-col justify-between gap-4 border-b-2 border-[#10243E] pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <InstitutionCrest size="lg" variant="light" />
            <div>
              <p className="text-xs font-medium text-[#6B1D2F]">
                {INSTITUTION_CONFIG.levelAndCycle} · Código MINEDUC {INSTITUTION_CONFIG.mineducCode}
              </p>
              <h2 className="font-serif-institutional text-2xl font-bold text-[#10243E]">
                {INSTITUTION_CONFIG.name}
              </h2>
              <p className="text-xs text-slate-600">
                {INSTITUTION_CONFIG.address} · Tel. {INSTITUTION_CONFIG.secretaryPhone}
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-serif-institutional text-base font-bold text-[#10243E]">
              Boleta Oficial de Calificaciones
            </p>
            <p className="text-xs font-medium text-slate-600">
              Ciclo Lectivo {INSTITUTION_CONFIG.academicYear}
            </p>
            <p className="text-xs text-slate-500">{periodTitle}</p>
          </div>
        </header>

        {/* Datos del estudiante */}
        <section className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2.5 border-b border-[#DCE1E8] pb-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <span className="block text-xs text-slate-500">Estudiante</span>
            <span className="font-semibold text-slate-900">{student.fullName}</span>
          </div>
          <div>
            <span className="block text-xs text-slate-500">Carné Institucional</span>
            <span className="font-mono-tabular font-semibold text-slate-900">{student.carnet}</span>
          </div>
          <div>
            <span className="block text-xs text-slate-500">Estado de Solvencia</span>
            <span
              className={`font-semibold ${
                student.solvency === 'al_dia' ? 'text-[#157347]' : 'text-[#6B1D2F]'
              }`}
            >
              {student.solvency === 'al_dia' ? 'Al día' : 'Pendiente de tesorería'}
            </span>
          </div>
          <div className="sm:col-span-2">
            <span className="block text-xs text-slate-500">Grado y Sección</span>
            <span className="font-medium text-slate-800">
              {student.grade} · {student.section}
            </span>
          </div>
          <div className="sm:col-span-2">
            <span className="block text-xs text-slate-500">Encargado Registrado</span>
            <span className="font-medium text-slate-800">
              {student.guardianName} · {student.guardianPhone}
            </span>
          </div>
        </section>

        {/* Tabla de calificaciones */}
        <section className="mt-5 overflow-x-auto">
          {!isAnnual ? (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#10243E]/20 bg-[#F5F7FA] text-xs font-semibold text-[#10243E]">
                  <th className="px-3 py-2.5">Código</th>
                  <th className="px-3 py-2.5">Asignatura y Catedrático</th>
                  <th className="px-3 py-2.5 text-right">Tareas</th>
                  <th className="px-3 py-2.5 text-right">Zona Clase</th>
                  <th className="px-3 py-2.5 text-right">Zona (70)</th>
                  <th className="px-3 py-2.5 text-right">Eval. (30)</th>
                  <th className="px-3 py-2.5 text-right">Total (100)</th>
                  <th className="px-3 py-2.5 text-right">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0]">
                {db.courses.map((course) => {
                  const grade = calculateBimestreGrade(
                    db.assignments,
                    db.submissions,
                    db.gradeEntries,
                    student.id,
                    course.id,
                    period
                  );
                  const teacher = teacherMap.get(course.teacherId);
                  return (
                    <tr key={course.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-3 py-2.5 font-mono-tabular text-xs font-medium text-slate-600 whitespace-nowrap">
                        {course.code}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-900">{course.name}</div>
                        <div className="text-xs text-slate-500">{teacher?.fullName}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                        {grade.tasksZone}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                        {grade.effectiveClassZone}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular font-medium text-slate-900">
                        {grade.totalZone}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                        {grade.examScore}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono-tabular text-base font-semibold ${
                          grade.approved ? 'text-[#10243E]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {grade.total}
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs font-semibold whitespace-nowrap">
                        <span className={grade.approved ? 'text-[#157347]' : 'text-[#B91C1C]'}>
                          {grade.approved ? 'Aprobado' : 'Reprobado'}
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
                <tr className="border-b border-[#10243E]/20 bg-[#F5F7FA] text-xs font-semibold text-[#10243E]">
                  <th className="px-3 py-2.5">Código</th>
                  <th className="px-3 py-2.5">Asignatura</th>
                  <th className="px-3 py-2.5 text-right">I Bim.</th>
                  <th className="px-3 py-2.5 text-right">II Bim.</th>
                  <th className="px-3 py-2.5 text-right">III Bim.</th>
                  <th className="px-3 py-2.5 text-right">IV Bim.</th>
                  <th className="px-3 py-2.5 text-right">Promedio Anual</th>
                  <th className="px-3 py-2.5 text-right">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0]">
                {db.courses.map((course) => {
                  const annual = calculateAnnualGrade(db, student.id, course.id);
                  return (
                    <tr key={course.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-3 py-2.5 font-mono-tabular text-xs font-medium text-slate-600 whitespace-nowrap">
                        {course.code}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">{course.name}</td>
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
                        className={`px-3 py-2.5 text-right font-mono-tabular text-base font-semibold ${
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

        {/* Resumen normativo MINEDUC */}
        <section className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE1E8] pt-4 text-sm">
          <div className="text-xs text-slate-600">
            <p className="font-medium text-slate-800">
              Escala oficial MINEDUC Guatemala: 0 a 100 puntos · Nota mínima de aprobación: {PASSING_GRADE} puntos.
            </p>
            <p className="mt-0.5">
              Integración de nota bimestral: Zona acumulada (máx. 70 pts) + Evaluación bimestral (máx. 30 pts).
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <span className="block text-xs text-slate-500">Cursos reprobados</span>
              <span
                className={`font-mono-tabular text-base font-semibold ${
                  failedCount > 0 ? 'text-[#B91C1C]' : 'text-[#157347]'
                }`}
              >
                {failedCount} de {db.courses.length}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-xs text-slate-500">Promedio general</span>
              <span className="font-mono-tabular text-xl font-bold text-[#10243E]">
                {generalAverage.toFixed(1)}
              </span>
            </div>
          </div>
        </section>

        {/* Firmas oficiales */}
        <footer className="mt-10 grid grid-cols-1 gap-8 pt-4 sm:grid-cols-2">
          <div className="text-center">
            <div className="mx-auto w-60 border-b border-slate-400 pb-1" />
            <p className="mt-2 text-xs font-semibold text-slate-800">
              {INSTITUTION_CONFIG.directorName}
            </p>
            <p className="text-xs text-slate-500">{INSTITUTION_CONFIG.directorTitle}</p>
          </div>
          <div className="text-center">
            <div className="mx-auto w-60 border-b border-slate-400 pb-1" />
            <p className="mt-2 text-xs font-semibold text-slate-800">
              {INSTITUTION_CONFIG.secretaryName}
            </p>
            <p className="text-xs text-slate-500">{INSTITUTION_CONFIG.secretaryTitle}</p>
          </div>
          <div className="sm:col-span-2 text-center text-xs text-slate-500">
            Documento emitido en {INSTITUTION_CONFIG.country} el {todayFormatted}. Consultas en Secretaría: {INSTITUTION_CONFIG.secretaryPhone} ({INSTITUTION_CONFIG.secretaryHours}).
          </div>
        </footer>
      </article>
    </div>
  );
}

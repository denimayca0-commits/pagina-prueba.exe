import { AlertTriangle, FileText } from 'lucide-react';
import type { AcademicDatabase, BimestreId } from '../../types/academic';
import {
  calculateStudentBimestreAverage,
  getAcademicAlerts,
  getCourseStatistics,
  PASSING_GRADE,
} from '../../utils/grades';

interface DirectorOverviewProps {
  db: AcademicDatabase;
  bimestre: BimestreId;
  onInspectStudentReport: (studentId: string) => void;
  onNavigate: (tab: string) => void;
}

export function DirectorOverview({
  db,
  bimestre,
  onInspectStudentReport,
  onNavigate,
}: DirectorOverviewProps) {
  const alerts = getAcademicAlerts(db, bimestre);
  const courseStats = db.courses.map((course) => getCourseStatistics(db, course, bimestre));

  const sectionAverage =
    db.students.reduce(
      (sum, st) => sum + calculateStudentBimestreAverage(db, st.id, bimestre),
      0
    ) / (db.students.length || 1);

  const solventCount = db.students.filter((s) => s.solvency === 'al_dia').length;
  const openBimestresCount = Object.values(db.bimestres).filter((b) => b.isOpen).length;

  return (
    <div className="space-y-6">
      {/* KPIs ejecutivos */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Estudiantes inscritos</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#10243E]">
            {db.students.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            4to. Bachillerato · {db.courses.length} asignaturas
          </p>
        </div>

        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Promedio sección ({bimestre})
          </p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#10243E]">
            {sectionAverage.toFixed(1)} <span className="text-xs font-normal text-slate-500">/ 100</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">Escala oficial MINEDUC</p>
        </div>

        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Alertas académicas (&lt; {PASSING_GRADE} pts)
          </p>
          <p
            className={`font-mono-tabular mt-1.5 text-2xl font-bold ${
              alerts.length > 0 ? 'text-[#B91C1C]' : 'text-[#157347]'
            }`}
          >
            {alerts.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {alerts.length > 0
              ? 'Casos en riesgo de reprobación'
              : 'Sin cursos por debajo de 60 pts'}
          </p>
        </div>

        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Solvencia y períodos</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#10243E]">
            {solventCount}/{db.students.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Al día · {openBimestresCount} de 4 bimestres abiertos
          </p>
        </div>
      </section>

      {/* Alertas académicas (< 60 pts) */}
      <section className="rounded-md border border-[#DCE1E8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#6B1D2F]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#10243E]">
              Alertas de Rendimiento Bajo (&lt; {PASSING_GRADE} pts) — {db.bimestres[bimestre].label}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('roster')}
            className="text-xs font-semibold text-[#10243E] hover:underline whitespace-nowrap"
          >
            Ir al padrón estudiantil
          </button>
        </div>

        {alerts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">
            No se registran calificaciones inferiores a {PASSING_GRADE} puntos en {db.bimestres[bimestre].label}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                  <th className="px-4 py-2.5">Estudiante</th>
                  <th className="px-3 py-2.5">Asignatura</th>
                  <th className="px-3 py-2.5">Catedrático</th>
                  <th className="px-3 py-2.5 text-right">Zona (70)</th>
                  <th className="px-3 py-2.5 text-right">Eval. (30)</th>
                  <th className="px-3 py-2.5 text-right">Nota</th>
                  <th className="px-4 py-2.5 text-right">Boleta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {alerts.map((al) => (
                  <tr key={`${al.student.id}-${al.course.id}`} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900">{al.student.fullName}</div>
                      <div className="font-mono-tabular text-xs text-slate-500">
                        {al.student.carnet}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-800">{al.course.name}</div>
                      <div className="font-mono-tabular text-xs text-slate-500">
                        {al.course.code}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {al.teacher?.fullName}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                      {al.grade.totalZone}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                      {al.grade.examScore}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular font-bold text-[#B91C1C]">
                      {al.grade.total}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onInspectStudentReport(al.student.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] px-2.5 py-1 text-xs font-semibold text-[#10243E] hover:bg-[#EDF1F7] whitespace-nowrap"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Ver boleta
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Estadística por curso */}
      <section className="rounded-md border border-[#DCE1E8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
          <h2 className="text-sm font-semibold text-[#10243E]">
            Estadística Académica por Asignatura — {db.bimestres[bimestre].label}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('master')}
            className="text-xs font-semibold text-[#10243E] hover:underline whitespace-nowrap"
          >
            Ver sábana consolidada
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                <th className="px-4 py-2.5">Código</th>
                <th className="px-3 py-2.5">Asignatura</th>
                <th className="px-3 py-2.5">Catedrático</th>
                <th className="px-3 py-2.5 text-right">Promedio</th>
                <th className="px-3 py-2.5 text-right">Aprobados</th>
                <th className="px-3 py-2.5 text-right">Reprobados</th>
                <th className="px-3 py-2.5 text-right">% Aprob.</th>
                <th className="px-4 py-2.5 text-right">Por calificar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F5]">
              {courseStats.map((st) => (
                <tr key={st.course.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-2.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                    {st.course.code}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-900">{st.course.name}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-600">{st.teacherName}</td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular font-semibold text-[#10243E]">
                    {st.average.toFixed(1)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular text-[#157347]">
                    {st.approvedCount}
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono-tabular font-semibold ${
                      st.failedCount > 0 ? 'text-[#B91C1C]' : 'text-slate-500'
                    }`}
                  >
                    {st.failedCount}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular font-medium text-slate-800">
                    {st.passRate}%
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-tabular text-slate-600">
                    {st.pendingSubmissionsCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

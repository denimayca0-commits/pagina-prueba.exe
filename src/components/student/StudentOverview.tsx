import { AlertCircle, ArrowRight, FileText } from 'lucide-react';
import type { AcademicDatabase, BimestreId, Student } from '../../types/academic';
import {
  calculateBimestreGrade,
  calculateStudentBimestreAverage,
  PASSING_GRADE,
} from '../../utils/grades';
import { formatShortDate } from '../../utils/files';

interface StudentOverviewProps {
  db: AcademicDatabase;
  student: Student;
  bimestre: BimestreId;
  onNavigate: (tab: string) => void;
}

export function StudentOverview({ db, student, bimestre, onNavigate }: StudentOverviewProps) {
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));
  const courseMap = new Map(db.courses.map((c) => [c.id, c]));

  const courseGrades = db.courses.map((course) => ({
    course,
    teacher: teacherMap.get(course.teacherId),
    grade: calculateBimestreGrade(
      db.assignments,
      db.submissions,
      db.gradeEntries,
      student.id,
      course.id,
      bimestre
    ),
  }));

  const average = calculateStudentBimestreAverage(db, student.id, bimestre);
  const coursesAtRisk = courseGrades.filter((cg) => !cg.grade.approved);

  const bimestreAssignments = db.assignments.filter((a) => a.bimestre === bimestre);
  const studentSubmissionMap = new Map(
    db.submissions.filter((s) => s.studentId === student.id).map((s) => [s.assignmentId, s])
  );
  const pendingAssignments = bimestreAssignments
    .filter((a) => !studentSubmissionMap.has(a.id))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const studentAttendance = db.attendance.filter((r) => r.studentId === student.id);
  const presentCount = studentAttendance.filter(
    (r) => r.status === 'presente' || r.status === 'justificada'
  ).length;
  const attendancePct =
    studentAttendance.length > 0 ? Math.round((presentCount / studentAttendance.length) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Encabezado del estudiante */}
      <section className="rounded-md border border-[#DCE1E8] bg-white px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {student.grade} · {student.section} · Carné{' '}
              <span className="font-mono-tabular text-slate-700">{student.carnet}</span>
            </p>
            <h2 className="font-serif-institutional mt-0.5 text-xl font-bold text-[#10243E]">
              {student.fullName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Encargado: {student.guardianName} · Tel. {student.guardianPhone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="rounded border border-[#DCE1E8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Ver tareas ({pendingAssignments.length} pendientes)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Boleta oficial
            </button>
          </div>
        </div>
      </section>

      {/* Indicadores clave en una fila limpia */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Promedio {db.bimestres[bimestre].label}
          </p>
          <p
            className={`font-mono-tabular mt-1.5 text-2xl font-bold ${
              average >= PASSING_GRADE ? 'text-[#10243E]' : 'text-[#B91C1C]'
            }`}
          >
            {average.toFixed(1)} <span className="text-xs font-normal text-slate-500">/ 100</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {coursesAtRisk.length === 0
              ? 'Todas las asignaturas aprobadas'
              : `${coursesAtRisk.length} asignatura(s) bajo ${PASSING_GRADE} pts`}
          </p>
        </div>

        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Tareas pendientes</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#10243E]">
            {pendingAssignments.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            De {bimestreAssignments.length} asignadas en {bimestre}
          </p>
        </div>

        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Asistencia registrada</p>
          <p className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#10243E]">
            {attendancePct}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {presentCount} de {studentAttendance.length} sesiones puntuales
          </p>
        </div>

        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Estado de solvencia</p>
          <p
            className={`mt-1.5 text-lg font-bold ${
              student.solvency === 'al_dia' ? 'text-[#157347]' : 'text-[#6B1D2F]'
            }`}
          >
            {student.solvency === 'al_dia' ? 'Al día' : 'Pendiente'}
          </p>
          <p className="mt-1 truncate text-xs text-slate-600" title={student.solvencyNote}>
            {student.solvencyNote}
          </p>
        </div>
      </section>

      {/* Aviso si existen cursos bajo 60 pts */}
      {coursesAtRisk.length > 0 && (
        <section className="rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3.5 text-sm text-[#6B1D2F]">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Atención académica: {coursesAtRisk.length} asignatura(s) por debajo de la nota mínima ({PASSING_GRADE} pts)
              </p>
              <p className="mt-0.5 text-xs text-[#6B1D2F]/90">
                {coursesAtRisk
                  .map((item) => `${item.course.name} (${item.grade.total} pts)`)
                  .join(' · ')}
                . Revise las tareas pendientes y consulte con sus catedráticos los horarios de reforzamiento.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Rendimiento por asignatura + Tareas próximas y circulares */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="rounded-md border border-[#DCE1E8] bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-[#DCE1E8] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#10243E]">
              Resumen de Calificaciones — {db.bimestres[bimestre].label}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#10243E] hover:underline whitespace-nowrap"
            >
              Ver boleta completa
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                  <th className="px-4 py-2.5">Asignatura</th>
                  <th className="hidden px-3 py-2.5 text-right sm:table-cell">Zona (70)</th>
                  <th className="hidden px-3 py-2.5 text-right sm:table-cell">Eval. (30)</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {courseGrades.map(({ course, teacher, grade }) => (
                  <tr key={course.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900">{course.name}</div>
                      <div className="text-xs text-slate-500">{teacher?.fullName}</div>
                    </td>
                    <td className="hidden px-3 py-2.5 text-right font-mono-tabular text-slate-700 sm:table-cell">
                      {grade.totalZone}
                    </td>
                    <td className="hidden px-3 py-2.5 text-right font-mono-tabular text-slate-700 sm:table-cell">
                      {grade.examScore}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono-tabular font-semibold ${
                        grade.approved ? 'text-[#10243E]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {grade.total}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-semibold whitespace-nowrap">
                      <span className={grade.approved ? 'text-[#157347]' : 'text-[#B91C1C]'}>
                        {grade.approved ? 'Aprobado' : 'Reprobado'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6 lg:col-span-5">
          {/* Próximas entregas */}
          <section className="rounded-md border border-[#DCE1E8] bg-white">
            <div className="flex items-center justify-between border-b border-[#DCE1E8] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#10243E]">Entregas Pendientes</h3>
              <button
                type="button"
                onClick={() => onNavigate('assignments')}
                className="text-xs font-semibold text-[#10243E] hover:underline whitespace-nowrap"
              >
                Ir a tareas
              </button>
            </div>
            <div className="divide-y divide-[#EEF1F5]">
              {pendingAssignments.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  No tiene entregas pendientes en {db.bimestres[bimestre].label}.
                </p>
              ) : (
                pendingAssignments.slice(0, 4).map((asg) => {
                  const course = courseMap.get(asg.courseId);
                  return (
                    <div key={asg.id} className="px-5 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">{asg.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {course?.name} · Valor {asg.maxPoints} pts
                          </p>
                        </div>
                        <span className="font-mono-tabular shrink-0 text-xs font-medium text-[#6B1D2F]">
                          {formatShortDate(asg.dueDate)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Circulares recientes */}
          <section className="rounded-md border border-[#DCE1E8] bg-white">
            <div className="border-b border-[#DCE1E8] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#10243E]">Circulares e Información</h3>
            </div>
            <div className="divide-y divide-[#EEF1F5]">
              {db.announcements.slice(0, 3).map((ann) => {
                const course = ann.courseId ? courseMap.get(ann.courseId) : null;
                return (
                  <article key={ann.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        {course ? course.name : 'Dirección Académica'}
                        {ann.priority === 'importante' ? ' · Importante' : ''}
                      </span>
                      <span className="font-mono-tabular">{formatShortDate(ann.date)}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{ann.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.body}</p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

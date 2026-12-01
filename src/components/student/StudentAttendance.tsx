import { useState } from 'react';
import type { AcademicDatabase, AttendanceStatus, Student } from '../../types/academic';
import { formatShortDate } from '../../utils/files';

interface StudentAttendanceProps {
  db: AcademicDatabase;
  student: Student;
}

const STATUS_LABEL: Record<AttendanceStatus, { text: string; colorClass: string }> = {
  presente: { text: 'Presente', colorClass: 'text-[#157347]' },
  tardanza: { text: 'Tardanza', colorClass: 'text-[#B45309]' },
  ausente: { text: 'Ausente', colorClass: 'text-[#B91C1C]' },
  justificada: { text: 'Ausencia justificada', colorClass: 'text-[#10243E]' },
};

export function StudentAttendance({ db, student }: StudentAttendanceProps) {
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const courseMap = new Map(db.courses.map((c) => [c.id, c]));

  const records = db.attendance
    .filter((r) => r.studentId === student.id)
    .filter((r) => courseFilter === 'ALL' || r.courseId === courseFilter)
    .sort((a, b) => b.date.localeCompare(a.date));

  const totals = {
    presente: records.filter((r) => r.status === 'presente').length,
    tardanza: records.filter((r) => r.status === 'tardanza').length,
    ausente: records.filter((r) => r.status === 'ausente').length,
    justificada: records.filter((r) => r.status === 'justificada').length,
  };

  return (
    <div className="space-y-5">
      {/* Resumen de conteos */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs text-slate-500">Presentes</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[#157347]">
            {totals.presente}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs text-slate-500">Tardanzas</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[#B45309]">
            {totals.tardanza}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs text-slate-500">Ausencias injustificadas</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[#B91C1C]">
            {totals.ausente}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4">
          <p className="text-xs text-slate-500">Justificadas</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[#10243E]">
            {totals.justificada}
          </p>
        </div>
      </section>

      {/* Filtro y tabla */}
      <section className="rounded-md border border-[#DCE1E8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#10243E]">
            Historial de Asistencia ({records.length} registros)
          </h3>
          <div className="flex items-center gap-2">
            <label htmlFor="att-course-filter" className="text-xs font-medium text-slate-600">
              Asignatura:
            </label>
            <select
              id="att-course-filter"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-xs text-slate-800"
            >
              <option value="ALL">Todas</option>
              {db.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                <th className="px-4 py-2.5">Fecha</th>
                <th className="px-4 py-2.5">Asignatura</th>
                <th className="px-4 py-2.5">Estado</th>
                <th className="px-4 py-2.5">Observación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F5]">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                    No existen registros de asistencia para el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                records.map((rec) => {
                  const course = courseMap.get(rec.courseId);
                  const statusMeta = STATUS_LABEL[rec.status];
                  return (
                    <tr key={rec.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-4 py-2.5 font-mono-tabular text-xs font-medium text-slate-700 whitespace-nowrap">
                        {formatShortDate(rec.date)}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {course?.name ?? rec.courseId}
                      </td>
                      <td className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap ${statusMeta.colorClass}`}>
                        {statusMeta.text}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">
                        {rec.note || 'Sin observación'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

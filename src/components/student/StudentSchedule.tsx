import { INSTITUTION_CONFIG } from '../../config/institutionConfig';
import type { AcademicDatabase, DayOfWeek } from '../../types/academic';

const DAYS: DayOfWeek[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

interface StudentScheduleProps {
  db: AcademicDatabase;
}

export function StudentSchedule({ db }: StudentScheduleProps) {
  const courseMap = new Map(db.courses.map((c) => [c.id, c]));
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-[#DCE1E8] bg-white px-5 py-4">
        <p className="text-xs font-medium text-slate-500">
          {INSTITUTION_CONFIG.gradeLabel} · {INSTITUTION_CONFIG.sectionLabel}
        </p>
        <h2 className="font-serif-institutional mt-0.5 text-lg font-bold text-[#10243E]">
          Horario Oficial de Clases (Lunes a Viernes)
        </h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Jornada matutina: 07:15 a 11:55 h · Receso institucional de 09:45 a 10:15 h.
        </p>
      </div>

      <div className="overflow-x-auto rounded-md border border-[#DCE1E8] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#10243E]/15 bg-[#F5F7FA] text-xs font-semibold text-[#10243E]">
              <th className="w-36 px-3 py-3">Horario</th>
              {DAYS.map((day) => (
                <th key={day} className="px-3 py-3">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9F0]">
            {db.schedule.map((slot) => {
              if (slot.isRecess) {
                return (
                  <tr key={slot.id} className="bg-[#FBF6EA]">
                    <td className="px-3 py-2.5">
                      <div className="text-xs font-semibold text-[#8A6822]">{slot.periodLabel}</div>
                      <div className="font-mono-tabular text-xs text-slate-600">
                        {slot.timeRange}
                      </div>
                    </td>
                    <td
                      colSpan={DAYS.length}
                      className="px-3 py-2.5 text-center text-xs font-semibold tracking-wide text-[#8A6822]"
                    >
                      Receso Institucional · Descanso y Merienda (30 minutos)
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={slot.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-3 py-3 align-top">
                    <div className="text-xs font-semibold text-[#10243E]">{slot.periodLabel}</div>
                    <div className="font-mono-tabular text-xs text-slate-500">{slot.timeRange}</div>
                  </td>
                  {DAYS.map((day) => {
                    const courseId = slot.coursesByDay[day];
                    const course = courseId ? courseMap.get(courseId) : null;
                    const teacher = course ? teacherMap.get(course.teacherId) : null;
                    return (
                      <td key={day} className="px-3 py-3 align-top">
                        {course ? (
                          <div>
                            <div className="font-medium text-slate-900 leading-snug">
                              {course.name}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">
                              {course.room} · {teacher?.fullName.replace(/^(Lic\.|Licda\.|Ing\.)\s*/, '')}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

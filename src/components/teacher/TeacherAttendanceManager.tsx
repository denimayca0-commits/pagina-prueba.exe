import { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import type { AcademicDatabase, AttendanceStatus, Course } from '../../types/academic';

interface TeacherAttendanceManagerProps {
  db: AcademicDatabase;
  assignedCourses: Course[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  onSaveAttendance: (payload: {
    courseId: string;
    date: string;
    entries: Array<{ studentId: string; status: AttendanceStatus; note: string }>;
  }) => Promise<void>;
}

const STATUS_OPTIONS: Array<{ value: AttendanceStatus; label: string }> = [
  { value: 'presente', label: 'Presente' },
  { value: 'tardanza', label: 'Tardanza' },
  { value: 'ausente', label: 'Ausente' },
  { value: 'justificada', label: 'Justificada' },
];

export function TeacherAttendanceManager({
  db,
  assignedCourses,
  selectedCourseId,
  onSelectCourse,
  onSaveAttendance,
}: TeacherAttendanceManagerProps) {
  const activeCourse =
    assignedCourses.find((c) => c.id === selectedCourseId) ?? assignedCourses[0];

  const [date, setDate] = useState<string>('2026-03-05');
  const [entries, setEntries] = useState<
    Record<string, { status: AttendanceStatus; note: string }>
  >({});
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!activeCourse) return;
    const next: Record<string, { status: AttendanceStatus; note: string }> = {};
    for (const student of db.students) {
      const existing = db.attendance.find(
        (r) =>
          r.courseId === activeCourse.id &&
          r.studentId === student.id &&
          r.date === date
      );
      next[student.id] = {
        status: existing?.status ?? 'presente',
        note: existing?.note ?? '',
      };
    }
    setEntries(next);
    setSavedBanner(false);
  }, [activeCourse, date, db.attendance, db.students]);

  if (!activeCourse) return null;

  const markAllPresent = () => {
    const updated: Record<string, { status: AttendanceStatus; note: string }> = {};
    for (const st of db.students) {
      updated[st.id] = { status: 'presente', note: '' };
    }
    setEntries(updated);
  };

  const handleSave = async () => {
    await onSaveAttendance({
      courseId: activeCourse.id,
      date,
      entries: db.students.map((st) => ({
        studentId: st.id,
        status: entries[st.id]?.status ?? 'presente',
        note: entries[st.id]?.note ?? '',
      })),
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Barra de controles */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="att-course" className="text-xs font-semibold text-slate-700">
              Asignatura:
            </label>
            <select
              id="att-course"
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
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="att-date" className="text-xs font-semibold text-slate-700">
              Fecha:
            </label>
            <input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="font-mono-tabular rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={markAllPresent}
            className="rounded border border-[#DCE1E8] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Todos presentes
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
          >
            {savedBanner ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Asistencia guardada
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Guardar asistencia
              </>
            )}
          </button>
        </div>
      </div>

      {/* Lista de pase de asistencia */}
      <section className="overflow-x-auto rounded-md border border-[#DCE1E8] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
              <th className="px-4 py-2.5">Carné</th>
              <th className="px-4 py-2.5">Estudiante</th>
              <th className="px-3 py-2.5">Estado de asistencia</th>
              <th className="px-4 py-2.5">Observación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF1F5]">
            {db.students.map((student) => {
              const current = entries[student.id] ?? { status: 'presente', note: '' };
              return (
                <tr key={student.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-2.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                    {student.carnet}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {student.fullName}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="inline-flex flex-wrap gap-1 rounded bg-[#F1F3F6] p-1">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = current.status === opt.value;
                        let activeStyle = 'bg-[#10243E] text-white';
                        if (active && opt.value === 'presente') activeStyle = 'bg-[#157347] text-white';
                        if (active && opt.value === 'tardanza') activeStyle = 'bg-[#B45309] text-white';
                        if (active && opt.value === 'ausente') activeStyle = 'bg-[#B91C1C] text-white';
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setEntries((prev) => ({
                                ...prev,
                                [student.id]: { ...current, status: opt.value },
                              }))
                            }
                            aria-pressed={active}
                            className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                              active ? activeStyle : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="text"
                      aria-label={`Observación de asistencia para ${student.fullName}`}
                      value={current.note}
                      onChange={(e) =>
                        setEntries((prev) => ({
                          ...prev,
                          [student.id]: { ...current, note: e.target.value },
                        }))
                      }
                      placeholder="Nota opcional..."
                      className="w-full rounded border border-[#DCE1E8] bg-white px-2.5 py-1.5 text-xs text-slate-800"
                    />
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

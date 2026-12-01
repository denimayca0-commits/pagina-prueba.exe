import { useState } from 'react';
import { Check, Download, ExternalLink, Lock } from 'lucide-react';
import type { AcademicDatabase, BimestreId, Course } from '../../types/academic';
import { downloadSubmissionFile, formatShortDate } from '../../utils/files';

interface TeacherSubmissionsReviewProps {
  db: AcademicDatabase;
  assignedCourses: Course[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  bimestre: BimestreId;
  onGradeSubmission: (payload: {
    submissionId: string;
    score: number;
    teacherFeedback: string;
  }) => Promise<void>;
}

export function TeacherSubmissionsReview({
  db,
  assignedCourses,
  selectedCourseId,
  onSelectCourse,
  bimestre,
  onGradeSubmission,
}: TeacherSubmissionsReviewProps) {
  const activeCourse =
    assignedCourses.find((c) => c.id === selectedCourseId) ?? assignedCourses[0];

  const courseAssignments = db.assignments.filter(
    (a) => a.courseId === activeCourse?.id && a.bimestre === bimestre
  );

  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    courseAssignments[0]?.id ?? ''
  );

  const activeAssignment =
    courseAssignments.find((a) => a.id === selectedAssignmentId) ?? courseAssignments[0];

  const [draftScores, setDraftScores] = useState<Record<string, string>>({});
  const [draftFeedback, setDraftFeedback] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!activeCourse) return null;

  const bimestreControl = db.bimestres[bimestre];
  const isLocked = !bimestreControl.isOpen;

  const submissionsByStudent = new Map(
    db.submissions
      .filter((s) => activeAssignment && s.assignmentId === activeAssignment.id)
      .map((s) => [s.studentId, s])
  );

  const handleSaveGrade = async (submissionId: string, maxPoints: number, fallbackScore: number | null, fallbackFeedback: string) => {
    setErrorMsg(null);
    const rawScore = draftScores[submissionId] ?? (fallbackScore !== null ? String(fallbackScore) : '');
    const numeric = Number(rawScore);
    if (rawScore.trim() === '' || Number.isNaN(numeric) || numeric < 0 || numeric > maxPoints) {
      setErrorMsg(`Ingrese una calificación válida entre 0 y ${maxPoints} puntos.`);
      return;
    }

    try {
      await onGradeSubmission({
        submissionId,
        score: numeric,
        teacherFeedback: draftFeedback[submissionId] ?? fallbackFeedback,
      });
      setSavedNoticeId(submissionId);
      setTimeout(() => setSavedNoticeId((prev) => (prev === submissionId ? null : prev)), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar la calificación.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Filtros de curso y tarea */}
      <div className="flex flex-wrap items-center gap-4 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <label htmlFor="rev-course" className="text-xs font-semibold text-slate-700">
            Asignatura:
          </label>
          <select
            id="rev-course"
            value={activeCourse.id}
            onChange={(e) => {
              onSelectCourse(e.target.value);
              setSelectedAssignmentId('');
            }}
            className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-sm font-medium text-[#10243E]"
          >
            {assignedCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-1 items-center gap-2 min-w-[240px]">
          <label htmlFor="rev-assignment" className="text-xs font-semibold text-slate-700">
            Tarea:
          </label>
          <select
            id="rev-assignment"
            value={activeAssignment?.id ?? ''}
            onChange={(e) => setSelectedAssignmentId(e.target.value)}
            className="w-full max-w-md rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-sm text-slate-800"
          >
            {courseAssignments.length === 0 ? (
              <option value="">Sin tareas en {bimestreControl.label}</option>
            ) : (
              courseAssignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.maxPoints} pts)
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {isLocked && (
        <div className="flex items-center gap-2.5 rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-sm text-[#6B1D2F]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            El {bimestreControl.label} está cerrado por Dirección. Las entregas pueden descargarse pero no calificarse ni modificarse.
          </span>
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-xs font-medium text-[#6B1D2F]">
          {errorMsg}
        </div>
      )}

      {/* Tabla de entregas */}
      {!activeAssignment ? (
        <div className="rounded-md border border-[#DCE1E8] bg-white px-6 py-10 text-center text-sm text-slate-500">
          No hay tareas registradas para {activeCourse.name} en {bimestreControl.label}.
        </div>
      ) : (
        <section className="overflow-x-auto rounded-md border border-[#DCE1E8] bg-white">
          <div className="border-b border-[#DCE1E8] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#10243E]">{activeAssignment.title}</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Valor máximo: <strong className="font-mono-tabular text-slate-800">{activeAssignment.maxPoints} pts</strong> · Fecha límite:{' '}
              <span className="font-mono-tabular">{formatShortDate(activeAssignment.dueDate)}</span> · Las notas guardadas actualizan la Zona automáticamente.
            </p>
          </div>

          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
                <th className="px-4 py-2.5">Estudiante</th>
                <th className="px-3 py-2.5">Entrega / Archivo</th>
                <th className="w-28 px-3 py-2.5 text-right">Nota (/{activeAssignment.maxPoints})</th>
                <th className="px-3 py-2.5">Observación docente</th>
                <th className="w-28 px-4 py-2.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F5]">
              {db.students.map((student) => {
                const sub = submissionsByStudent.get(student.id);
                if (!sub) {
                  return (
                    <tr key={student.id} className="bg-[#FAFBFD]/50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{student.fullName}</div>
                        <div className="font-mono-tabular text-xs text-slate-500">{student.carnet}</div>
                      </td>
                      <td colSpan={4} className="px-3 py-3 text-xs text-slate-500">
                        Sin entrega registrada
                      </td>
                    </tr>
                  );
                }

                const scoreVal =
                  draftScores[sub.id] ?? (sub.score !== null ? String(sub.score) : '');
                const feedbackVal = draftFeedback[sub.id] ?? sub.teacherFeedback;

                return (
                  <tr key={student.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-slate-900">{student.fullName}</div>
                      <div className="font-mono-tabular text-xs text-slate-500">
                        {student.carnet} · {formatShortDate(sub.submittedAt)}
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-col gap-1.5">
                        {sub.fileName && (
                          <button
                            type="button"
                            onClick={() => downloadSubmissionFile(sub.fileName!, sub.fileDataUrl)}
                            className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#10243E] hover:underline"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="font-mono-tabular max-w-[200px] truncate">
                              {sub.fileName}
                            </span>
                          </button>
                        )}
                        {sub.fileUrl && (
                          <a
                            href={sub.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-[#10243E] underline"
                          >
                            Abrir enlace
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                        {sub.studentComment && (
                          <p className="text-xs text-slate-500">“{sub.studentComment}”</p>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top text-right">
                      <input
                        type="number"
                        min={0}
                        max={activeAssignment.maxPoints}
                        step="0.5"
                        disabled={isLocked}
                        aria-label={`Calificación de ${student.fullName}`}
                        value={scoreVal}
                        onChange={(e) =>
                          setDraftScores((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        className="font-mono-tabular w-20 rounded border border-[#DCE1E8] bg-white px-2 py-1.5 text-right text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
                      />
                    </td>

                    <td className="px-3 py-3 align-top">
                      <input
                        type="text"
                        disabled={isLocked}
                        aria-label={`Observación para ${student.fullName}`}
                        value={feedbackVal}
                        onChange={(e) =>
                          setDraftFeedback((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        placeholder="Retroalimentación..."
                        className="w-full rounded border border-[#DCE1E8] bg-white px-2.5 py-1.5 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
                      />
                    </td>

                    <td className="px-4 py-3 align-top text-right">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() =>
                          handleSaveGrade(
                            sub.id,
                            activeAssignment.maxPoints,
                            sub.score,
                            sub.teacherFeedback
                          )
                        }
                        className="inline-flex items-center gap-1 rounded bg-[#10243E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19355A] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                      >
                        {savedNoticeId === sub.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Guardado
                          </>
                        ) : (
                          'Guardar'
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

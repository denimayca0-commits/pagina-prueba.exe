import { type ChangeEvent, type FormEvent, useState } from 'react';
import { CheckCircle2, ExternalLink, FileUp, Link2, Lock, Upload, X } from 'lucide-react';
import type { AcademicDatabase, Assignment, BimestreId, Student } from '../../types/academic';
import { formatShortDate } from '../../utils/files';
import { validateSubmissionInput } from '../../utils/grades';

interface StudentAssignmentsProps {
  db: AcademicDatabase;
  student: Student;
  bimestre: BimestreId;
  onSubmitAssignment: (payload: {
    assignmentId: string;
    studentId: string;
    fileName: string | null;
    fileUrl: string | null;
    fileDataUrl?: string | null;
    studentComment: string;
  }) => Promise<void>;
}

export function StudentAssignments({
  db,
  student,
  bimestre,
  onSubmitAssignment,
}: StudentAssignmentsProps) {
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);

  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const courseMap = new Map(db.courses.map((c) => [c.id, c]));
  const bimestreInfo = db.bimestres[bimestre];
  const submissionMap = new Map(
    db.submissions.filter((s) => s.studentId === student.id).map((s) => [s.assignmentId, s])
  );

  const filteredAssignments = db.assignments
    .filter((a) => a.bimestre === bimestre)
    .filter((a) => courseFilter === 'ALL' || a.courseId === courseFilter)
    .filter((a) => {
      const sub = submissionMap.get(a.id);
      if (statusFilter === 'pending') return !sub;
      if (statusFilter === 'submitted') return !!sub && sub.score === null;
      if (statusFilter === 'graded') return !!sub && sub.score !== null;
      return true;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const openSubmitModal = (asg: Assignment) => {
    const existing = submissionMap.get(asg.id);
    setActiveAssignment(asg);
    setFileName(existing?.fileName ?? '');
    setFileDataUrl(existing?.fileDataUrl ?? null);
    setFileUrl(existing?.fileUrl ?? '');
    setComment(existing?.studentComment ?? '');
    setFormError(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFormError(null);

    if (file.size <= 1_500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFileDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setFileDataUrl(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;

    const validation = validateSubmissionInput(fileName, fileUrl);
    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmitAssignment({
        assignmentId: activeAssignment.id,
        studentId: student.id,
        fileName: validation.normalizedFileName,
        fileUrl: validation.normalizedUrl,
        fileDataUrl,
        studentComment: comment,
      });
      setActiveAssignment(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo registrar la entrega.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {!bimestreInfo.isOpen && (
        <div className="flex items-center gap-2.5 rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-sm text-[#6B1D2F]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            El {bimestreInfo.label} está cerrado por Dirección. Las tareas se muestran solo para consulta.
          </span>
        </div>
      )}

      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="student-asg-course" className="text-xs font-semibold text-slate-700">
            Asignatura
          </label>
          <select
            id="student-asg-course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-sm text-slate-800"
          >
            <option value="ALL">Todas las asignaturas</option>
            {db.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded bg-[#F1F3F6] p-1" role="tablist" aria-label="Filtrar estado de tareas">
          {[
            { id: 'all', label: 'Todas' },
            { id: 'pending', label: 'Pendientes' },
            { id: 'submitted', label: 'Entregadas' },
            { id: 'graded', label: 'Calificadas' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
              className={`rounded px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-[#10243E] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla / lista de tareas */}
      <div className="rounded-md border border-[#DCE1E8] bg-white">
        {filteredAssignments.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No se encontraron tareas para los criterios seleccionados en {bimestreInfo.label}.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E9F0]">
            {filteredAssignments.map((asg) => {
              const course = courseMap.get(asg.courseId);
              const sub = submissionMap.get(asg.id);
              const isGraded = sub && sub.score !== null;
              const isSubmitted = !!sub;

              return (
                <article key={asg.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-[#10243E]">
                          {course?.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{course?.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>Valor máximo: {asg.maxPoints} pts</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Entrega: <strong className="font-mono-tabular text-slate-800">{formatShortDate(asg.dueDate)}</strong>
                        </span>
                      </div>

                      <h3 className="mt-1 text-base font-semibold text-slate-900">{asg.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {asg.instructions}
                      </p>

                      {sub && (
                        <div className="mt-3 rounded border border-[#E5E9F0] bg-[#FAFBFD] px-3.5 py-2.5 text-xs text-slate-700">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="font-semibold text-slate-800">
                              Entregada el <span className="font-mono-tabular">{formatShortDate(sub.submittedAt)}</span>
                            </span>
                            {sub.fileName && (
                              <span className="font-mono-tabular text-slate-600">
                                Archivo: {sub.fileName}
                              </span>
                            )}
                            {sub.fileUrl && (
                              <a
                                href={sub.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[#10243E] underline"
                              >
                                Ver enlace
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                          {sub.teacherFeedback && (
                            <p className="mt-1.5 text-slate-600">
                              <strong className="text-slate-800">Observación docente:</strong>{' '}
                              {sub.teacherFeedback}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between gap-4 md:flex-col md:items-end">
                      <div className="text-left md:text-right">
                        {isGraded ? (
                          <>
                            <span className="block text-xs font-semibold text-[#157347]">
                              Calificada
                            </span>
                            <span className="font-mono-tabular text-lg font-bold text-[#10243E]">
                              {sub.score} / {asg.maxPoints} pts
                            </span>
                          </>
                        ) : isSubmitted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10243E]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#157347]" aria-hidden="true" />
                            Pendiente de calificación
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#B45309]">
                            Pendiente de entrega
                          </span>
                        )}
                      </div>

                      {!isGraded && bimestreInfo.isOpen && (
                        <button
                          type="button"
                          onClick={() => openSubmitModal(asg)}
                          className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          {isSubmitted ? 'Actualizar entrega' : 'Entregar tarea'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de entrega con validación estricta de archivo o enlace */}
      {activeAssignment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-assignment-title"
        >
          <div className="w-full max-w-lg rounded-md border border-[#DCE1E8] bg-white shadow-lg">
            <div className="flex items-start justify-between gap-4 border-b border-[#DCE1E8] px-5 py-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {courseMap.get(activeAssignment.courseId)?.name} · Valor {activeAssignment.maxPoints} pts
                </p>
                <h3 id="submit-assignment-title" className="mt-0.5 text-base font-semibold text-[#10243E]">
                  Entregar: {activeAssignment.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveAssignment(null)}
                aria-label="Cerrar ventana de entrega"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
              <p className="text-xs leading-relaxed text-slate-600">
                Para registrar su entrega es obligatorio adjuntar un documento desde su equipo o
                ingresar un enlace válido (<span className="font-mono-tabular">https://...</span>).
              </p>

              {/* Adjuntar archivo */}
              <div>
                <label
                  htmlFor="assignment-file-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Archivo adjunto (PDF, DOCX, XLSX, imagen o TXT)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="assignment-file-input"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#DCE1E8] bg-[#FAFBFD] px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Seleccionar archivo
                  </label>
                  <input
                    id="assignment-file-input"
                    type="file"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {fileName ? (
                    <div className="flex items-center gap-2 text-xs text-slate-700">
                      <span className="font-mono-tabular max-w-[230px] truncate">{fileName}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setFileName('');
                          setFileDataUrl(null);
                        }}
                        className="text-xs font-semibold text-[#6B1D2F] hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Ningún archivo seleccionado</span>
                  )}
                </div>
              </div>

              {/* Enlace externo */}
              <div>
                <label
                  htmlFor="assignment-url-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Enlace de entrega (Google Drive, OneDrive, GitHub, etc.)
                </label>
                <div className="relative">
                  <Link2
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="assignment-url-input"
                    type="url"
                    value={fileUrl}
                    onChange={(e) => {
                      setFileUrl(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full rounded border border-[#DCE1E8] bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10243E] focus:outline-none"
                  />
                </div>
              </div>

              {/* Comentario opcional */}
              <div>
                <label
                  htmlFor="assignment-comment-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Comentario para el catedrático (opcional)
                </label>
                <textarea
                  id="assignment-comment-input"
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Observaciones adicionales sobre su entrega..."
                  className="w-full rounded border border-[#DCE1E8] bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10243E] focus:outline-none"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded border border-[#6B1D2F]/30 bg-[#F9EFF1] px-3 py-2 text-xs font-medium text-[#6B1D2F]"
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE1E8] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveAssignment(null)}
                  className="rounded border border-[#DCE1E8] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-[#10243E] px-4 py-2 text-sm font-medium text-white hover:bg-[#19355A] disabled:opacity-60"
                >
                  {submitting ? 'Registrando...' : 'Enviar entrega'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

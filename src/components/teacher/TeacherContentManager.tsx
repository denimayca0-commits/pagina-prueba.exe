import { type FormEvent, useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  ListChecks,
  Lock,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AcademicDatabase,
  Announcement,
  Assignment,
  BimestreId,
  Course,
  CourseModule,
  StudyGuide,
  Teacher,
} from '../../types/academic';
import { downloadTextFile, formatShortDate } from '../../utils/files';
import { ConfirmDialog } from '../common/ConfirmDialog';

type ContentSubTab = 'modules' | 'guides' | 'assignments' | 'announcements';

interface TeacherContentManagerProps {
  db: AcademicDatabase;
  teacher: Teacher;
  assignedCourses: Course[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  bimestre: BimestreId;
  actions: {
    saveModule: (payload: Omit<CourseModule, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
    deleteModule: (id: string) => Promise<void>;
    saveGuide: (payload: Omit<StudyGuide, 'id' | 'publishedAt'> & { id?: string }) => Promise<void>;
    deleteGuide: (id: string) => Promise<void>;
    saveAssignment: (payload: Omit<Assignment, 'id' | 'createdAt'> & { id?: string }) => Promise<void>;
    deleteAssignment: (id: string) => Promise<void>;
    saveAnnouncement: (payload: Omit<Announcement, 'id' | 'date'> & { id?: string }) => Promise<void>;
    deleteAnnouncement: (id: string) => Promise<void>;
  };
}

export function TeacherContentManager({
  db,
  teacher,
  assignedCourses,
  selectedCourseId,
  onSelectCourse,
  bimestre,
  actions,
}: TeacherContentManagerProps) {
  const [subTab, setSubTab] = useState<ContentSubTab>('assignments');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Confirmación de eliminación
  const [pendingDelete, setPendingDelete] = useState<{
    kind: ContentSubTab;
    id: string;
    label: string;
  } | null>(null);

  // Formularios modales / en línea
  const [moduleModal, setModuleModal] = useState<{
    open: boolean;
    id?: string;
    order: number;
    title: string;
    summary: string;
    topicsText: string;
  }>({ open: false, order: 1, title: '', summary: '', topicsText: '' });

  const [guideModal, setGuideModal] = useState<{
    open: boolean;
    id?: string;
    moduleId: string;
    title: string;
    description: string;
    fileName: string;
    content: string;
  }>({ open: false, moduleId: '', title: '', description: '', fileName: '', content: '' });

  const [assignmentModal, setAssignmentModal] = useState<{
    open: boolean;
    id?: string;
    title: string;
    instructions: string;
    dueDate: string;
    maxPoints: number;
  }>({ open: false, title: '', instructions: '', dueDate: '2026-03-10', maxPoints: 15 });

  const [announcementModal, setAnnouncementModal] = useState<{
    open: boolean;
    id?: string;
    title: string;
    body: string;
    priority: 'normal' | 'importante';
  }>({ open: false, title: '', body: '', priority: 'normal' });

  const activeCourse =
    assignedCourses.find((c) => c.id === selectedCourseId) ?? assignedCourses[0];
  if (!activeCourse) return null;

  const bimestreControl = db.bimestres[bimestre];
  const isLocked = !bimestreControl.isOpen;

  const modules = db.modules
    .filter((m) => m.courseId === activeCourse.id && m.bimestre === bimestre)
    .sort((a, b) => a.order - b.order);

  const guides = db.guides.filter(
    (g) => g.courseId === activeCourse.id && g.bimestre === bimestre
  );

  const assignments = db.assignments
    .filter((a) => a.courseId === activeCourse.id && a.bimestre === bimestre)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const assignedPointsTotal = assignments.reduce((sum, a) => sum + a.maxPoints, 0);

  const announcements = db.announcements.filter(
    (a) => a.courseId === activeCourse.id && a.authorId === teacher.id
  );

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setErrorMsg(null);
    try {
      if (pendingDelete.kind === 'modules') await actions.deleteModule(pendingDelete.id);
      if (pendingDelete.kind === 'guides') await actions.deleteGuide(pendingDelete.id);
      if (pendingDelete.kind === 'assignments') await actions.deleteAssignment(pendingDelete.id);
      if (pendingDelete.kind === 'announcements') await actions.deleteAnnouncement(pendingDelete.id);
      setPendingDelete(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el registro.');
      setPendingDelete(null);
    }
  };

  const submitModule = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await actions.saveModule({
        id: moduleModal.id,
        courseId: activeCourse.id,
        bimestre,
        order: Number(moduleModal.order) || 1,
        title: moduleModal.title,
        summary: moduleModal.summary,
        topics: moduleModal.topicsText
          .split('\n')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setModuleModal({ open: false, order: 1, title: '', summary: '', topicsText: '' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar módulo.');
    }
  };

  const submitGuide = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await actions.saveGuide({
        id: guideModal.id,
        courseId: activeCourse.id,
        moduleId: guideModal.moduleId || null,
        bimestre,
        title: guideModal.title,
        description: guideModal.description,
        fileName: guideModal.fileName,
        content: guideModal.content,
      });
      setGuideModal({
        open: false,
        moduleId: '',
        title: '',
        description: '',
        fileName: '',
        content: '',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar guía.');
    }
  };

  const submitAssignment = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await actions.saveAssignment({
        id: assignmentModal.id,
        courseId: activeCourse.id,
        bimestre,
        title: assignmentModal.title,
        instructions: assignmentModal.instructions,
        dueDate: assignmentModal.dueDate,
        maxPoints: Number(assignmentModal.maxPoints),
      });
      setAssignmentModal({
        open: false,
        title: '',
        instructions: '',
        dueDate: '2026-03-10',
        maxPoints: 15,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar tarea.');
    }
  };

  const submitAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await actions.saveAnnouncement({
        id: announcementModal.id,
        courseId: activeCourse.id,
        authorId: teacher.id,
        authorName: teacher.fullName,
        authorRole: 'teacher',
        title: announcementModal.title,
        body: announcementModal.body,
        priority: announcementModal.priority,
      });
      setAnnouncementModal({ open: false, title: '', body: '', priority: 'normal' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar circular.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Selector de asignatura asignada */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="teacher-content-course" className="text-xs font-semibold text-slate-700">
            Asignatura asignada:
          </label>
          <select
            id="teacher-content-course"
            value={activeCourse.id}
            onChange={(e) => onSelectCourse(e.target.value)}
            className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-sm font-medium text-[#10243E]"
          >
            {assignedCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.name} ({c.room})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded bg-[#F1F3F6] p-1" role="tablist" aria-label="Tipo de contenido docente">
          {[
            { id: 'assignments', label: `Tareas (${assignments.length})`, icon: ListChecks },
            { id: 'modules', label: `Módulos (${modules.length})`, icon: BookOpen },
            { id: 'guides', label: `Guías (${guides.length})`, icon: FileText },
            { id: 'announcements', label: `Circulares (${announcements.length})`, icon: Megaphone },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={subTab === tab.id}
                onClick={() => setSubTab(tab.id as ContentSubTab)}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  subTab === tab.id
                    ? 'bg-[#10243E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLocked && subTab !== 'announcements' && (
        <div className="flex items-center gap-2.5 rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-sm text-[#6B1D2F]">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            El {bimestreControl.label} está cerrado por Dirección y Registro Académico. La edición de módulos, guías y tareas de este bimestre está bloqueada.
          </span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-md border border-[#6B1D2F]/30 bg-[#F9EFF1] px-4 py-3 text-xs font-medium text-[#6B1D2F]"
        >
          {errorMsg}
        </div>
      )}

      {/* TAREAS */}
      {subTab === 'assignments' && (
        <section className="rounded-md border border-[#DCE1E8] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-[#10243E]">
                Tareas en Plataforma — {activeCourse.name} ({bimestreControl.label})
              </h3>
              <p className="text-xs text-slate-500">
                Ponderación total en tareas: <span className="font-mono-tabular font-semibold text-slate-800">{assignedPointsTotal} pts</span> (se suma automáticamente a Zona en Clase, tope 70 pts).
              </p>
            </div>
            <button
              type="button"
              disabled={isLocked}
              onClick={() =>
                setAssignmentModal({
                  open: true,
                  title: '',
                  instructions: '',
                  dueDate: '2026-03-12',
                  maxPoints: 10,
                })
              }
              className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#19355A] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva tarea
            </button>
          </div>

          <div className="divide-y divide-[#EEF1F5]">
            {assignments.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No hay tareas creadas para este curso en {bimestreControl.label}.
              </p>
            ) : (
              assignments.map((asg) => {
                const subCount = db.submissions.filter((s) => s.assignmentId === asg.id).length;
                const gradedCount = db.submissions.filter(
                  (s) => s.assignmentId === asg.id && s.score !== null
                ).length;

                return (
                  <div key={asg.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-[#10243E]">
                          {asg.maxPoints} pts
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Entrega: <span className="font-mono-tabular">{formatShortDate(asg.dueDate)}</span></span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {subCount} entrega(s) · {gradedCount} calificada(s)
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-slate-900">{asg.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{asg.instructions}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isLocked}
                        aria-label={`Editar tarea ${asg.title}`}
                        onClick={() =>
                          setAssignmentModal({
                            open: true,
                            id: asg.id,
                            title: asg.title,
                            instructions: asg.instructions,
                            dueDate: asg.dueDate,
                            maxPoints: asg.maxPoints,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={isLocked}
                        aria-label={`Eliminar tarea ${asg.title}`}
                        onClick={() =>
                          setPendingDelete({
                            kind: 'assignments',
                            id: asg.id,
                            label: asg.title,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#6B1D2F]/30 px-2.5 py-1.5 text-xs font-medium text-[#6B1D2F] hover:bg-[#F9EFF1] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* MÓDULOS */}
      {subTab === 'modules' && (
        <section className="rounded-md border border-[#DCE1E8] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#10243E]">
              Módulos Temáticos — {activeCourse.name} ({bimestreControl.label})
            </h3>
            <button
              type="button"
              disabled={isLocked}
              onClick={() =>
                setModuleModal({
                  open: true,
                  order: modules.length + 1,
                  title: '',
                  summary: '',
                  topicsText: '',
                })
              }
              className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#19355A] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nuevo módulo
            </button>
          </div>
          <div className="divide-y divide-[#EEF1F5]">
            {modules.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No hay módulos registrados para {bimestreControl.label}.
              </p>
            ) : (
              modules.map((mod) => (
                <div key={mod.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500">
                      Módulo {mod.order} · Actualizado{' '}
                      <span className="font-mono-tabular">{formatShortDate(mod.updatedAt)}</span>
                    </p>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{mod.title}</h4>
                    <p className="mt-1 text-xs text-slate-600">{mod.summary}</p>
                    {mod.topics.length > 0 && (
                      <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                        {mod.topics.map((t, idx) => (
                          <li key={idx}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isLocked}
                      aria-label={`Editar módulo ${mod.title}`}
                      onClick={() =>
                        setModuleModal({
                          open: true,
                          id: mod.id,
                          order: mod.order,
                          title: mod.title,
                          summary: mod.summary,
                          topicsText: mod.topics.join('\n'),
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={isLocked}
                      aria-label={`Eliminar módulo ${mod.title}`}
                      onClick={() =>
                        setPendingDelete({ kind: 'modules', id: mod.id, label: mod.title })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#6B1D2F]/30 px-2.5 py-1.5 text-xs font-medium text-[#6B1D2F] hover:bg-[#F9EFF1] disabled:opacity-45"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* GUÍAS */}
      {subTab === 'guides' && (
        <section className="rounded-md border border-[#DCE1E8] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#10243E]">
              Guías de Estudio Descargables — {activeCourse.name} ({bimestreControl.label})
            </h3>
            <button
              type="button"
              disabled={isLocked}
              onClick={() =>
                setGuideModal({
                  open: true,
                  moduleId: modules[0]?.id ?? '',
                  title: '',
                  description: '',
                  fileName: `${activeCourse.code.replace('-', '')}_Guia_${bimestre}.txt`,
                  content: '',
                })
              }
              className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#19355A] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva guía
            </button>
          </div>
          <div className="divide-y divide-[#EEF1F5]">
            {guides.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No hay guías publicadas en {bimestreControl.label}.
              </p>
            ) : (
              guides.map((guide) => (
                <div key={guide.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono-tabular text-xs text-slate-500">
                      {guide.fileName} · Publicada {formatShortDate(guide.publishedAt)}
                    </p>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{guide.title}</h4>
                    <p className="mt-1 text-xs text-slate-600">{guide.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadTextFile(guide.fileName, guide.content)}
                      className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] px-2.5 py-1.5 text-xs font-medium text-[#10243E] hover:bg-[#EDF1F7]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Descargar
                    </button>
                    <button
                      type="button"
                      disabled={isLocked}
                      aria-label={`Editar guía ${guide.title}`}
                      onClick={() =>
                        setGuideModal({
                          open: true,
                          id: guide.id,
                          moduleId: guide.moduleId ?? '',
                          title: guide.title,
                          description: guide.description,
                          fileName: guide.fileName,
                          content: guide.content,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={isLocked}
                      aria-label={`Eliminar guía ${guide.title}`}
                      onClick={() =>
                        setPendingDelete({ kind: 'guides', id: guide.id, label: guide.title })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#6B1D2F]/30 px-2.5 py-1.5 text-xs font-medium text-[#6B1D2F] hover:bg-[#F9EFF1] disabled:opacity-45"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* CIRCULARES */}
      {subTab === 'announcements' && (
        <section className="rounded-md border border-[#DCE1E8] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#10243E]">
              Circulares y Avisos — {activeCourse.name}
            </h3>
            <button
              type="button"
              onClick={() =>
                setAnnouncementModal({ open: true, title: '', body: '', priority: 'normal' })
              }
              className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva circular
            </button>
          </div>
          <div className="divide-y divide-[#EEF1F5]">
            {announcements.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Aún no ha publicado circulares en esta asignatura.
              </p>
            ) : (
              announcements.map((ann) => (
                <div key={ann.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular">{formatShortDate(ann.date)}</span>
                      {ann.priority === 'importante' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#6B1D2F]">Prioridad importante</span>
                        </>
                      )}
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{ann.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.body}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Editar circular ${ann.title}`}
                      onClick={() =>
                        setAnnouncementModal({
                          open: true,
                          id: ann.id,
                          title: ann.title,
                          body: ann.body,
                          priority: ann.priority,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar circular ${ann.title}`}
                      onClick={() =>
                        setPendingDelete({
                          kind: 'announcements',
                          id: ann.id,
                          label: ann.title,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-[#6B1D2F]/30 px-2.5 py-1.5 text-xs font-medium text-[#6B1D2F] hover:bg-[#F9EFF1]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* MODAL TAREA */}
      {assignmentModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-assignment-title">
          <div className="w-full max-w-lg rounded-md border border-[#DCE1E8] bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-[#DCE1E8] px-5 py-4">
              <h3 id="modal-assignment-title" className="text-base font-semibold text-[#10243E]">
                {assignmentModal.id ? 'Editar tarea' : 'Nueva tarea'} · {activeCourse.code}
              </h3>
              <button type="button" onClick={() => setAssignmentModal((p) => ({ ...p, open: false }))} aria-label="Cerrar" className="rounded p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitAssignment} className="space-y-4 p-5">
              <div>
                <label htmlFor="asg-title" className="mb-1 block text-xs font-semibold text-slate-700">Título de la tarea</label>
                <input
                  id="asg-title"
                  type="text"
                  required
                  value={assignmentModal.title}
                  onChange={(e) => setAssignmentModal((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="asg-points" className="mb-1 block text-xs font-semibold text-slate-700">Puntaje máximo (Zona)</label>
                  <input
                    id="asg-points"
                    type="number"
                    min={1}
                    max={70}
                    required
                    value={assignmentModal.maxPoints}
                    onChange={(e) => setAssignmentModal((p) => ({ ...p, maxPoints: Number(e.target.value) }))}
                    className="font-mono-tabular w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="asg-due" className="mb-1 block text-xs font-semibold text-slate-700">Fecha límite</label>
                  <input
                    id="asg-due"
                    type="date"
                    required
                    value={assignmentModal.dueDate}
                    onChange={(e) => setAssignmentModal((p) => ({ ...p, dueDate: e.target.value }))}
                    className="font-mono-tabular w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="asg-inst" className="mb-1 block text-xs font-semibold text-slate-700">Instrucciones</label>
                <textarea
                  id="asg-inst"
                  rows={3}
                  value={assignmentModal.instructions}
                  onChange={(e) => setAssignmentModal((p) => ({ ...p, instructions: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-[#DCE1E8] pt-4">
                <button type="button" onClick={() => setAssignmentModal((p) => ({ ...p, open: false }))} className="rounded border border-[#DCE1E8] px-4 py-2 text-sm text-slate-700">
                  Cancelar
                </button>
                <button type="submit" className="rounded bg-[#10243E] px-4 py-2 text-sm font-medium text-white hover:bg-[#19355A]">
                  Guardar tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MÓDULO */}
      {moduleModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-module-title">
          <div className="w-full max-w-lg rounded-md border border-[#DCE1E8] bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-[#DCE1E8] px-5 py-4">
              <h3 id="modal-module-title" className="text-base font-semibold text-[#10243E]">
                {moduleModal.id ? 'Editar módulo' : 'Nuevo módulo'} · {activeCourse.code}
              </h3>
              <button type="button" onClick={() => setModuleModal((p) => ({ ...p, open: false }))} aria-label="Cerrar" className="rounded p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitModule} className="space-y-4 p-5">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label htmlFor="mod-order" className="mb-1 block text-xs font-semibold text-slate-700">Orden</label>
                  <input
                    id="mod-order"
                    type="number"
                    min={1}
                    required
                    value={moduleModal.order}
                    onChange={(e) => setModuleModal((p) => ({ ...p, order: Number(e.target.value) }))}
                    className="font-mono-tabular w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor="mod-title" className="mb-1 block text-xs font-semibold text-slate-700">Título del módulo</label>
                  <input
                    id="mod-title"
                    type="text"
                    required
                    value={moduleModal.title}
                    onChange={(e) => setModuleModal((p) => ({ ...p, title: e.target.value }))}
                    className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="mod-summary" className="mb-1 block text-xs font-semibold text-slate-700">Resumen</label>
                <textarea
                  id="mod-summary"
                  rows={2}
                  value={moduleModal.summary}
                  onChange={(e) => setModuleModal((p) => ({ ...p, summary: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="mod-topics" className="mb-1 block text-xs font-semibold text-slate-700">Subtemas (uno por línea)</label>
                <textarea
                  id="mod-topics"
                  rows={3}
                  value={moduleModal.topicsText}
                  onChange={(e) => setModuleModal((p) => ({ ...p, topicsText: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-[#DCE1E8] pt-4">
                <button type="button" onClick={() => setModuleModal((p) => ({ ...p, open: false }))} className="rounded border border-[#DCE1E8] px-4 py-2 text-sm text-slate-700">
                  Cancelar
                </button>
                <button type="submit" className="rounded bg-[#10243E] px-4 py-2 text-sm font-medium text-white hover:bg-[#19355A]">
                  Guardar módulo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GUÍA */}
      {guideModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-guide-title">
          <div className="w-full max-w-lg rounded-md border border-[#DCE1E8] bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-[#DCE1E8] px-5 py-4">
              <h3 id="modal-guide-title" className="text-base font-semibold text-[#10243E]">
                {guideModal.id ? 'Editar guía descargable' : 'Nueva guía descargable'}
              </h3>
              <button type="button" onClick={() => setGuideModal((p) => ({ ...p, open: false }))} aria-label="Cerrar" className="rounded p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitGuide} className="space-y-4 p-5">
              <div>
                <label htmlFor="gd-title" className="mb-1 block text-xs font-semibold text-slate-700">Título de la guía</label>
                <input
                  id="gd-title"
                  type="text"
                  required
                  value={guideModal.title}
                  onChange={(e) => setGuideModal((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gd-file" className="mb-1 block text-xs font-semibold text-slate-700">Nombre de archivo</label>
                  <input
                    id="gd-file"
                    type="text"
                    required
                    value={guideModal.fileName}
                    onChange={(e) => setGuideModal((p) => ({ ...p, fileName: e.target.value }))}
                    className="font-mono-tabular w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="gd-mod" className="mb-1 block text-xs font-semibold text-slate-700">Módulo asociado</label>
                  <select
                    id="gd-mod"
                    value={guideModal.moduleId}
                    onChange={(e) => setGuideModal((p) => ({ ...p, moduleId: e.target.value }))}
                    className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                  >
                    <option value="">General del curso</option>
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        Módulo {m.order}: {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="gd-desc" className="mb-1 block text-xs font-semibold text-slate-700">Descripción breve</label>
                <input
                  id="gd-desc"
                  type="text"
                  value={guideModal.description}
                  onChange={(e) => setGuideModal((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="gd-content" className="mb-1 block text-xs font-semibold text-slate-700">Contenido descargable</label>
                <textarea
                  id="gd-content"
                  rows={4}
                  required
                  value={guideModal.content}
                  onChange={(e) => setGuideModal((p) => ({ ...p, content: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-[#DCE1E8] pt-4">
                <button type="button" onClick={() => setGuideModal((p) => ({ ...p, open: false }))} className="rounded border border-[#DCE1E8] px-4 py-2 text-sm text-slate-700">
                  Cancelar
                </button>
                <button type="submit" className="rounded bg-[#10243E] px-4 py-2 text-sm font-medium text-white hover:bg-[#19355A]">
                  Guardar guía
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CIRCULAR */}
      {announcementModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-ann-title">
          <div className="w-full max-w-lg rounded-md border border-[#DCE1E8] bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-[#DCE1E8] px-5 py-4">
              <h3 id="modal-ann-title" className="text-base font-semibold text-[#10243E]">
                {announcementModal.id ? 'Editar circular' : 'Nueva circular'} · {activeCourse.code}
              </h3>
              <button type="button" onClick={() => setAnnouncementModal((p) => ({ ...p, open: false }))} aria-label="Cerrar" className="rounded p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitAnnouncement} className="space-y-4 p-5">
              <div>
                <label htmlFor="ann-title" className="mb-1 block text-xs font-semibold text-slate-700">Asunto</label>
                <input
                  id="ann-title"
                  type="text"
                  required
                  value={announcementModal.title}
                  onChange={(e) => setAnnouncementModal((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ann-priority" className="mb-1 block text-xs font-semibold text-slate-700">Prioridad</label>
                <select
                  id="ann-priority"
                  value={announcementModal.priority}
                  onChange={(e) =>
                    setAnnouncementModal((p) => ({
                      ...p,
                      priority: e.target.value as 'normal' | 'importante',
                    }))
                  }
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                >
                  <option value="normal">Normal</option>
                  <option value="importante">Importante</option>
                </select>
              </div>
              <div>
                <label htmlFor="ann-body" className="mb-1 block text-xs font-semibold text-slate-700">Mensaje</label>
                <textarea
                  id="ann-body"
                  rows={4}
                  required
                  value={announcementModal.body}
                  onChange={(e) => setAnnouncementModal((p) => ({ ...p, body: e.target.value }))}
                  className="w-full rounded border border-[#DCE1E8] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-[#DCE1E8] pt-4">
                <button type="button" onClick={() => setAnnouncementModal((p) => ({ ...p, open: false }))} className="rounded border border-[#DCE1E8] px-4 py-2 text-sm text-slate-700">
                  Cancelar
                </button>
                <button type="submit" className="rounded bg-[#10243E] px-4 py-2 text-sm font-medium text-white hover:bg-[#19355A]">
                  Publicar circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIÁLOGO DE CONFIRMACIÓN AL ELIMINAR */}
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Confirmar eliminación"
        description={
          pendingDelete?.kind === 'assignments'
            ? `¿Desea eliminar la tarea "${pendingDelete.label}"? Sus entregas calificadas se retirarán y la Zona de los estudiantes se recalculará automáticamente.`
            : `¿Desea eliminar permanentemente "${pendingDelete?.label ?? ''}"? Esta acción no se puede deshacer.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

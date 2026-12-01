import { useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  LayoutDashboard,
} from 'lucide-react';
import type {
  AcademicDatabase,
  Announcement,
  Assignment,
  AttendanceStatus,
  BimestreId,
  CourseModule,
  SessionUser,
  StudyGuide,
} from '../../types/academic';
import { BIMESTRE_IDS, getCourseStatistics } from '../../utils/grades';
import { AppShell, type NavItem } from '../common/AppShell';
import { TeacherAttendanceManager } from './TeacherAttendanceManager';
import { TeacherContentManager } from './TeacherContentManager';
import { TeacherGradebook } from './TeacherGradebook';
import { TeacherSubmissionsReview } from './TeacherSubmissionsReview';

interface TeacherPortalProps {
  db: AcademicDatabase;
  session: SessionUser;
  onSignOut: () => void;
  actions: {
    saveModule: (payload: Omit<CourseModule, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
    deleteModule: (id: string) => Promise<void>;
    saveGuide: (payload: Omit<StudyGuide, 'id' | 'publishedAt'> & { id?: string }) => Promise<void>;
    deleteGuide: (id: string) => Promise<void>;
    saveAssignment: (payload: Omit<Assignment, 'id' | 'createdAt'> & { id?: string }) => Promise<void>;
    deleteAssignment: (id: string) => Promise<void>;
    saveAnnouncement: (payload: Omit<Announcement, 'id' | 'date'> & { id?: string }) => Promise<void>;
    deleteAnnouncement: (id: string) => Promise<void>;
    gradeSubmission: (payload: {
      submissionId: string;
      score: number;
      teacherFeedback: string;
    }) => Promise<void>;
    updateGradeEntry: (payload: {
      studentId: string;
      courseId: string;
      bimestre: BimestreId;
      classZone?: number;
      examScore?: number;
    }) => Promise<void>;
    saveCourseAttendance: (payload: {
      courseId: string;
      date: string;
      entries: Array<{ studentId: string; status: AttendanceStatus; note: string }>;
    }) => Promise<void>;
  };
}

export function TeacherPortal({ db, session, onSignOut, actions }: TeacherPortalProps) {
  const teacher = db.teachers.find((t) => t.id === session.id) ?? db.teachers[0];
  const assignedCourses = db.courses.filter((c) => c.teacherId === teacher?.id);

  const [activeTab, setActiveTab] = useState<string>('summary');
  const [bimestre, setBimestre] = useState<BimestreId>('B1');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(assignedCourses[0]?.id ?? '');

  if (!teacher) return null;

  const statsList = assignedCourses.map((c) => getCourseStatistics(db, c, bimestre));
  const pendingReviewTotal = statsList.reduce((acc, s) => acc + s.pendingSubmissionsCount, 0);

  const navItems: NavItem[] = [
    { id: 'summary', label: 'Mis Asignaturas', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'content', label: 'Contenidos y Tareas', icon: <BookOpen className="h-4 w-4" /> },
    {
      id: 'submissions',
      label: 'Revisar Entregas',
      icon: <FileCheck2 className="h-4 w-4" />,
      badgeCount: pendingReviewTotal,
    },
    { id: 'attendance', label: 'Pase de Asistencia', icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'gradebook', label: 'Cuadro de Notas', icon: <FileSpreadsheet className="h-4 w-4" /> },
  ];

  const headerRight = activeTab !== 'gradebook' && activeTab !== 'attendance' && (
    <div className="flex items-center gap-2">
      <label htmlFor="teacher-bimestre-select" className="hidden text-xs font-medium text-slate-600 sm:inline">
        Bimestre:
      </label>
      <select
        id="teacher-bimestre-select"
        value={bimestre}
        onChange={(e) => setBimestre(e.target.value as BimestreId)}
        className="rounded border border-[#DCE1E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#10243E]"
      >
        {BIMESTRE_IDS.map((b) => (
          <option key={b} value={b}>
            {b} · {db.bimestres[b].label} {db.bimestres[b].isOpen ? '' : '(Cerrado)'}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <AppShell
      session={session}
      portalLabel="Portal Docente"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={setActiveTab}
      onSignOut={onSignOut}
      headerRight={headerRight}
    >
      {activeTab === 'summary' && (
        <div className="space-y-6">
          <section className="rounded-md border border-[#DCE1E8] bg-white px-5 py-4">
            <p className="text-xs font-medium text-slate-500">
              Catedrático titular · Código <span className="font-mono-tabular">{teacher.code}</span> · {teacher.specialty}
            </p>
            <h2 className="font-serif-institutional mt-0.5 text-xl font-bold text-[#10243E]">
              {teacher.fullName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Tiene {assignedCourses.length} asignatura(s) asignada(s) en 4to. Bachillerato Sección "A" ({db.students.length} estudiantes).
            </p>
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {statsList.map((st) => (
              <article
                key={st.course.id}
                className="flex flex-col justify-between rounded-md border border-[#DCE1E8] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#10243E]">
                      {st.course.code}
                    </span>
                    <span>
                      {st.course.room} · {st.course.weeklyHours} h/sem
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900">{st.course.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {st.course.description}
                  </p>

                  <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[#EEF1F5] pt-3.5 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Promedio ({bimestre})</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-bold text-[#10243E]">
                        {st.average.toFixed(1)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Aprobación</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-bold text-[#157347]">
                        {st.approvedCount}/{db.students.length} ({st.passRate}%)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Por calificar</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-bold text-[#B45309]">
                        {st.pendingSubmissionsCount}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EEF1F5] pt-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(st.course.id);
                      setActiveTab('gradebook');
                    }}
                    className="rounded bg-[#10243E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19355A] whitespace-nowrap"
                  >
                    Cuadro de notas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(st.course.id);
                      setActiveTab('content');
                    }}
                    className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Contenidos y tareas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(st.course.id);
                      setActiveTab('attendance');
                    }}
                    className="rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Asistencia
                  </button>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {activeTab === 'content' && (
        <TeacherContentManager
          db={db}
          teacher={teacher}
          assignedCourses={assignedCourses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          bimestre={bimestre}
          actions={actions}
        />
      )}

      {activeTab === 'submissions' && (
        <TeacherSubmissionsReview
          db={db}
          assignedCourses={assignedCourses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          bimestre={bimestre}
          onGradeSubmission={actions.gradeSubmission}
        />
      )}

      {activeTab === 'attendance' && (
        <TeacherAttendanceManager
          db={db}
          assignedCourses={assignedCourses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          onSaveAttendance={actions.saveCourseAttendance}
        />
      )}

      {activeTab === 'gradebook' && (
        <TeacherGradebook
          db={db}
          assignedCourses={assignedCourses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          bimestre={bimestre}
          onUpdateGradeEntry={actions.updateGradeEntry}
        />
      )}
    </AppShell>
  );
}

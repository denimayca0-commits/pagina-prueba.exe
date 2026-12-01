import { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileSpreadsheet,
  Home,
  ListChecks,
} from 'lucide-react';
import type {
  AcademicDatabase,
  BimestreId,
  PeriodSelection,
  SessionUser,
} from '../../types/academic';
import { BIMESTRE_IDS } from '../../utils/grades';
import { AppShell, type NavItem } from '../common/AppShell';
import { ReportCardView } from '../common/ReportCardView';
import { StudentAssignments } from './StudentAssignments';
import { StudentAttendance } from './StudentAttendance';
import { StudentCourses } from './StudentCourses';
import { StudentOverview } from './StudentOverview';
import { StudentSchedule } from './StudentSchedule';

interface StudentPortalProps {
  db: AcademicDatabase;
  session: SessionUser;
  onSignOut: () => void;
  onSubmitAssignment: (payload: {
    assignmentId: string;
    studentId: string;
    fileName: string | null;
    fileUrl: string | null;
    fileDataUrl?: string | null;
    studentComment: string;
  }) => Promise<void>;
}

export function StudentPortal({
  db,
  session,
  onSignOut,
  onSubmitAssignment,
}: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [bimestre, setBimestre] = useState<BimestreId>('B1');
  const [reportPeriod, setReportPeriod] = useState<PeriodSelection>('B1');

  const student = db.students.find((s) => s.id === session.id) ?? db.students[0];
  if (!student) return null;

  const submittedIds = new Set(
    db.submissions.filter((s) => s.studentId === student.id).map((s) => s.assignmentId)
  );
  const pendingCount = db.assignments.filter(
    (a) => a.bimestre === bimestre && !submittedIds.has(a.id)
  ).length;

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Inicio', icon: <Home className="h-4 w-4" /> },
    { id: 'courses', label: 'Cursos y Guías', icon: <BookOpen className="h-4 w-4" /> },
    {
      id: 'assignments',
      label: 'Tareas y Entregas',
      icon: <ListChecks className="h-4 w-4" />,
      badgeCount: pendingCount,
    },
    { id: 'schedule', label: 'Horario Semanal', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'attendance', label: 'Asistencia', icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'report', label: 'Boleta de Notas', icon: <FileSpreadsheet className="h-4 w-4" /> },
  ];

  const headerRight = activeTab !== 'report' && activeTab !== 'schedule' && (
    <div className="flex items-center gap-2">
      <label htmlFor="student-bimestre-select" className="hidden text-xs font-medium text-slate-600 sm:inline">
        Período:
      </label>
      <select
        id="student-bimestre-select"
        value={bimestre}
        onChange={(e) => {
          const next = e.target.value as BimestreId;
          setBimestre(next);
          setReportPeriod(next);
        }}
        className="rounded border border-[#DCE1E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#10243E]"
      >
        {BIMESTRE_IDS.map((b) => (
          <option key={b} value={b}>
            {b} · {db.bimestres[b].label}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <AppShell
      session={session}
      portalLabel="Portal Estudiantil"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={setActiveTab}
      onSignOut={onSignOut}
      headerRight={headerRight}
    >
      {activeTab === 'overview' && (
        <StudentOverview
          db={db}
          student={student}
          bimestre={bimestre}
          onNavigate={setActiveTab}
        />
      )}
      {activeTab === 'courses' && (
        <StudentCourses db={db} student={student} bimestre={bimestre} />
      )}
      {activeTab === 'assignments' && (
        <StudentAssignments
          db={db}
          student={student}
          bimestre={bimestre}
          onSubmitAssignment={onSubmitAssignment}
        />
      )}
      {activeTab === 'schedule' && <StudentSchedule db={db} />}
      {activeTab === 'attendance' && <StudentAttendance db={db} student={student} />}
      {activeTab === 'report' && (
        <ReportCardView
          db={db}
          student={student}
          period={reportPeriod}
          onPeriodChange={setReportPeriod}
        />
      )}
    </AppShell>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { applyInstitutionTheme, INSTITUTION_CONFIG } from './config/institutionConfig';
import { PortalLogin } from './components/auth/PortalLogin';
import { DirectorPortal } from './components/director/DirectorPortal';
import { StudentPortal } from './components/student/StudentPortal';
import { TeacherPortal } from './components/teacher/TeacherPortal';
import { academicApi } from './services/api';
import { sessionStorageAdapter } from './services/storage';
import type {
  AcademicDatabase,
  Announcement,
  Assignment,
  AttendanceStatus,
  BimestreId,
  CourseModule,
  SessionUser,
  StudyGuide,
} from './types/academic';

function resolveAutostartSession(db: AcademicDatabase): SessionUser | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart');
  const portal = params.get('portal');
  if (autostart !== '1' && !portal) return null;

  if (portal === 'teacher') {
    const tc = db.teachers[0];
    return tc
      ? {
          role: 'teacher',
          id: tc.id,
          fullName: tc.fullName,
          email: tc.email,
          subtitle: `${tc.code} · ${tc.specialty}`,
        }
      : null;
  }

  if (portal === 'director') {
    return {
      role: 'director',
      id: 'dir-01',
      fullName: INSTITUTION_CONFIG.directorName,
      email: `direccion@${INSTITUTION_CONFIG.emailDomain}`,
      subtitle: INSTITUTION_CONFIG.directorTitle,
    };
  }

  const st = db.students[0];
  return st
    ? {
        role: 'student',
        id: st.id,
        fullName: st.fullName,
        email: st.email,
        subtitle: `Carné ${st.carnet} · ${st.section}`,
      }
    : null;
}

export default function App() {
  const [db, setDb] = useState<AcademicDatabase | null>(null);
  const [session, setSession] = useState<SessionUser | null>(null);

  useEffect(() => {
    applyInstitutionTheme(INSTITUTION_CONFIG);
    let mounted = true;
    academicApi.getDatabase().then((loaded) => {
      if (!mounted) return;
      setDb(loaded);
      const urlSession = resolveAutostartSession(loaded);
      if (urlSession) {
        setSession(urlSession);
      } else {
        setSession(sessionStorageAdapter.read());
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = useCallback((nextSession: SessionUser) => {
    setSession(nextSession);
    sessionStorageAdapter.write(nextSession);
  }, []);

  const handleSignOut = useCallback(() => {
    setSession(null);
    sessionStorageAdapter.write(null);
  }, []);

  // --- Handlers conectados a academicApi ---

  const handleSubmitAssignment = useCallback(
    async (payload: {
      assignmentId: string;
      studentId: string;
      fileName: string | null;
      fileUrl: string | null;
      fileDataUrl?: string | null;
      studentComment: string;
    }) => {
      const updated = await academicApi.submitAssignment(payload);
      setDb(updated);
    },
    []
  );

  const teacherActions = {
    saveModule: async (payload: Omit<CourseModule, 'id' | 'updatedAt'> & { id?: string }) => {
      setDb(await academicApi.saveModule(payload));
    },
    deleteModule: async (id: string) => {
      setDb(await academicApi.deleteModule(id));
    },
    saveGuide: async (payload: Omit<StudyGuide, 'id' | 'publishedAt'> & { id?: string }) => {
      setDb(await academicApi.saveGuide(payload));
    },
    deleteGuide: async (id: string) => {
      setDb(await academicApi.deleteGuide(id));
    },
    saveAssignment: async (payload: Omit<Assignment, 'id' | 'createdAt'> & { id?: string }) => {
      setDb(await academicApi.saveAssignment(payload));
    },
    deleteAssignment: async (id: string) => {
      setDb(await academicApi.deleteAssignment(id));
    },
    saveAnnouncement: async (payload: Omit<Announcement, 'id' | 'date'> & { id?: string }) => {
      setDb(await academicApi.saveAnnouncement(payload));
    },
    deleteAnnouncement: async (id: string) => {
      setDb(await academicApi.deleteAnnouncement(id));
    },
    gradeSubmission: async (payload: {
      submissionId: string;
      score: number;
      teacherFeedback: string;
    }) => {
      setDb(await academicApi.gradeSubmission(payload));
    },
    updateGradeEntry: async (payload: {
      studentId: string;
      courseId: string;
      bimestre: BimestreId;
      classZone?: number;
      examScore?: number;
    }) => {
      setDb(await academicApi.updateGradeEntry(payload));
    },
    saveCourseAttendance: async (payload: {
      courseId: string;
      date: string;
      entries: Array<{ studentId: string; status: AttendanceStatus; note: string }>;
    }) => {
      setDb(await academicApi.saveCourseAttendance(payload));
    },
  };

  const handleToggleSolvency = useCallback(async (studentId: string) => {
    setDb(await academicApi.toggleStudentSolvency(studentId));
  }, []);

  const handleSetBimestreOpen = useCallback(async (bimestre: BimestreId, isOpen: boolean) => {
    setDb(await academicApi.setBimestreOpenState(bimestre, isOpen));
  }, []);

  if (!db) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] text-sm text-slate-600">
        Cargando sistema académico...
      </div>
    );
  }

  if (!session) {
    return <PortalLogin db={db} onLogin={handleLogin} />;
  }

  if (session.role === 'student') {
    return (
      <StudentPortal
        db={db}
        session={session}
        onSignOut={handleSignOut}
        onSubmitAssignment={handleSubmitAssignment}
      />
    );
  }

  if (session.role === 'teacher') {
    return (
      <TeacherPortal
        db={db}
        session={session}
        onSignOut={handleSignOut}
        actions={teacherActions}
      />
    );
  }

  return (
    <DirectorPortal
      db={db}
      session={session}
      onSignOut={handleSignOut}
      onToggleSolvency={handleToggleSolvency}
      onSetBimestreOpen={handleSetBimestreOpen}
    />
  );
}

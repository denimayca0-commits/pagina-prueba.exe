import { INSTITUTION_CONFIG } from '../config/institutionConfig';
import type {
  AcademicDatabase,
  Announcement,
  Assignment,
  AttendanceRecord,
  AttendanceStatus,
  BimestreId,
  CourseModule,
  SolvencyStatus,
  StudyGuide,
  Submission,
} from '../types/academic';
import { clampNumber, MAX_EXAM, MAX_ZONE, validateSubmissionInput } from '../utils/grades';
import { localDatabaseStorage } from './storage';

/**
 * Capa de servicios académicos (Repository / API Client).
 *
 * Todas las operaciones son asíncronas y devuelven el estado actualizado o lanzan
 * errores de dominio claros. Para migrar a Supabase / PostgreSQL, reemplace el cuerpo
 * de cada método por consultas SQL/RPC contra las tablas equivalentes:
 * - students, teachers, courses, course_modules, study_guides
 * - assignments, submissions, announcements, attendance_records
 * - grade_entries, bimestre_controls
 */

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function assertBimestreOpen(db: AcademicDatabase, bimestre: BimestreId): void {
  if (!db.bimestres[bimestre]?.isOpen) {
    throw new Error(
      `El ${db.bimestres[bimestre]?.label ?? bimestre} se encuentra cerrado por Dirección y Registro Académico. No se permiten modificaciones.`
    );
  }
}

export const academicApi = {
  async getDatabase(): Promise<AcademicDatabase> {
    return localDatabaseStorage.read();
  },

  async resetDatabase(): Promise<AcademicDatabase> {
    return localDatabaseStorage.reset();
  },

  // --- PORTAL ESTUDIANTIL: ENTREGAS DE TAREAS ---

  async submitAssignment(payload: {
    assignmentId: string;
    studentId: string;
    fileName: string | null;
    fileUrl: string | null;
    fileDataUrl?: string | null;
    studentComment: string;
  }): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const assignment = db.assignments.find((a) => a.id === payload.assignmentId);
    if (!assignment) {
      throw new Error('La tarea seleccionada no existe.');
    }
    assertBimestreOpen(db, assignment.bimestre);

    const validation = validateSubmissionInput(payload.fileName, payload.fileUrl);
    if (!validation.valid) {
      throw new Error(validation.error ?? 'Adjunte un archivo o enlace válido.');
    }

    const existingIdx = db.submissions.findIndex(
      (s) => s.assignmentId === payload.assignmentId && s.studentId === payload.studentId
    );
    const today = new Date().toISOString().slice(0, 10);

    if (existingIdx >= 0) {
      const current = db.submissions[existingIdx];
      if (current.score !== null) {
        throw new Error('Esta tarea ya fue calificada por el docente y no puede sobrescribirse.');
      }
      db.submissions[existingIdx] = {
        ...current,
        submittedAt: today,
        fileName: validation.normalizedFileName,
        fileUrl: validation.normalizedUrl,
        fileDataUrl: payload.fileDataUrl ?? current.fileDataUrl ?? null,
        studentComment: payload.studentComment.trim(),
      };
    } else {
      const newSub: Submission = {
        id: generateId('sub'),
        assignmentId: payload.assignmentId,
        studentId: payload.studentId,
        submittedAt: today,
        fileName: validation.normalizedFileName,
        fileUrl: validation.normalizedUrl,
        fileDataUrl: payload.fileDataUrl ?? null,
        studentComment: payload.studentComment.trim(),
        score: null,
        teacherFeedback: '',
        gradedAt: null,
      };
      db.submissions.push(newSub);
    }

    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DOCENTE: CRUD MÓDULOS ---

  async saveModule(
    payload: Omit<CourseModule, 'id' | 'updatedAt'> & { id?: string }
  ): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    assertBimestreOpen(db, payload.bimestre);

    const title = payload.title.trim();
    if (!title) throw new Error('El título del módulo es obligatorio.');

    const today = new Date().toISOString().slice(0, 10);
    if (payload.id) {
      db.modules = db.modules.map((m) =>
        m.id === payload.id
          ? {
              ...m,
              title,
              summary: payload.summary.trim(),
              topics: payload.topics.filter((t) => t.trim().length > 0),
              bimestre: payload.bimestre,
              order: payload.order,
              updatedAt: today,
            }
          : m
      );
    } else {
      db.modules.push({
        id: generateId('mod'),
        courseId: payload.courseId,
        bimestre: payload.bimestre,
        order: payload.order,
        title,
        summary: payload.summary.trim(),
        topics: payload.topics.filter((t) => t.trim().length > 0),
        updatedAt: today,
      });
    }

    localDatabaseStorage.write(db);
    return { ...db };
  },

  async deleteModule(moduleId: string): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const target = db.modules.find((m) => m.id === moduleId);
    if (!target) return db;
    assertBimestreOpen(db, target.bimestre);

    db.modules = db.modules.filter((m) => m.id !== moduleId);
    db.guides = db.guides.map((g) => (g.moduleId === moduleId ? { ...g, moduleId: null } : g));
    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DOCENTE: CRUD GUÍAS ---

  async saveGuide(
    payload: Omit<StudyGuide, 'id' | 'publishedAt'> & { id?: string }
  ): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    assertBimestreOpen(db, payload.bimestre);

    const title = payload.title.trim();
    if (!title) throw new Error('El título de la guía es obligatorio.');

    const today = new Date().toISOString().slice(0, 10);
    const safeFileName =
      payload.fileName.trim() || `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;

    if (payload.id) {
      db.guides = db.guides.map((g) =>
        g.id === payload.id
          ? {
              ...g,
              title,
              description: payload.description.trim(),
              fileName: safeFileName,
              content: payload.content.trim(),
              bimestre: payload.bimestre,
              moduleId: payload.moduleId,
            }
          : g
      );
    } else {
      db.guides.push({
        id: generateId('gd'),
        courseId: payload.courseId,
        moduleId: payload.moduleId,
        bimestre: payload.bimestre,
        title,
        description: payload.description.trim(),
        fileName: safeFileName,
        content: payload.content.trim(),
        publishedAt: today,
      });
    }

    localDatabaseStorage.write(db);
    return { ...db };
  },

  async deleteGuide(guideId: string): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const target = db.guides.find((g) => g.id === guideId);
    if (!target) return db;
    assertBimestreOpen(db, target.bimestre);

    db.guides = db.guides.filter((g) => g.id !== guideId);
    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DOCENTE: CRUD TAREAS ---

  async saveAssignment(
    payload: Omit<Assignment, 'id' | 'createdAt'> & { id?: string }
  ): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    assertBimestreOpen(db, payload.bimestre);

    const title = payload.title.trim();
    if (!title) throw new Error('El título de la tarea es obligatorio.');
    const maxPoints = clampNumber(Number(payload.maxPoints), 1, MAX_ZONE);
    if (!payload.dueDate) throw new Error('La fecha de entrega es obligatoria.');

    const today = new Date().toISOString().slice(0, 10);
    if (payload.id) {
      db.assignments = db.assignments.map((a) =>
        a.id === payload.id
          ? {
              ...a,
              title,
              instructions: payload.instructions.trim(),
              dueDate: payload.dueDate,
              maxPoints,
              bimestre: payload.bimestre,
            }
          : a
      );
      // Si el docente redujo el puntaje máximo de la tarea, ajustamos entregas calificadas que lo excedan
      db.submissions = db.submissions.map((s) =>
        s.assignmentId === payload.id && s.score !== null && s.score > maxPoints
          ? { ...s, score: maxPoints }
          : s
      );
    } else {
      db.assignments.push({
        id: generateId('asg'),
        courseId: payload.courseId,
        bimestre: payload.bimestre,
        title,
        instructions: payload.instructions.trim(),
        dueDate: payload.dueDate,
        maxPoints,
        createdAt: today,
      });
    }

    localDatabaseStorage.write(db);
    return { ...db };
  },

  async deleteAssignment(assignmentId: string): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const target = db.assignments.find((a) => a.id === assignmentId);
    if (!target) return db;
    assertBimestreOpen(db, target.bimestre);

    // Al eliminar la tarea también se limpian sus entregas asociadas; la Zona se recalcula sin desfase.
    db.assignments = db.assignments.filter((a) => a.id !== assignmentId);
    db.submissions = db.submissions.filter((s) => s.assignmentId !== assignmentId);

    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DOCENTE: CRUD CIRCULARES ---

  async saveAnnouncement(
    payload: Omit<Announcement, 'id' | 'date'> & { id?: string }
  ): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const title = payload.title.trim();
    const body = payload.body.trim();
    if (!title || !body) {
      throw new Error('El asunto y contenido de la circular son obligatorios.');
    }

    const today = new Date().toISOString().slice(0, 10);
    if (payload.id) {
      db.announcements = db.announcements.map((a) =>
        a.id === payload.id
          ? { ...a, title, body, priority: payload.priority, courseId: payload.courseId }
          : a
      );
    } else {
      db.announcements.unshift({
        id: generateId('ann'),
        courseId: payload.courseId,
        authorId: payload.authorId,
        authorName: payload.authorName,
        authorRole: payload.authorRole,
        title,
        body,
        date: today,
        priority: payload.priority,
      });
    }

    localDatabaseStorage.write(db);
    return { ...db };
  },

  async deleteAnnouncement(announcementId: string): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    db.announcements = db.announcements.filter((a) => a.id !== announcementId);
    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DOCENTE: CALIFICACIÓN DE ENTREGAS Y CUADRO DE NOTAS ---

  async gradeSubmission(payload: {
    submissionId: string;
    score: number;
    teacherFeedback: string;
  }): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const sub = db.submissions.find((s) => s.id === payload.submissionId);
    if (!sub) throw new Error('Entrega no encontrada.');
    const assignment = db.assignments.find((a) => a.id === sub.assignmentId);
    if (!assignment) throw new Error('Tarea asociada no encontrada.');

    assertBimestreOpen(db, assignment.bimestre);

    const safeScore = clampNumber(Number(payload.score), 0, assignment.maxPoints);
    const today = new Date().toISOString().slice(0, 10);

    db.submissions = db.submissions.map((s) =>
      s.id === payload.submissionId
        ? {
            ...s,
            score: safeScore,
            teacherFeedback: payload.teacherFeedback.trim(),
            gradedAt: today,
          }
        : s
    );

    localDatabaseStorage.write(db);
    return { ...db };
  },

  async updateGradeEntry(payload: {
    studentId: string;
    courseId: string;
    bimestre: BimestreId;
    classZone?: number;
    examScore?: number;
  }): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    assertBimestreOpen(db, payload.bimestre);

    const idx = db.gradeEntries.findIndex(
      (g) =>
        g.studentId === payload.studentId &&
        g.courseId === payload.courseId &&
        g.bimestre === payload.bimestre
    );

    if (idx >= 0) {
      const current = db.gradeEntries[idx];
      db.gradeEntries[idx] = {
        ...current,
        classZone:
          payload.classZone !== undefined
            ? clampNumber(Number(payload.classZone), 0, MAX_ZONE)
            : current.classZone,
        examScore:
          payload.examScore !== undefined
            ? clampNumber(Number(payload.examScore), 0, MAX_EXAM)
            : current.examScore,
      };
    } else {
      db.gradeEntries.push({
        id: generateId('ge'),
        studentId: payload.studentId,
        courseId: payload.courseId,
        bimestre: payload.bimestre,
        classZone: clampNumber(Number(payload.classZone ?? 0), 0, MAX_ZONE),
        examScore: clampNumber(Number(payload.examScore ?? 0), 0, MAX_EXAM),
      });
    }

    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DOCENTE: PASE DE ASISTENCIA ---

  async saveCourseAttendance(payload: {
    courseId: string;
    date: string;
    entries: Array<{ studentId: string; status: AttendanceStatus; note: string }>;
  }): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    if (!payload.date) throw new Error('Seleccione una fecha válida.');

    // Reemplaza registros existentes de ese curso y fecha
    db.attendance = db.attendance.filter(
      (r) => !(r.courseId === payload.courseId && r.date === payload.date)
    );

    const newRecords: AttendanceRecord[] = payload.entries.map((entry) => ({
      id: generateId('att'),
      courseId: payload.courseId,
      studentId: entry.studentId,
      date: payload.date,
      status: entry.status,
      note: entry.note.trim(),
    }));

    db.attendance.push(...newRecords);
    localDatabaseStorage.write(db);
    return { ...db };
  },

  // --- PORTAL DIRECCIÓN Y REGISTRO ACADÉMICO ---

  async toggleStudentSolvency(studentId: string): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    db.students = db.students.map((st) => {
      if (st.id !== studentId) return st;
      const nextStatus: SolvencyStatus = st.solvency === 'al_dia' ? 'pendiente' : 'al_dia';
      return {
        ...st,
        solvency: nextStatus,
        solvencyNote:
          nextStatus === 'al_dia'
            ? 'Solvencia actualizada a Al día por Registro Académico.'
            : 'Marcado con saldo pendiente por Registro Académico.',
      };
    });
    localDatabaseStorage.write(db);
    return { ...db };
  },

  async setBimestreOpenState(bimestre: BimestreId, isOpen: boolean): Promise<AcademicDatabase> {
    const db = localDatabaseStorage.read();
    const current = db.bimestres[bimestre];
    if (!current) return db;

    db.bimestres = {
      ...db.bimestres,
      [bimestre]: {
        ...current,
        isOpen,
        closedAt: isOpen ? null : new Date().toISOString().slice(0, 10),
        closedBy: isOpen ? null : INSTITUTION_CONFIG.directorName,
      },
    };

    localDatabaseStorage.write(db);
    return { ...db };
  },
};

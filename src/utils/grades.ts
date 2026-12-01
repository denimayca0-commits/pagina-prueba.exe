import { INSTITUTION_CONFIG } from '../config/institutionConfig';
import type {
  AcademicAlert,
  AcademicDatabase,
  Assignment,
  BimestreId,
  ComputedAnnualGrade,
  ComputedBimestreGrade,
  Course,
  CourseStats,
  GradeEntry,
  Student,
  Submission,
} from '../types/academic';

export const BIMESTRE_IDS: BimestreId[] = ['B1', 'B2', 'B3', 'B4'];

export const PASSING_GRADE = INSTITUTION_CONFIG.evaluationRules.passingGrade; // 60
export const MAX_ZONE = INSTITUTION_CONFIG.evaluationRules.maxZone; // 70
export const MAX_EXAM = INSTITUTION_CONFIG.evaluationRules.maxExam; // 30

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Calcula la suma automática de tareas calificadas en plataforma para un estudiante,
 * curso y bimestre específicos. Si una tarea fue eliminada, ya no existe en `assignments`,
 * por lo que la zona se recalcula siempre sin desfase.
 */
export function calculateTaskZone(
  assignments: Assignment[],
  submissions: Submission[],
  studentId: string,
  courseId: string,
  bimestre: BimestreId
): number {
  const courseBimestreAssignments = assignments.filter(
    (a) => a.courseId === courseId && a.bimestre === bimestre
  );
  if (courseBimestreAssignments.length === 0) return 0;

  const assignmentMap = new Map<string, Assignment>();
  for (const assignment of courseBimestreAssignments) {
    assignmentMap.set(assignment.id, assignment);
  }

  let total = 0;
  for (const sub of submissions) {
    if (sub.studentId !== studentId || sub.score === null) continue;
    const assignment = assignmentMap.get(sub.assignmentId);
    if (!assignment) continue;
    const safeScore = clampNumber(sub.score, 0, assignment.maxPoints);
    total += safeScore;
  }

  return round1(Math.min(MAX_ZONE, total));
}

/**
 * Calcula la calificación completa MINEDUC (0–100) de un bimestre:
 * Zona (0–70) = Tareas calificadas en plataforma + Zona en Clase (con tope estricto de 70)
 * Evaluación Bimestral (0–30)
 * Nota Final (0–100) = redondeo estándar de (Zona + Evaluación), aprobación >= 60.
 */
export function calculateBimestreGrade(
  assignments: Assignment[],
  submissions: Submission[],
  gradeEntries: GradeEntry[],
  studentId: string,
  courseId: string,
  bimestre: BimestreId
): ComputedBimestreGrade {
  const tasksZone = calculateTaskZone(assignments, submissions, studentId, courseId, bimestre);
  const entry = gradeEntries.find(
    (g) => g.studentId === studentId && g.courseId === courseId && g.bimestre === bimestre
  );

  const rawClassZone = clampNumber(entry?.classZone ?? 0, 0, MAX_ZONE);
  const maxAllowedClassZone = round1(Math.max(0, MAX_ZONE - tasksZone));
  const effectiveClassZone = round1(Math.min(rawClassZone, maxAllowedClassZone));
  const zoneOverflowAdjusted = rawClassZone > maxAllowedClassZone;

  const totalZone = round1(Math.min(MAX_ZONE, tasksZone + effectiveClassZone));
  const examScore = round1(clampNumber(entry?.examScore ?? 0, 0, MAX_EXAM));
  const total = Math.round(totalZone + examScore);

  return {
    studentId,
    courseId,
    bimestre,
    tasksZone,
    rawClassZone,
    effectiveClassZone,
    totalZone,
    examScore,
    total,
    approved: total >= PASSING_GRADE,
    zoneOverflowAdjusted,
  };
}

/**
 * Calcula el Consolidado Anual (I–IV Bimestre) para un estudiante y asignatura.
 */
export function calculateAnnualGrade(
  db: AcademicDatabase,
  studentId: string,
  courseId: string
): ComputedAnnualGrade {
  const byBimestre = {} as Record<BimestreId, ComputedBimestreGrade>;
  let sum = 0;

  for (const b of BIMESTRE_IDS) {
    const computed = calculateBimestreGrade(
      db.assignments,
      db.submissions,
      db.gradeEntries,
      studentId,
      courseId,
      b
    );
    byBimestre[b] = computed;
    sum += computed.total;
  }

  const annualAverage = Math.round(sum / BIMESTRE_IDS.length);

  return {
    studentId,
    courseId,
    byBimestre,
    annualAverage,
    approved: annualAverage >= PASSING_GRADE,
  };
}

/**
 * Promedio general de un estudiante en un bimestre determinado.
 */
export function calculateStudentBimestreAverage(
  db: AcademicDatabase,
  studentId: string,
  bimestre: BimestreId
): number {
  if (db.courses.length === 0) return 0;
  let sum = 0;
  for (const course of db.courses) {
    const g = calculateBimestreGrade(
      db.assignments,
      db.submissions,
      db.gradeEntries,
      studentId,
      course.id,
      bimestre
    );
    sum += g.total;
  }
  return round1(sum / db.courses.length);
}

/**
 * Promedio general anual de un estudiante (todas las asignaturas, I–IV).
 */
export function calculateStudentAnnualAverage(db: AcademicDatabase, studentId: string): number {
  if (db.courses.length === 0) return 0;
  let sum = 0;
  for (const course of db.courses) {
    sum += calculateAnnualGrade(db, studentId, course.id).annualAverage;
  }
  return round1(sum / db.courses.length);
}

/**
 * Obtiene todas las alertas académicas (estudiantes con nota < 60 pts en un curso)
 * para el bimestre seleccionado, ordenadas de menor a mayor nota.
 */
export function getAcademicAlerts(db: AcademicDatabase, bimestre: BimestreId): AcademicAlert[] {
  const alerts: AcademicAlert[] = [];
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));

  for (const student of db.students) {
    for (const course of db.courses) {
      const grade = calculateBimestreGrade(
        db.assignments,
        db.submissions,
        db.gradeEntries,
        student.id,
        course.id,
        bimestre
      );
      if (grade.total < PASSING_GRADE) {
        alerts.push({
          student,
          course,
          teacher: teacherMap.get(course.teacherId),
          grade,
        });
      }
    }
  }

  return alerts.sort((a, b) => a.grade.total - b.grade.total);
}

/**
 * Estadísticas consolidadas por asignatura en un bimestre.
 */
export function getCourseStatistics(
  db: AcademicDatabase,
  course: Course,
  bimestre: BimestreId
): CourseStats {
  const teacher = db.teachers.find((t) => t.id === course.teacherId);
  let sum = 0;
  let approvedCount = 0;
  let failedCount = 0;

  for (const student of db.students) {
    const g = calculateBimestreGrade(
      db.assignments,
      db.submissions,
      db.gradeEntries,
      student.id,
      course.id,
      bimestre
    );
    sum += g.total;
    if (g.approved) {
      approvedCount += 1;
    } else {
      failedCount += 1;
    }
  }

  const courseAssignmentIds = new Set(
    db.assignments
      .filter((a) => a.courseId === course.id && a.bimestre === bimestre)
      .map((a) => a.id)
  );
  const pendingSubmissionsCount = db.submissions.filter(
    (s) => courseAssignmentIds.has(s.assignmentId) && s.score === null
  ).length;

  const totalStudents = db.students.length || 1;
  return {
    course,
    teacherName: teacher?.fullName ?? 'Docente asignado',
    average: round1(sum / totalStudents),
    approvedCount,
    failedCount,
    passRate: Math.round((approvedCount / totalStudents) * 100),
    pendingSubmissionsCount,
  };
}

/**
 * Validación obligatoria de entrega de tarea: exige adjuntar un archivo O proporcionar un enlace válido.
 */
export interface SubmissionValidationResult {
  valid: boolean;
  error: string | null;
  normalizedUrl: string | null;
  normalizedFileName: string | null;
}

export function validateSubmissionInput(
  fileName: string | null | undefined,
  fileUrl: string | null | undefined
): SubmissionValidationResult {
  const cleanFile = (fileName ?? '').trim();
  const cleanUrl = (fileUrl ?? '').trim();

  if (!cleanFile && !cleanUrl) {
    return {
      valid: false,
      error: 'Debe adjuntar un archivo o ingresar un enlace válido antes de enviar la tarea.',
      normalizedUrl: null,
      normalizedFileName: null,
    };
  }

  if (cleanUrl) {
    try {
      const parsed = new URL(cleanUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return {
          valid: false,
          error: 'El enlace debe iniciar con https:// o http://.',
          normalizedUrl: null,
          normalizedFileName: null,
        };
      }
    } catch {
      return {
        valid: false,
        error: 'El formato del enlace no es válido. Ejemplo: https://drive.google.com/...',
        normalizedUrl: null,
        normalizedFileName: null,
      };
    }
  }

  return {
    valid: true,
    error: null,
    normalizedUrl: cleanUrl || null,
    normalizedFileName: cleanFile || null,
  };
}

/**
 * Escapa valores de celda conforme a RFC 4180 para exportación CSV limpia en Excel.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCourseGradesCsv(
  db: AcademicDatabase,
  course: Course,
  bimestre: BimestreId
): string {
  const headers = [
    'Carné',
    'Estudiante',
    'Asignatura',
    'Bimestre',
    'Tareas Plataforma',
    'Zona en Clase',
    'Zona Total (70)',
    'Evaluación Bimestral (30)',
    'Nota Final (100)',
    'Estado MINEDUC',
  ];

  const rows = db.students.map((student) => {
    const g = calculateBimestreGrade(
      db.assignments,
      db.submissions,
      db.gradeEntries,
      student.id,
      course.id,
      bimestre
    );
    return [
      student.carnet,
      student.fullName,
      course.name,
      bimestre,
      g.tasksZone,
      g.effectiveClassZone,
      g.totalZone,
      g.examScore,
      g.total,
      g.approved ? 'APROBADO' : 'REPROBADO',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function buildMasterSheetCsv(
  db: AcademicDatabase,
  period: BimestreId | 'ANUAL'
): string {
  const courseHeaders = db.courses.map((c) => `${c.code} - ${c.name}`);
  const headers = [
    'Carné',
    'Estudiante',
    'Solvencia',
    'Período',
    ...courseHeaders,
    'Promedio General',
    'Cursos Reprobados (<60)',
  ];

  const rows = db.students.map((student: Student) => {
    let failed = 0;
    const scores = db.courses.map((course) => {
      if (period === 'ANUAL') {
        const annual = calculateAnnualGrade(db, student.id, course.id);
        if (!annual.approved) failed += 1;
        return annual.annualAverage;
      }
      const g = calculateBimestreGrade(
        db.assignments,
        db.submissions,
        db.gradeEntries,
        student.id,
        course.id,
        period
      );
      if (!g.approved) failed += 1;
      return g.total;
    });

    const avg =
      period === 'ANUAL'
        ? calculateStudentAnnualAverage(db, student.id)
        : calculateStudentBimestreAverage(db, student.id, period);

    return [
      student.carnet,
      student.fullName,
      student.solvency === 'al_dia' ? 'Al día' : 'Pendiente',
      period === 'ANUAL' ? 'Consolidado Anual (I-IV)' : period,
      ...scores,
      avg,
      failed,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

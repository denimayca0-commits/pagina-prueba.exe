export type UserRole = 'student' | 'teacher' | 'director';

export type BimestreId = 'B1' | 'B2' | 'B3' | 'B4';

export type PeriodSelection = BimestreId | 'ANUAL';

export type SolvencyStatus = 'al_dia' | 'pendiente';

export type AttendanceStatus = 'presente' | 'tardanza' | 'ausente' | 'justificada';

export interface SessionUser {
  role: UserRole;
  id: string;
  fullName: string;
  email: string;
  subtitle: string;
}

export interface Student {
  id: string;
  carnet: string;
  fullName: string;
  email: string;
  grade: string;
  section: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  solvency: SolvencyStatus;
  solvencyNote: string;
}

export interface Teacher {
  id: string;
  code: string;
  fullName: string;
  email: string;
  specialty: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  teacherId: string;
  weeklyHours: number;
  room: string;
  description: string;
}

export interface CourseModule {
  id: string;
  courseId: string;
  bimestre: BimestreId;
  order: number;
  title: string;
  summary: string;
  topics: string[];
  updatedAt: string;
}

export interface StudyGuide {
  id: string;
  courseId: string;
  moduleId: string | null;
  bimestre: BimestreId;
  title: string;
  description: string;
  fileName: string;
  content: string;
  publishedAt: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  bimestre: BimestreId;
  title: string;
  instructions: string;
  dueDate: string;
  maxPoints: number;
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  fileName: string | null;
  fileUrl: string | null;
  fileDataUrl?: string | null;
  studentComment: string;
  score: number | null;
  teacherFeedback: string;
  gradedAt: string | null;
}

export interface Announcement {
  id: string;
  courseId: string | null; // null = circular general de Dirección
  authorId: string;
  authorName: string;
  authorRole: 'teacher' | 'director';
  title: string;
  body: string;
  date: string;
  priority: 'normal' | 'importante';
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note: string;
}

export interface GradeEntry {
  id: string;
  studentId: string;
  courseId: string;
  bimestre: BimestreId;
  /** Zona en clase / cuaderno / laboratorios (se suma a tareas calificadas en plataforma, tope combinado 70) */
  classZone: number;
  /** Evaluación bimestral (0–30 pts) */
  examScore: number;
}

export interface BimestreControl {
  id: BimestreId;
  label: string;
  roman: string;
  dateRange: string;
  isOpen: boolean;
  closedAt: string | null;
  closedBy: string | null;
}

export type DayOfWeek = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes';

export interface ScheduleSlot {
  id: string;
  periodLabel: string;
  timeRange: string;
  isRecess?: boolean;
  coursesByDay: Record<DayOfWeek, string | null>; // courseId or null
}

export interface AcademicDatabase {
  schemaVersion: number;
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  modules: CourseModule[];
  guides: StudyGuide[];
  assignments: Assignment[];
  submissions: Submission[];
  announcements: Announcement[];
  attendance: AttendanceRecord[];
  gradeEntries: GradeEntry[];
  bimestres: Record<BimestreId, BimestreControl>;
  schedule: ScheduleSlot[];
}

export interface ComputedBimestreGrade {
  studentId: string;
  courseId: string;
  bimestre: BimestreId;
  tasksZone: number;
  rawClassZone: number;
  effectiveClassZone: number;
  totalZone: number; // max 70
  examScore: number; // max 30
  total: number; // 0-100
  approved: boolean;
  zoneOverflowAdjusted: boolean;
}

export interface ComputedAnnualGrade {
  studentId: string;
  courseId: string;
  byBimestre: Record<BimestreId, ComputedBimestreGrade>;
  annualAverage: number;
  approved: boolean;
}

export interface AcademicAlert {
  student: Student;
  course: Course;
  teacher: Teacher | undefined;
  grade: ComputedBimestreGrade;
}

export interface CourseStats {
  course: Course;
  teacherName: string;
  average: number;
  approvedCount: number;
  failedCount: number;
  passRate: number;
  pendingSubmissionsCount: number;
}

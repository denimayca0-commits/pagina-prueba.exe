import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCourseGradesCsv,
  buildMasterSheetCsv,
  calculateAnnualGrade,
  calculateBimestreGrade,
  calculateTaskZone,
  getAcademicAlerts,
  validateSubmissionInput,
} from './grades';
import { createSeedDatabase } from '../data/seedData';
import type { Assignment, GradeEntry, Submission } from '../types/academic';

test('Zona recalculates automatically when assignments are edited or deleted without drift', () => {
  const assignments: Assignment[] = [
    {
      id: 'a1',
      courseId: 'c1',
      bimestre: 'B1',
      title: 'Hoja de trabajo 1',
      instructions: 'Resolver ejercicios.',
      dueDate: '2026-02-15',
      maxPoints: 15,
      createdAt: '2026-02-01',
    },
    {
      id: 'a2',
      courseId: 'c1',
      bimestre: 'B1',
      title: 'Laboratorio 1',
      instructions: 'Entregar informe.',
      dueDate: '2026-02-22',
      maxPoints: 20,
      createdAt: '2026-02-05',
    },
  ];

  const submissions: Submission[] = [
    {
      id: 's1',
      assignmentId: 'a1',
      studentId: 'st1',
      submittedAt: '2026-02-14',
      fileName: 'hoja1.pdf',
      fileUrl: null,
      studentComment: '',
      score: 14,
      teacherFeedback: 'Muy bien',
      gradedAt: '2026-02-16',
    },
    {
      id: 's2',
      assignmentId: 'a2',
      studentId: 'st1',
      submittedAt: '2026-02-21',
      fileName: 'lab1.pdf',
      fileUrl: null,
      studentComment: '',
      score: 18,
      teacherFeedback: 'Correcto',
      gradedAt: '2026-02-23',
    },
  ];

  const gradeEntries: GradeEntry[] = [
    { id: 'g1', studentId: 'st1', courseId: 'c1', bimestre: 'B1', classZone: 30, examScore: 25 },
  ];

  // Initial: tasksZone = 14 + 18 = 32; classZone = 30; totalZone = 62; exam = 25; total = 87
  const gInitial = calculateBimestreGrade(assignments, submissions, gradeEntries, 'st1', 'c1', 'B1');
  assert.equal(gInitial.tasksZone, 32);
  assert.equal(gInitial.totalZone, 62);
  assert.equal(gInitial.total, 87);
  assert.equal(gInitial.approved, true);

  // Deleting assignment a2 immediately recalculates tasksZone to 14 and total to 14 + 30 + 25 = 69
  const remainingAssignments = assignments.filter((a) => a.id !== 'a2');
  const gAfterDelete = calculateBimestreGrade(
    remainingAssignments,
    submissions,
    gradeEntries,
    'st1',
    'c1',
    'B1'
  );
  assert.equal(gAfterDelete.tasksZone, 14);
  assert.equal(gAfterDelete.totalZone, 44);
  assert.equal(gAfterDelete.total, 69);

  // Editing assignment a1 maxPoints down to 10 clamps its score cleanly to 10
  const editedAssignments = [{ ...remainingAssignments[0], maxPoints: 10 }];
  const gAfterEdit = calculateBimestreGrade(
    editedAssignments,
    submissions,
    gradeEntries,
    'st1',
    'c1',
    'B1'
  );
  assert.equal(gAfterEdit.tasksZone, 10);
  assert.equal(gAfterEdit.totalZone, 40);
  assert.equal(gAfterEdit.total, 65);
});

test('Zona never exceeds 70 pts and flags overflow adjustment when classZone + tasksZone > 70', () => {
  const assignments: Assignment[] = [
    {
      id: 'a1',
      courseId: 'c1',
      bimestre: 'B1',
      title: 'Proyecto',
      instructions: 'Entregar proyecto.',
      dueDate: '2026-02-20',
      maxPoints: 40,
      createdAt: '2026-02-01',
    },
  ];
  const submissions: Submission[] = [
    {
      id: 's1',
      assignmentId: 'a1',
      studentId: 'st1',
      submittedAt: '2026-02-19',
      fileName: 'proy.pdf',
      fileUrl: null,
      studentComment: '',
      score: 40,
      teacherFeedback: '',
      gradedAt: '2026-02-20',
    },
  ];
  const gradeEntries: GradeEntry[] = [
    { id: 'g1', studentId: 'st1', courseId: 'c1', bimestre: 'B1', classZone: 35, examScore: 30 },
  ];

  const g = calculateBimestreGrade(assignments, submissions, gradeEntries, 'st1', 'c1', 'B1');
  assert.equal(g.tasksZone, 40);
  assert.equal(g.effectiveClassZone, 30);
  assert.equal(g.totalZone, 70);
  assert.equal(g.zoneOverflowAdjusted, true);
  assert.equal(g.total, 100);
});

test('Submission validation requires either a file or a valid http/https URL', () => {
  assert.equal(validateSubmissionInput('', '').valid, false);
  assert.equal(validateSubmissionInput('   ', '   ').valid, false);
  assert.equal(validateSubmissionInput('', 'nota-sin-url').valid, false);
  assert.equal(validateSubmissionInput('', 'javascript:alert(1)').valid, false);
  assert.equal(validateSubmissionInput('tarea.pdf', '').valid, true);
  assert.equal(validateSubmissionInput('', 'https://drive.google.com/file/d/123').valid, true);
  assert.equal(validateSubmissionInput('ensayo.docx', 'https://docs.google.com/document/d/abc').valid, true);
});

test('Seed database has 8 students, 5 courses, 4 distinct teachers, alerts < 60, and valid CSV export', () => {
  const db = createSeedDatabase();
  assert.equal(db.students.length, 8);
  assert.equal(db.courses.length, 5);
  assert.equal(db.teachers.length, 4);

  const alertsB1 = getAcademicAlerts(db, 'B1');
  assert.ok(alertsB1.length >= 2, 'Should contain realistic academic alerts (< 60 pts) in B1');
  for (const alert of alertsB1) {
    assert.ok(alert.grade.total < 60);
    assert.equal(alert.grade.approved, false);
  }

  const annual = calculateAnnualGrade(db, db.students[0].id, db.courses[0].id);
  assert.ok(annual.annualAverage >= 0 && annual.annualAverage <= 100);
  assert.equal(calculateTaskZone(db.assignments, db.submissions, db.students[0].id, db.courses[0].id, 'B1') >= 0, true);

  const courseCsv = buildCourseGradesCsv(db, db.courses[0], 'B1');
  assert.ok(courseCsv.includes('Nota Final (100)'));
  assert.ok(courseCsv.includes(db.students[0].carnet));

  const masterCsv = buildMasterSheetCsv(db, 'ANUAL');
  assert.ok(masterCsv.includes('Consolidado Anual (I-IV)'));
  assert.ok(masterCsv.includes(db.courses[4].code));
});

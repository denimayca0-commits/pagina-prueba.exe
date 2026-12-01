import { useState } from 'react';
import { BookOpen, Download, FileText } from 'lucide-react';
import type { AcademicDatabase, BimestreId, Student } from '../../types/academic';
import { calculateBimestreGrade } from '../../utils/grades';
import { downloadTextFile, formatShortDate } from '../../utils/files';

interface StudentCoursesProps {
  db: AcademicDatabase;
  student: Student;
  bimestre: BimestreId;
}

export function StudentCourses({ db, student, bimestre }: StudentCoursesProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(db.courses[0]?.id ?? '');
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));

  const activeCourse = db.courses.find((c) => c.id === selectedCourseId) ?? db.courses[0];
  if (!activeCourse) return null;

  const teacher = teacherMap.get(activeCourse.teacherId);
  const courseGrade = calculateBimestreGrade(
    db.assignments,
    db.submissions,
    db.gradeEntries,
    student.id,
    activeCourse.id,
    bimestre
  );

  const courseModules = db.modules
    .filter((m) => m.courseId === activeCourse.id)
    .sort((a, b) => a.order - b.order);

  const courseGuides = db.guides.filter((g) => g.courseId === activeCourse.id);
  const courseAnnouncements = db.announcements.filter((a) => a.courseId === activeCourse.id);

  return (
    <div className="space-y-6">
      {/* Selector de asignaturas */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {db.courses.map((course) => {
          const isSelected = course.id === activeCourse.id;
          const g = calculateBimestreGrade(
            db.assignments,
            db.submissions,
            db.gradeEntries,
            student.id,
            course.id,
            bimestre
          );
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => setSelectedCourseId(course.id)}
              aria-pressed={isSelected}
              className={`rounded-md border p-3.5 text-left transition-colors ${
                isSelected
                  ? 'border-[#10243E] bg-[#10243E] text-white'
                  : 'border-[#DCE1E8] bg-white text-slate-900 hover:border-slate-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`font-mono-tabular font-medium ${
                    isSelected ? 'text-[#E5C87D]' : 'text-slate-500'
                  }`}
                >
                  {course.code}
                </span>
                <span
                  className={`font-mono-tabular font-semibold ${
                    isSelected
                      ? 'text-white'
                      : g.approved
                        ? 'text-[#157347]'
                        : 'text-[#B91C1C]'
                  }`}
                >
                  {g.total} pts
                </span>
              </div>
              <div className="mt-1.5 text-sm font-semibold leading-snug">{course.name}</div>
              <div
                className={`mt-1 truncate text-xs ${
                  isSelected ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {teacherMap.get(course.teacherId)?.fullName}
              </div>
            </button>
          );
        })}
      </div>

      {/* Ficha de la asignatura activa */}
      <section className="rounded-md border border-[#DCE1E8] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              <span className="font-mono-tabular">{activeCourse.code}</span> · {activeCourse.room} ·{' '}
              {activeCourse.weeklyHours} períodos semanales
            </p>
            <h2 className="font-serif-institutional mt-1 text-xl font-bold text-[#10243E]">
              {activeCourse.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{activeCourse.description}</p>
            <p className="mt-2 text-xs text-slate-500">
              Catedrático titular: <span className="font-medium text-slate-800">{teacher?.fullName}</span>{' '}
              ({teacher?.email})
            </p>
          </div>
          <div className="flex items-center gap-6 border-t border-[#EEF1F5] pt-3 sm:border-t-0 sm:pt-0">
            <div className="text-right">
              <span className="block text-xs text-slate-500">Zona ({bimestre})</span>
              <span className="font-mono-tabular text-lg font-semibold text-slate-900">
                {courseGrade.totalZone} / 70
              </span>
            </div>
            <div className="text-right">
              <span className="block text-xs text-slate-500">Nota Actual</span>
              <span
                className={`font-mono-tabular text-xl font-bold ${
                  courseGrade.approved ? 'text-[#10243E]' : 'text-[#B91C1C]'
                }`}
              >
                {courseGrade.total} / 100
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Módulos y Guías descargables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-md border border-[#DCE1E8] bg-white lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[#DCE1E8] px-5 py-3.5">
            <BookOpen className="h-4 w-4 text-[#10243E]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#10243E]">
              Módulos Temáticos ({courseModules.length})
            </h3>
          </div>
          <div className="divide-y divide-[#EEF1F5]">
            {courseModules.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">
                Aún no hay módulos publicados para esta asignatura.
              </p>
            ) : (
              courseModules.map((mod) => (
                <article key={mod.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#10243E]">
                      Módulo {mod.order} · {db.bimestres[mod.bimestre].label}
                    </span>
                    <span className="font-mono-tabular">Act. {formatShortDate(mod.updatedAt)}</span>
                  </div>
                  <h4 className="mt-1 text-base font-semibold text-slate-900">{mod.title}</h4>
                  <p className="mt-1 text-sm text-slate-600">{mod.summary}</p>
                  {mod.topics.length > 0 && (
                    <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs text-slate-600">
                      {mod.topics.map((topic, idx) => (
                        <li key={idx}>{topic}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))
            )}
          </div>
        </section>

        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-md border border-[#DCE1E8] bg-white">
            <div className="flex items-center gap-2 border-b border-[#DCE1E8] px-5 py-3.5">
              <FileText className="h-4 w-4 text-[#10243E]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#10243E]">
                Guías y Material Descargable ({courseGuides.length})
              </h3>
            </div>
            <div className="divide-y divide-[#EEF1F5]">
              {courseGuides.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  No hay guías disponibles en este curso.
                </p>
              ) : (
                courseGuides.map((guide) => (
                  <div key={guide.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {db.bimestres[guide.bimestre].label} ·{' '}
                          <span className="font-mono-tabular">{formatShortDate(guide.publishedAt)}</span>
                        </p>
                        <h4 className="mt-0.5 text-sm font-semibold text-slate-900">
                          {guide.title}
                        </h4>
                        <p className="mt-1 text-xs text-slate-600">{guide.description}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="font-mono-tabular truncate text-xs text-slate-500">
                        {guide.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => downloadTextFile(guide.fileName, guide.content)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#10243E] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243E] hover:bg-[#EDF1F7] whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Descargar guía
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {courseAnnouncements.length > 0 && (
            <section className="rounded-md border border-[#DCE1E8] bg-white">
              <div className="border-b border-[#DCE1E8] px-5 py-3.5">
                <h3 className="text-sm font-semibold text-[#10243E]">Avisos del Catedrático</h3>
              </div>
              <div className="divide-y divide-[#EEF1F5]">
                {courseAnnouncements.map((ann) => (
                  <article key={ann.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{ann.authorName}</span>
                      <span className="font-mono-tabular">{formatShortDate(ann.date)}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{ann.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.body}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

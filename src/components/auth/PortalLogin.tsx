import { type FormEvent, useState } from 'react';
import { ArrowRight, BookOpen, Building2, GraduationCap, Lock, Mail } from 'lucide-react';
import { INSTITUTION_CONFIG } from '../../config/institutionConfig';
import type { AcademicDatabase, SessionUser, UserRole } from '../../types/academic';
import { InstitutionCrest } from '../common/InstitutionCrest';

interface PortalLoginProps {
  db: AcademicDatabase;
  onLogin: (session: SessionUser) => void;
}

export function PortalLogin({ db, onLogin }: PortalLoginProps) {
  const [selectedPortal, setSelectedPortal] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCredentialSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password.trim()) {
      setError('Ingrese su correo institucional y contraseña para continuar.');
      return;
    }

    // Buscar estudiante
    const student = db.students.find((s) => s.email.toLowerCase() === normalized);
    if (student) {
      onLogin({
        role: 'student',
        id: student.id,
        fullName: student.fullName,
        email: student.email,
        subtitle: `Carné ${student.carnet} · ${student.section}`,
      });
      return;
    }

    // Buscar docente
    const teacher = db.teachers.find((t) => t.email.toLowerCase() === normalized);
    if (teacher) {
      onLogin({
        role: 'teacher',
        id: teacher.id,
        fullName: teacher.fullName,
        email: teacher.email,
        subtitle: `${teacher.code} · ${teacher.specialty}`,
      });
      return;
    }

    // Dirección y Registro
    if (
      normalized === `direccion@${INSTITUTION_CONFIG.emailDomain}` ||
      normalized === `registro@${INSTITUTION_CONFIG.emailDomain}`
    ) {
      onLogin({
        role: 'director',
        id: 'dir-01',
        fullName: INSTITUTION_CONFIG.directorName,
        email: `direccion@${INSTITUTION_CONFIG.emailDomain}`,
        subtitle: INSTITUTION_CONFIG.directorTitle,
      });
      return;
    }

    setError(
      `No se encontró una cuenta activa con el correo "${email.trim()}". Verifique el dominio @${INSTITUTION_CONFIG.emailDomain} o seleccione su perfil en el directorio institucional.`
    );
  };

  const loginAsStudent = (studentId: string) => {
    const student = db.students.find((s) => s.id === studentId);
    if (!student) return;
    onLogin({
      role: 'student',
      id: student.id,
      fullName: student.fullName,
      email: student.email,
      subtitle: `Carné ${student.carnet} · ${student.section}`,
    });
  };

  const loginAsTeacher = (teacherId: string) => {
    const teacher = db.teachers.find((t) => t.id === teacherId);
    if (!teacher) return;
    onLogin({
      role: 'teacher',
      id: teacher.id,
      fullName: teacher.fullName,
      email: teacher.email,
      subtitle: `${teacher.code} · ${teacher.specialty}`,
    });
  };

  const loginAsDirector = () => {
    onLogin({
      role: 'director',
      id: 'dir-01',
      fullName: INSTITUTION_CONFIG.directorName,
      email: `direccion@${INSTITUTION_CONFIG.emailDomain}`,
      subtitle: INSTITUTION_CONFIG.directorTitle,
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] lg:grid lg:grid-cols-12">
      {/* Columna institucional */}
      <section className="flex flex-col justify-between bg-[#10243E] px-6 py-10 text-white sm:px-12 lg:col-span-5 lg:py-12">
        <div>
          <div className="flex items-center gap-4">
            <InstitutionCrest size="lg" variant="dark" />
            <div>
              <p className="text-xs font-medium text-[#D6B463]">
                {INSTITUTION_CONFIG.levelAndCycle}
              </p>
              <h1 className="font-serif-institutional text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {INSTITUTION_CONFIG.name}
              </h1>
              <p className="mt-0.5 text-sm text-slate-300">{INSTITUTION_CONFIG.motto}</p>
            </div>
          </div>

          <div className="mt-10 border-t border-white/12 pt-8">
            <h2 className="font-serif-institutional text-2xl font-semibold leading-snug text-white">
              Sistema Académico Institucional
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Gestión integral de calificaciones bajo normativa MINEDUC Guatemala, control de
              asistencia, entrega de actividades académicas y registro escolar para el ciclo lectivo{' '}
              {INSTITUTION_CONFIG.academicYear}.
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/12 pt-6 text-sm">
              <div>
                <dt className="text-xs text-slate-400">Grado activo</dt>
                <dd className="mt-1 font-medium text-white">4to. Bachillerato</dd>
                <dd className="text-xs text-slate-300">{INSTITUTION_CONFIG.sectionLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Código de establecimiento</dt>
                <dd className="mt-1 font-mono-tabular font-medium text-white">
                  {INSTITUTION_CONFIG.mineducCode}
                </dd>
                <dd className="text-xs text-slate-300">Escala 0–100 · Mínimo 60 pts</dd>
              </div>
            </dl>
          </div>
        </div>

        <footer className="mt-10 border-t border-white/12 pt-5 text-xs text-slate-300">
          <p className="font-medium text-white">Secretaría y Registro Académico</p>
          <p className="mt-1">{INSTITUTION_CONFIG.address}</p>
          <p className="mt-0.5">
            Teléfono: {INSTITUTION_CONFIG.secretaryPhone} · {INSTITUTION_CONFIG.secretaryHours}
          </p>
        </footer>
      </section>

      {/* Columna de acceso */}
      <main className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-2xl">
          <div className="mb-6">
            <h2 className="font-serif-institutional text-2xl font-bold text-[#10243E]">
              Ingreso a Portales Académicos
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Inicie sesión con su cuenta institucional (@{INSTITUTION_CONFIG.emailDomain}) o
              seleccione el portal correspondiente.
            </p>
          </div>

          {/* Formulario de credenciales institucionales */}
          <form
            onSubmit={handleCredentialSubmit}
            className="rounded-md border border-[#DCE1E8] bg-white p-5 sm:p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Correo institucional
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={`usuario@${INSTITUTION_CONFIG.emailDomain}`}
                    className="w-full rounded border border-[#DCE1E8] bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10243E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded border border-[#DCE1E8] bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10243E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded border border-[#6B1D2F]/25 bg-[#F9EFF1] px-3 py-2 text-xs font-medium text-[#6B1D2F]">
                {error}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Soporte de claves en Secretaría Académica ({INSTITUTION_CONFIG.secretaryPhone})
              </p>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded bg-[#10243E] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#19355A] whitespace-nowrap"
              >
                Ingresar al portal
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Selector de acceso directo por portal y usuario registrado */}
          <div className="mt-6 rounded-md border border-[#DCE1E8] bg-white">
            <div className="border-b border-[#DCE1E8] px-5 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-[#10243E]">
                  Acceso por Portal Institucional
                </h3>
                <div
                  className="flex items-center gap-1 rounded bg-[#F1F3F6] p-1"
                  role="tablist"
                  aria-label="Seleccionar portal"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedPortal === 'student'}
                    onClick={() => setSelectedPortal('student')}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedPortal === 'student'
                        ? 'bg-[#10243E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    Estudiantil
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedPortal === 'teacher'}
                    onClick={() => setSelectedPortal('teacher')}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedPortal === 'teacher'
                        ? 'bg-[#10243E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Docente
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedPortal === 'director'}
                    onClick={() => setSelectedPortal('director')}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedPortal === 'director'
                        ? 'bg-[#10243E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Dirección
                  </button>
                </div>
              </div>
            </div>

            <div className="p-5">
              {selectedPortal === 'student' && (
                <div>
                  <p className="mb-3 text-xs text-slate-600">
                    Portal Estudiantil y Encargados · {INSTITUTION_CONFIG.gradeLabel} {INSTITUTION_CONFIG.sectionLabel} ({db.students.length} estudiantes inscritos)
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {db.students.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => loginAsStudent(st.id)}
                        className="flex items-center justify-between gap-2 rounded border border-[#DCE1E8] bg-[#FAFBFD] px-3.5 py-2.5 text-left transition-colors hover:border-[#10243E] hover:bg-[#EDF1F7]/50"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-slate-900">
                            {st.fullName}
                          </div>
                          <div className="font-mono-tabular text-xs text-slate-500">
                            {st.carnet} · {st.solvency === 'al_dia' ? 'Solvente' : 'Saldo pendiente'}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedPortal === 'teacher' && (
                <div>
                  <p className="mb-3 text-xs text-slate-600">
                    Portal Docente · Cada catedrático accede exclusivamente a sus asignaturas asignadas.
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {db.teachers.map((tc) => {
                      const assigned = db.courses
                        .filter((c) => c.teacherId === tc.id)
                        .map((c) => c.name)
                        .join(' · ');
                      return (
                        <button
                          key={tc.id}
                          type="button"
                          onClick={() => loginAsTeacher(tc.id)}
                          className="flex items-center justify-between gap-2 rounded border border-[#DCE1E8] bg-[#FAFBFD] px-3.5 py-3 text-left transition-colors hover:border-[#10243E] hover:bg-[#EDF1F7]/50"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-slate-900">
                              {tc.fullName}
                            </div>
                            <div className="truncate text-xs text-slate-600">{assigned}</div>
                            <div className="font-mono-tabular mt-0.5 text-[11px] text-slate-500">
                              {tc.email}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedPortal === 'director' && (
                <div>
                  <p className="mb-3 text-xs text-slate-600">
                    Portal de Dirección y Registro Académico · Supervisión de alertas académicas, padrón estudiantil, solvencia, cierre de bimestres y exportación oficial.
                  </p>
                  <button
                    type="button"
                    onClick={loginAsDirector}
                    className="flex w-full items-center justify-between gap-4 rounded border border-[#10243E]/25 bg-[#EDF1F7]/55 px-4 py-3.5 text-left transition-colors hover:border-[#10243E] hover:bg-[#EDF1F7]"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#10243E]">
                        {INSTITUTION_CONFIG.directorName}
                      </div>
                      <div className="text-xs text-slate-600">
                        {INSTITUTION_CONFIG.directorTitle} · {INSTITUTION_CONFIG.secretaryTitle}
                      </div>
                      <div className="font-mono-tabular mt-0.5 text-xs text-slate-500">
                        direccion@{INSTITUTION_CONFIG.emailDomain}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded bg-[#10243E] px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap">
                      Ingresar a Dirección
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

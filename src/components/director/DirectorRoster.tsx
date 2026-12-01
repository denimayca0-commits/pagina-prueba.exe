import { useMemo, useState } from 'react';
import { FileText, Search } from 'lucide-react';
import type { AcademicDatabase, BimestreId, SolvencyStatus } from '../../types/academic';
import {
  calculateBimestreGrade,
  calculateStudentBimestreAverage,
  PASSING_GRADE,
} from '../../utils/grades';

interface DirectorRosterProps {
  db: AcademicDatabase;
  bimestre: BimestreId;
  onToggleSolvency: (studentId: string) => Promise<void>;
  onInspectStudentReport: (studentId: string) => void;
}

export function DirectorRoster({
  db,
  bimestre,
  onToggleSolvency,
  onInspectStudentReport,
}: DirectorRosterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [solvencyFilter, setSolvencyFilter] = useState<'all' | SolvencyStatus>('all');

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.students.filter((st) => {
      if (solvencyFilter !== 'all' && st.solvency !== solvencyFilter) return false;
      if (!q) return true;
      return (
        st.fullName.toLowerCase().includes(q) ||
        st.carnet.toLowerCase().includes(q) ||
        st.guardianName.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q)
      );
    });
  }, [db.students, searchQuery, solvencyFilter]);

  return (
    <div className="space-y-5">
      {/* Barra de búsqueda estable (sin pérdida de foco) y filtro de solvencia */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white px-4 py-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <label htmlFor="director-roster-search" className="sr-only">
            Buscar estudiante por nombre, carné o encargado
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="director-roster-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por estudiante, carné o encargado..."
            className="w-full rounded border border-[#DCE1E8] bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10243E] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded bg-[#F1F3F6] p-1" role="tablist" aria-label="Filtrar por solvencia">
          {[
            { id: 'all', label: `Todos (${db.students.length})` },
            {
              id: 'al_dia',
              label: `Al día (${db.students.filter((s) => s.solvency === 'al_dia').length})`,
            },
            {
              id: 'pendiente',
              label: `Pendientes (${db.students.filter((s) => s.solvency === 'pendiente').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={solvencyFilter === tab.id}
              onClick={() => setSolvencyFilter(tab.id as 'all' | SolvencyStatus)}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                solvencyFilter === tab.id
                  ? 'bg-[#10243E] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla del padrón */}
      <section className="overflow-x-auto rounded-md border border-[#DCE1E8] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E9F0] bg-[#FAFBFD] text-xs font-semibold text-slate-600">
              <th className="px-4 py-2.5">Carné</th>
              <th className="px-3 py-2.5">Estudiante</th>
              <th className="px-3 py-2.5">Encargado y Contacto</th>
              <th className="px-3 py-2.5 text-right">Prom. ({bimestre})</th>
              <th className="px-3 py-2.5 text-right">Cursos &lt; {PASSING_GRADE}</th>
              <th className="px-3 py-2.5">Solvencia</th>
              <th className="px-4 py-2.5 text-right">Boleta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF1F5]">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                  No se encontraron estudiantes que coincidan con “{searchQuery}”.
                </td>
              </tr>
            ) : (
              filteredStudents.map((st) => {
                const avg = calculateStudentBimestreAverage(db, st.id, bimestre);
                const failed = db.courses.filter(
                  (c) =>
                    !calculateBimestreGrade(
                      db.assignments,
                      db.submissions,
                      db.gradeEntries,
                      st.id,
                      c.id,
                      bimestre
                    ).approved
                ).length;

                return (
                  <tr key={st.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-3 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                      {st.carnet}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-slate-900">{st.fullName}</div>
                      <div className="font-mono-tabular text-xs text-slate-500">{st.email}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-xs font-medium text-slate-800">{st.guardianName}</div>
                      <div className="font-mono-tabular text-xs text-slate-500">
                        {st.guardianPhone}
                      </div>
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono-tabular font-semibold ${
                        avg >= PASSING_GRADE ? 'text-[#10243E]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {avg.toFixed(1)}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono-tabular font-semibold ${
                        failed > 0 ? 'text-[#B91C1C]' : 'text-[#157347]'
                      }`}
                    >
                      {failed}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => onToggleSolvency(st.id)}
                        aria-label={`Cambiar solvencia de ${st.fullName}, actualmente ${
                          st.solvency === 'al_dia' ? 'Al día' : 'Pendiente'
                        }`}
                        className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          st.solvency === 'al_dia'
                            ? 'border-[#157347]/35 bg-[#EEF7F2] text-[#157347] hover:bg-[#DFF1E7]'
                            : 'border-[#6B1D2F]/35 bg-[#F9EFF1] text-[#6B1D2F] hover:bg-[#F3DFE3]'
                        }`}
                      >
                        {st.solvency === 'al_dia' ? 'Al día' : 'Pendiente'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onInspectStudentReport(st.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#DCE1E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#10243E] hover:bg-[#EDF1F7] whitespace-nowrap"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Boleta
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

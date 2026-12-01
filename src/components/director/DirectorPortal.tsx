import { useState } from 'react';
import {
  CalendarClock,
  FileSpreadsheet,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import type {
  AcademicDatabase,
  BimestreId,
  PeriodSelection,
  SessionUser,
} from '../../types/academic';
import { BIMESTRE_IDS, getAcademicAlerts } from '../../utils/grades';
import { AppShell, type NavItem } from '../common/AppShell';
import { ReportCardView } from '../common/ReportCardView';
import { DirectorBimestres } from './DirectorBimestres';
import { DirectorMasterSheet } from './DirectorMasterSheet';
import { DirectorOverview } from './DirectorOverview';
import { DirectorRoster } from './DirectorRoster';

interface DirectorPortalProps {
  db: AcademicDatabase;
  session: SessionUser;
  onSignOut: () => void;
  onToggleSolvency: (studentId: string) => Promise<void>;
  onSetBimestreOpen: (bimestre: BimestreId, isOpen: boolean) => Promise<void>;
}

export function DirectorPortal({
  db,
  session,
  onSignOut,
  onToggleSolvency,
  onSetBimestreOpen,
}: DirectorPortalProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [bimestre, setBimestre] = useState<BimestreId>('B1');
  const [reportStudentId, setReportStudentId] = useState<string | null>(null);
  const [reportPeriod, setReportPeriod] = useState<PeriodSelection>('B1');

  const alertsCount = getAcademicAlerts(db, bimestre).length;
  const inspectedStudent = reportStudentId
    ? db.students.find((s) => s.id === reportStudentId) ?? null
    : null;

  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Resumen y Alertas',
      icon: <LayoutDashboard className="h-4 w-4" />,
      badgeCount: alertsCount,
    },
    { id: 'roster', label: 'Padrón y Solvencia', icon: <Users className="h-4 w-4" /> },
    { id: 'bimestres', label: 'Control de Bimestres', icon: <CalendarClock className="h-4 w-4" /> },
    { id: 'master', label: 'Sábana y CSV', icon: <FileSpreadsheet className="h-4 w-4" /> },
  ];

  const handleOpenReport = (studentId: string) => {
    setReportStudentId(studentId);
    setReportPeriod(bimestre);
  };

  const headerRight = !inspectedStudent && activeTab !== 'master' && activeTab !== 'bimestres' && (
    <div className="flex items-center gap-2">
      <label htmlFor="director-bimestre-select" className="hidden text-xs font-medium text-slate-600 sm:inline">
        Bimestre:
      </label>
      <select
        id="director-bimestre-select"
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
      portalLabel="Dirección y Registro"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(tab) => {
        setReportStudentId(null);
        setActiveTab(tab);
      }}
      onSignOut={onSignOut}
      headerRight={headerRight}
    >
      {inspectedStudent ? (
        <ReportCardView
          db={db}
          student={inspectedStudent}
          period={reportPeriod}
          onPeriodChange={setReportPeriod}
          onClose={() => setReportStudentId(null)}
        />
      ) : (
        <>
          {activeTab === 'overview' && (
            <DirectorOverview
              db={db}
              bimestre={bimestre}
              onInspectStudentReport={handleOpenReport}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'roster' && (
            <DirectorRoster
              db={db}
              bimestre={bimestre}
              onToggleSolvency={onToggleSolvency}
              onInspectStudentReport={handleOpenReport}
            />
          )}
          {activeTab === 'bimestres' && (
            <DirectorBimestres db={db} onSetBimestreOpen={onSetBimestreOpen} />
          )}
          {activeTab === 'master' && (
            <DirectorMasterSheet db={db} initialPeriod={bimestre} />
          )}
        </>
      )}
    </AppShell>
  );
}

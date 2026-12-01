import { type ReactNode, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { INSTITUTION_CONFIG } from '../../config/institutionConfig';
import type { SessionUser } from '../../types/academic';
import { InstitutionCrest } from './InstitutionCrest';

export interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badgeCount?: number;
}

interface AppShellProps {
  session: SessionUser;
  portalLabel: string;
  navItems: NavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  onSignOut: () => void;
  headerRight?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  session,
  portalLabel,
  navItems,
  activeNavId,
  onSelectNav,
  onSignOut,
  headerRight,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeItem = navItems.find((item) => item.id === activeNavId);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#10243E] text-white">
      {/* Encabezado institucional */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <InstitutionCrest size="sm" variant="dark" />
        <div className="min-w-0">
          <div className="font-serif-institutional truncate text-base font-bold tracking-tight text-white">
            {INSTITUTION_CONFIG.name}
          </div>
          <div className="truncate text-xs text-slate-300">{portalLabel}</div>
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label={`Navegación ${portalLabel}`}>
        {navItems.map((item) => {
          const isActive = item.id === activeNavId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                setMobileMenuOpen(false);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center justify-between gap-2.5 rounded px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/12 text-white'
                  : 'text-slate-300 hover:bg-white/6 hover:text-white'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className={isActive ? 'text-[#D6B463]' : 'text-slate-400'} aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span className="font-mono-tabular text-xs font-semibold text-[#E5C87D]">
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Pie de sesión */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3">
          <p className="truncate text-sm font-semibold text-white">{session.fullName}</p>
          <p className="truncate text-xs text-slate-300">{session.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center justify-center gap-2 rounded border border-white/20 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Cerrar sesión
        </button>
        <p className="mt-3 text-[11px] text-slate-400">
          Secretaría: {INSTITUTION_CONFIG.secretaryPhone}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] lg:flex">
      {/* Sidebar escritorio */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[252px]">
        {sidebarContent}
      </aside>

      {/* Drawer móvil */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-3.5 z-20 rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Área principal */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-[252px]">
        {/* Barra superior de 1 fila */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#DCE1E8] bg-white px-4 sm:px-6 lg:h-16">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú de navegación"
              className="inline-flex h-10 w-10 items-center justify-center rounded border border-[#DCE1E8] text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="truncate">{portalLabel}</span>
                <span className="hidden sm:inline" aria-hidden="true">/</span>
                <span className="hidden truncate text-slate-700 sm:inline">
                  Ciclo {INSTITUTION_CONFIG.academicYear}
                </span>
              </div>
              <h1 className="font-serif-institutional truncate text-lg font-bold text-[#10243E] sm:text-xl">
                {activeItem?.label ?? portalLabel}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">{headerRight}</div>
        </header>

        {/* Contenido */}
        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

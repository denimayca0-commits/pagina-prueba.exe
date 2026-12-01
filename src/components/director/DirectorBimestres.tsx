import { Lock, LockOpen } from 'lucide-react';
import type { AcademicDatabase, BimestreId } from '../../types/academic';
import { formatShortDate } from '../../utils/files';
import { BIMESTRE_IDS } from '../../utils/grades';

interface DirectorBimestresProps {
  db: AcademicDatabase;
  onSetBimestreOpen: (bimestre: BimestreId, isOpen: boolean) => Promise<void>;
}

export function DirectorBimestres({ db, onSetBimestreOpen }: DirectorBimestresProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[#DCE1E8] bg-white px-5 py-4">
        <h2 className="font-serif-institutional text-lg font-bold text-[#10243E]">
          Apertura y Cierre de Períodos Bimestrales
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Al cerrar un bimestre, el sistema bloquea inmediatamente la modificación docente de
          calificaciones, zona en clase, evaluaciones bimestrales, tareas, módulos y guías
          correspondientes a dicho período, garantizando la integridad de las actas oficiales.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {BIMESTRE_IDS.map((bId) => {
          const ctrl = db.bimestres[bId];
          return (
            <article
              key={bId}
              className="flex flex-col justify-between rounded-md border border-[#DCE1E8] bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono-tabular text-xs font-semibold text-slate-500">
                      {ctrl.id} · {ctrl.dateRange}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-[#10243E]">{ctrl.label}</h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                      ctrl.isOpen ? 'text-[#157347]' : 'text-[#6B1D2F]'
                    }`}
                  >
                    {ctrl.isOpen ? (
                      <>
                        <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Abierto
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Cerrado
                      </>
                    )}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {ctrl.isOpen
                    ? 'Los catedráticos pueden registrar zona en clase, calificar tareas, publicar contenidos y actualizar evaluaciones bimestrales.'
                    : `Registro cerrado el ${formatShortDate(ctrl.closedAt ?? '')} por ${ctrl.closedBy ?? 'Dirección'}. Edición docente deshabilitada.`}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end border-t border-[#EEF1F5] pt-3.5">
                {ctrl.isOpen ? (
                  <button
                    type="button"
                    onClick={() => onSetBimestreOpen(bId, false)}
                    className="inline-flex items-center gap-1.5 rounded bg-[#6B1D2F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#561625] whitespace-nowrap"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Cerrar {ctrl.label}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetBimestreOpen(bId, true)}
                    className="inline-flex items-center gap-1.5 rounded border border-[#10243E] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243E] hover:bg-[#EDF1F7] whitespace-nowrap"
                  >
                    <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Reabrir {ctrl.label}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

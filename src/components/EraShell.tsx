import type { ReactNode } from 'react'
import { ArrowLeft, Compass, Landmark } from 'lucide-react'
import { eraPorId, type EraId } from '../data/eras'
import { GhostButton } from './ui'

export function EraShell({
  eraId,
  children,
  onVoltar,
}: {
  eraId: EraId
  children: ReactNode
  onVoltar: () => void
}) {
  const era = eraPorId(eraId)
  const Icone = era.icone

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <GhostButton onClick={onVoltar} className="!px-3 !py-1.5 !text-xs">
          <ArrowLeft size={14} aria-hidden="true" /> Voltar ao museu
        </GhostButton>
        <span className="chip border border-slate-200 bg-white text-slate-600">
          <Landmark size={13} aria-hidden="true" /> {era.periodo}
        </span>
      </div>

      <section className={`surface overflow-hidden ring-1 ${era.anel}`}>
        <div className={`bg-gradient-to-r ${era.gradiente} px-4 py-4 text-white sm:px-6`}>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/80">
            Era {era.numero}
          </p>
          <h2 className="flex items-center gap-2 text-xl font-black leading-tight sm:text-2xl">
            <Icone size={22} aria-hidden="true" />
            {era.titulo}
          </h2>
          <p className="mt-1 text-xs font-semibold text-white/90">{era.maquinas}</p>
        </div>
        <p className="flex items-start gap-2 px-4 py-3 text-sm font-semibold leading-relaxed text-slate-700 sm:px-6">
          <Compass size={16} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
          <span>{era.conceito}</span>
        </p>
      </section>

      {children}
    </div>
  )
}

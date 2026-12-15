import { NotebookPen } from 'lucide-react'
import type { EraId } from '../data/eras'
import { eraPorId } from '../data/eras'
import { pontosRegistro, useProgresso } from '../lib/progress'
import { Card, SectionTitle } from './ui'

export function CadernoCard({ eraId }: { eraId: EraId }) {
  const era = eraPorId(eraId)
  const { progress, salvarEra } = useProgresso()
  const nota = progress.eras[eraId]?.nota ?? ''
  const pontos = pontosRegistro(nota)

  return (
    <Card className="border-brand-200 bg-brand-50/40">
      <SectionTitle
        icon={<NotebookPen size={18} />}
        title="Caderno do Curador"
        hint="Este registro é a parte que o professor lê. Vale 20 pontos."
      />
      <p className="mb-2 rounded-xl bg-white/80 p-3 text-sm font-semibold leading-relaxed text-slate-700">
        {era.pergunta}
      </p>
      <label htmlFor={`caderno-${eraId}`} className="sr-only">
        Registro da era {era.numero}
      </label>
      <textarea
        id={`caderno-${eraId}`}
        value={nota}
        onChange={(event) => salvarEra(eraId, { nota: event.target.value })}
        rows={4}
        placeholder="Escreva com suas palavras. Não precisa ficar bonito: precisa explicar o porquê."
        className="w-full resize-y rounded-xl border border-brand-200 bg-white p-3 text-sm leading-relaxed text-slate-800 shadow-sm outline-none transition focus:border-brand-500"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className={nota.trim().length >= 80 ? 'text-emerald-700' : 'text-slate-500'}>
          {nota.trim().length} caracteres {nota.trim().length >= 80 ? '· registro completo' : '· mínimo 80'}
        </span>
        <span className="chip border border-brand-200 bg-white text-brand-700">{pontos} / 20 pontos</span>
      </div>
    </Card>
  )
}

import { Award } from 'lucide-react'
import { Card } from './ui'

export function FichaPioneiro({
  nome,
  epoca,
  contribuicao,
  curiosidade,
}: {
  nome: string
  epoca: string
  contribuicao: string
  curiosidade: string
}) {
  return (
    <Card className="animate-pop border-amber-300 bg-gradient-to-br from-amber-50 to-white">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500 text-white shadow-sm">
          <Award size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
            Ficha de pioneiro liberada
          </p>
          <h3 className="text-base font-black leading-tight text-slate-900">{nome}</h3>
          <p className="text-xs font-bold text-amber-700">{epoca}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{contribuicao}</p>
          <p className="mt-2 rounded-xl bg-white/70 p-2 text-xs leading-relaxed text-slate-600">
            {curiosidade}
          </p>
        </div>
      </div>
    </Card>
  )
}

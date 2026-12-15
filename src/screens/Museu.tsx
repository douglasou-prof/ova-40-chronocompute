import { ArrowRight, BookOpenCheck, CalendarClock, CheckCircle2, ClipboardList, Lock, Play } from 'lucide-react'
import { ERAS, type EraId } from '../data/eras'
import { erasConcluidas, totalDaEra, totalGeral, useProgresso } from '../lib/progress'
import { Card, PrimaryButton, Progress } from '../components/ui'

export function Museu({
  onAbrirEra,
  onRelatorio,
}: {
  onAbrirEra: (id: EraId) => void
  onRelatorio: () => void
}) {
  const { progress } = useProgresso()
  const concluidas = erasConcluidas(progress)
  const total = totalGeral(progress)

  function liberada(id: EraId): boolean {
    if (id === 1) return true
    const anterior = progress.eras[(id - 1) as EraId]
    return (anterior?.execucao ?? 0) > 0
  }

  return (
    <div className="space-y-5">
      <section className="surface overflow-hidden">
        <div className="bg-gradient-to-br from-brand-700 via-brand-600 to-fuchsia-600 px-5 py-6 text-white sm:px-8 sm:py-8">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/70">
            Museu interativo · OVA 40
          </p>
          <h1 className="mt-1 text-2xl font-black leading-tight sm:text-3xl">A linha do tempo está quebrada</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/90">
            Seis máquinas de seis épocas perderam o ajuste. Restaure uma por uma — operando, medindo e consertando — para
            que a história da computação volte a fazer sentido. Cada era abre a seguinte.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Eras restauradas</p>
              <p className="text-xl font-black">
                {concluidas} <span className="text-sm font-bold text-white/70">de 6</span>
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Pontos</p>
              <p className="text-xl font-black">
                {total} <span className="text-sm font-bold text-white/70">de 600</span>
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Duração prevista</p>
              <p className="text-xl font-black">2 aulas</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-4 sm:px-8">
          <Progress value={concluidas} max={6} label="Restauração do museu" />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <CalendarClock size={18} className="text-brand-600" aria-hidden="true" /> Linha do tempo
        </h2>
        <PrimaryButton onClick={onRelatorio} disabled={concluidas === 0} className="!px-3 !py-1.5 !text-xs">
          <ClipboardList size={14} aria-hidden="true" /> Ver relatório
        </PrimaryButton>
      </div>

      <ol className="relative space-y-3 border-l-2 border-dashed border-brand-200 pl-4 sm:pl-6">
        {ERAS.map((era) => {
          const estado = progress.eras[era.id]
          const feita = (estado?.execucao ?? 0) > 0
          const aberta = liberada(era.id)
          const Icone = era.icone
          const pontos = totalDaEra(estado)

          return (
            <li key={era.id} className="relative">
              <span
                className={`absolute -left-[26px] top-4 grid h-5 w-5 place-items-center rounded-full border-2 sm:-left-[34px] ${
                  feita
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : aberta
                      ? 'border-brand-500 bg-white text-brand-600'
                      : 'border-slate-300 bg-slate-100 text-slate-400'
                }`}
                aria-hidden="true"
              >
                {feita ? <CheckCircle2 size={12} /> : aberta ? <Play size={10} /> : <Lock size={10} />}
              </span>

              <div
                className={`surface p-4 transition ${
                  aberta ? 'hover:shadow-lift' : 'opacity-70'
                } ${feita ? 'border-emerald-200' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${era.gradiente} text-white shadow-sm`}
                      aria-hidden="true"
                    >
                      <Icone size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                        Era {era.numero} · {era.periodo}
                      </p>
                      <h3 className="text-base font-black leading-tight text-slate-900">{era.titulo}</h3>
                      <p className="text-xs font-semibold text-slate-500">{era.maquinas}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {feita && (
                      <span className="chip border border-emerald-200 bg-emerald-50 text-emerald-700">
                        {pontos}/100
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onAbrirEra(era.id)}
                      disabled={!aberta}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition active:scale-[0.98] ${
                        aberta
                          ? 'bg-brand-600 text-white shadow-lift hover:bg-brand-700'
                          : 'cursor-not-allowed bg-slate-200 text-slate-500'
                      }`}
                    >
                      {aberta ? (feita ? 'Revisitar' : 'Entrar') : 'Bloqueada'}
                      {aberta && <ArrowRight size={14} aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">{era.conceito}</p>

                {!aberta && (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                    <Lock size={12} aria-hidden="true" /> Restaure a era anterior para abrir esta porta.
                  </p>
                )}
              </div>

              {era.id === 3 && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-3 py-2 text-[11px] font-bold text-brand-800">
                  <BookOpenCheck size={14} aria-hidden="true" />
                  Fim da Aula 1. Copie o código de restauração no relatório antes de fechar o navegador.
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <Card className="bg-slate-50">
        <h2 className="text-sm font-extrabold text-slate-900">Como a pontuação funciona</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Cada era vale 100 pontos: compreensão da tarefa (30), execução (40, reduzida a cada dica pedida), eficiência
          (10, quantas tentativas até resolver) e o registro no Caderno do Curador (20, avaliado pelo professor). Não há
          pontuação por rapidez: quem pensa com calma não é penalizado.
        </p>
      </Card>
    </div>
  )
}

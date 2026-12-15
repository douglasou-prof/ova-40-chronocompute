import { useState } from 'react'
import { ArrowLeft, Check, ClipboardList, Copy, Download, RotateCcw, Users } from 'lucide-react'
import { ERAS } from '../data/eras'
import {
  erasConcluidas,
  gerarCodigo,
  pontosRegistro,
  totalDaEra,
  totalGeral,
  useProgresso,
} from '../lib/progress'
import { Card, GhostButton, PrimaryButton, SectionTitle, StatBox } from '../components/ui'

export function Relatorio({
  onVoltar,
  onPainel,
}: {
  onVoltar: () => void
  onPainel: () => void
}) {
  const { progress, setApelido, reiniciar } = useProgresso()
  const [copiado, setCopiado] = useState<'codigo' | 'caderno' | null>(null)
  const [confirmando, setConfirmando] = useState(false)

  const codigo = gerarCodigo(progress)
  const total = totalGeral(progress)
  const concluidas = erasConcluidas(progress)

  async function copiar(texto: string, tipo: 'codigo' | 'caderno') {
    try {
      await navigator.clipboard.writeText(texto)
    } catch {
      /* alguns navegadores bloqueiam a área de transferência sem HTTPS */
    }
    setCopiado(tipo)
    window.setTimeout(() => setCopiado(null), 2000)
  }

  const caderno = ERAS.map((era) => {
    const texto = progress.eras[era.id]?.nota?.trim()
    if (!texto) return null
    return `ERA ${era.numero} — ${era.titulo}\nPergunta: ${era.pergunta}\nResposta: ${texto}\n`
  })
    .filter(Boolean)
    .join('\n')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <GhostButton onClick={onVoltar} className="!px-3 !py-1.5 !text-xs">
          <ArrowLeft size={14} aria-hidden="true" /> Voltar ao museu
        </GhostButton>
        <span className="chip border border-slate-200 bg-white text-slate-600">
          {concluidas} de 6 eras restauradas
        </span>
      </div>

      <Card>
        <SectionTitle icon={<ClipboardList size={18} />} title="Relatório de restauração" hint="Fica salvo neste aparelho." />
        <div className="grid gap-2 sm:grid-cols-3">
          <StatBox label="Pontos" value={`${total} / 600`} tone={total > 0 ? 'good' : 'default'} />
          <StatBox label="Eras" value={`${concluidas} / 6`} />
          <StatBox
            label="Registros entregues"
            value={`${ERAS.filter((era) => (progress.eras[era.id]?.nota?.trim().length ?? 0) >= 80).length} / 6`}
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                <th className="border border-slate-200 px-2 py-1.5 text-left">Era</th>
                <th className="border border-slate-200 px-2 py-1.5">Compreensão</th>
                <th className="border border-slate-200 px-2 py-1.5">Execução</th>
                <th className="border border-slate-200 px-2 py-1.5">Eficiência</th>
                <th className="border border-slate-200 px-2 py-1.5">Registro</th>
                <th className="border border-slate-200 px-2 py-1.5">Total</th>
              </tr>
            </thead>
            <tbody>
              {ERAS.map((era) => {
                const estado = progress.eras[era.id]
                const feita = (estado?.execucao ?? 0) > 0
                return (
                  <tr key={era.id} className="text-center font-mono text-xs">
                    <td className="border border-slate-200 px-2 py-1.5 text-left font-sans font-bold text-slate-800">
                      {era.numero} · {era.titulo}
                    </td>
                    <td className="border border-slate-200 px-2 py-1.5">{estado?.compreensao ?? '—'}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{estado?.execucao ?? '—'}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{estado?.eficiencia ?? '—'}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{pontosRegistro(estado?.nota ?? '')}</td>
                    <td className={`border border-slate-200 px-2 py-1.5 font-bold ${feita ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {totalDaEra(estado)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="border-brand-200 bg-brand-50/40">
        <SectionTitle
          icon={<Copy size={18} />}
          title="Código de restauração"
          hint="Leve este código para a aula 2 ou para o painel do professor. Ele não sai do seu aparelho."
        />
        <label htmlFor="apelido" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
          Apelido (opcional, sem nome completo)
        </label>
        <input
          id="apelido"
          value={progress.apelido}
          onChange={(event) => setApelido(event.target.value.slice(0, 24))}
          placeholder="ex.: grupo-azul-3"
          className="mt-1 w-full rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm font-bold text-slate-800 outline-none focus:border-brand-500"
        />
        <p className="mt-3 break-all rounded-xl bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
          {codigo}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <PrimaryButton onClick={() => copiar(codigo, 'codigo')} disabled={concluidas === 0} className="!px-3 !py-1.5 !text-xs">
            {copiado === 'codigo' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copiado === 'codigo' ? 'Copiado' : 'Copiar código'}
          </PrimaryButton>
          <GhostButton
            onClick={() => copiar(caderno || 'Nenhum registro escrito ainda.', 'caderno')}
            className="!px-3 !py-1.5 !text-xs"
          >
            {copiado === 'caderno' ? <Check size={14} aria-hidden="true" /> : <Download size={14} aria-hidden="true" />}
            {copiado === 'caderno' ? 'Caderno copiado' : 'Copiar caderno'}
          </GhostButton>
          <GhostButton onClick={onPainel} className="!px-3 !py-1.5 !text-xs">
            <Users size={14} aria-hidden="true" /> Painel da turma
          </GhostButton>
        </div>
      </Card>

      <Card>
        <SectionTitle title="Reiniciar" hint="Apaga o progresso deste aparelho." />
        {confirmando ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-rose-700">Apagar todo o progresso? Não dá para desfazer.</p>
            <GhostButton
              onClick={() => {
                reiniciar()
                setConfirmando(false)
                onVoltar()
              }}
              className="!border-rose-300 !px-3 !py-1.5 !text-xs !text-rose-700"
            >
              Sim, apagar
            </GhostButton>
            <GhostButton onClick={() => setConfirmando(false)} className="!px-3 !py-1.5 !text-xs">
              Cancelar
            </GhostButton>
          </div>
        ) : (
          <GhostButton onClick={() => setConfirmando(true)} className="!px-3 !py-1.5 !text-xs">
            <RotateCcw size={14} aria-hidden="true" /> Reiniciar o museu
          </GhostButton>
        )}
      </Card>
    </div>
  )
}

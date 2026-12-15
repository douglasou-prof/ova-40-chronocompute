import { useMemo, useState } from 'react'
import { ArrowLeft, Download, Eraser, FileSpreadsheet, Users } from 'lucide-react'
import { ERAS, type EraId } from '../data/eras'
import { lerCodigo, type Leitura } from '../lib/progress'
import { Card, GhostButton, SectionTitle, StatBox } from '../components/ui'

type Linha = Leitura & { codigo: string; invalido?: boolean }

export function PainelProfessor({ onVoltar }: { onVoltar: () => void }) {
  const [texto, setTexto] = useState('')

  const linhas = useMemo<Linha[]>(() => {
    return texto
      .split(/\s+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 6)
      .map((codigo) => {
        const leitura = lerCodigo(codigo)
        if (!leitura) return { apelido: 'código inválido', eras: {}, total: 0, codigo, invalido: true }
        return { ...leitura, codigo }
      })
  }, [texto])

  const validas = linhas.filter((linha) => !linha.invalido)

  const resumoPorEra = ERAS.map((era) => {
    const pontos = validas
      .map((linha) => linha.eras[era.id])
      .filter((estado): estado is NonNullable<typeof estado> => Boolean(estado))
      .map((estado) => estado.compreensao + estado.execucao + estado.eficiencia)
    const media = pontos.length === 0 ? 0 : Math.round(pontos.reduce((a, b) => a + b, 0) / pontos.length)
    return { era, respondentes: pontos.length, media }
  })

  const mediaTurma =
    validas.length === 0 ? 0 : Math.round(validas.reduce((soma, linha) => soma + linha.total, 0) / validas.length)

  const eraMaisDificil = [...resumoPorEra].filter((item) => item.respondentes > 0).sort((a, b) => a.media - b.media)[0]

  function baixarCsv() {
    const cabecalho = ['apelido', 'total', ...ERAS.map((era) => `era${era.numero}`)]
    const corpo = validas.map((linha) => [
      linha.apelido,
      String(linha.total),
      ...ERAS.map((era) => {
        const estado = linha.eras[era.id]
        if (!estado) return ''
        return String(estado.compreensao + estado.execucao + estado.eficiencia)
      }),
    ])
    const csv = [cabecalho, ...corpo].map((linha) => linha.join(';')).join('\n')
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'chronocompute-turma.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <GhostButton onClick={onVoltar} className="!px-3 !py-1.5 !text-xs">
          <ArrowLeft size={14} aria-hidden="true" /> Voltar
        </GhostButton>
        <span className="chip border border-slate-200 bg-white text-slate-600">
          <Users size={13} aria-hidden="true" /> {validas.length} códigos lidos
        </span>
      </div>

      <Card>
        <SectionTitle
          icon={<Users size={18} />}
          title="Painel da turma"
          hint="Cole um código por linha. Nada é enviado para servidor: a conta acontece neste navegador."
        />
        <label htmlFor="codigos" className="sr-only">
          Códigos de restauração
        </label>
        <textarea
          id="codigos"
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          rows={5}
          placeholder="CC1.eyJ2IjoxLCJuIjoi..."
          className="w-full resize-y rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800 shadow-sm outline-none focus:border-brand-500"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <GhostButton onClick={baixarCsv} disabled={validas.length === 0} className="!px-3 !py-1.5 !text-xs">
            <FileSpreadsheet size={14} aria-hidden="true" /> Baixar CSV
          </GhostButton>
          <GhostButton onClick={() => setTexto('')} className="!px-3 !py-1.5 !text-xs">
            <Eraser size={14} aria-hidden="true" /> Limpar
          </GhostButton>
        </div>
      </Card>

      {validas.length > 0 && (
        <Card>
          <div className="grid gap-2 sm:grid-cols-3">
            <StatBox label="Média da turma" value={`${mediaTurma} / 600`} tone="good" />
            <StatBox label="Códigos válidos" value={validas.length} />
            <StatBox
              label="Era mais difícil"
              value={eraMaisDificil ? `${eraMaisDificil.era.numero} · média ${eraMaisDificil.media}` : '—'}
              tone="warn"
            />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 uppercase tracking-wide text-slate-600">
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Apelido</th>
                  <th className="border border-slate-200 px-2 py-1.5">Total</th>
                  {ERAS.map((era) => (
                    <th key={era.id} className="border border-slate-200 px-2 py-1.5">
                      Era {era.numero}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...validas]
                  .sort((a, b) => b.total - a.total)
                  .map((linha) => (
                    <tr key={linha.codigo} className="text-center font-mono">
                      <td className="border border-slate-200 px-2 py-1.5 text-left font-sans font-bold text-slate-800">
                        {linha.apelido}
                      </td>
                      <td className="border border-slate-200 px-2 py-1.5 font-bold text-brand-700">{linha.total}</td>
                      {ERAS.map((era) => {
                        const estado = linha.eras[era.id as EraId]
                        const pontos = estado ? estado.compreensao + estado.execucao + estado.eficiencia : 0
                        return (
                          <td
                            key={era.id}
                            className={`border border-slate-200 px-2 py-1.5 ${
                              pontos === 0 ? 'text-slate-300' : pontos >= 80 ? 'text-emerald-700' : 'text-slate-700'
                            }`}
                          >
                            {pontos === 0 ? '—' : pontos}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {linhas.some((linha) => linha.invalido) && (
        <Card className="border-amber-300 bg-amber-50">
          <p className="text-sm font-bold text-amber-900">
            {linhas.filter((linha) => linha.invalido).length} código(s) não foram reconhecidos. Confira se a cópia
            pegou o texto inteiro, começando por CC1.
          </p>
        </Card>
      )}

      <Card className="bg-slate-50">
        <SectionTitle
          icon={<Download size={18} />}
          title="O que dá para ler nesta tabela"
          hint="O código carrega só a pontuação, não o texto do caderno."
        />
        <p className="text-xs leading-relaxed text-slate-600">
          A coluna Total soma compreensão, execução, eficiência e o tamanho do registro de cada era. O texto escrito
          pelos estudantes fica no aparelho deles: para recolher, peça que usem o botão “Copiar caderno” no relatório e
          colem no ambiente da turma.
        </p>
      </Card>
    </div>
  )
}

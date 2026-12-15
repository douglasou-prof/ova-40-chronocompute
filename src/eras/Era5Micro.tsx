import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Cpu, MonitorCog, Play, ToggleLeft } from 'lucide-react'
import { CadernoCard } from '../components/CadernoCard'
import { EraShell } from '../components/EraShell'
import { FichaPioneiro } from '../components/FichaPioneiro'
import {
  Card,
  Etapa,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  StatBox,
} from '../components/ui'
import {
  pontosCompreensao,
  pontosEficiencia,
  pontosExecucao,
  useProgresso,
} from '../lib/progress'

type Linha = { id: string; numero: number; texto: string }

const LINHAS: Linha[] = [
  { id: 'for', numero: 10, texto: '10 FOR I = 1 TO 3' },
  { id: 'print', numero: 20, texto: '20 PRINT I * I' },
  { id: 'next', numero: 30, texto: '30 NEXT I' },
]

const MEMORIA_PROGRAMA = [
  { endereco: '00', texto: 'LDA 04', tipo: 'instrução' },
  { endereco: '01', texto: 'ADD 05', tipo: 'instrução' },
  { endereco: '02', texto: 'OUT', tipo: 'instrução' },
  { endereco: '03', texto: 'HLT', tipo: 'instrução' },
]

export function Era5Micro({ onConcluir, onVoltar }: { onConcluir: () => void; onVoltar: () => void }) {
  const { salvarEra } = useProgresso()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)

  /* Etapa 1 — painel de chaves. */
  const [chaves, setChaves] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0])
  const [endereco, setEndereco] = useState('04')
  const [memoria, setMemoria] = useState<Record<string, number>>({ '04': 0, '05': 0 })
  const [saida, setSaida] = useState<number | null>(null)
  const [erros1, setErros1] = useState(0)
  const [dicas1, setDicas1] = useState(0)
  const [depositou, setDepositou] = useState(false)

  /* Etapa 2 — programa em linha e contador de programa. */
  const [programa, setPrograma] = useState<string[]>([])
  const [pc, setPc] = useState<number | null>(null)
  const [saidaBasic, setSaidaBasic] = useState<number[] | null>(null)
  const [erros2, setErros2] = useState(0)
  const [dicas2, setDicas2] = useState(0)
  const [rodando, setRodando] = useState(false)
  const [acertouPrograma, setAcertouPrograma] = useState(false)
  const timers = useRef<number[]>([])

  const valor = chaves.reduce((soma, bit, indice) => soma + bit * 2 ** (7 - indice), 0)
  const binario = chaves.join('')

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearInterval(id))
    }
  }, [])

  const pontuacao = useMemo(
    () => ({
      compreensao: pontosCompreensao(erros1),
      execucao: pontosExecucao(dicas1 + dicas2, erros2),
      eficiencia: pontosEficiencia(erros1 + erros2),
    }),
    [erros1, erros2, dicas1, dicas2],
  )

  function alternarBit(indice: number) {
    setChaves((atual) => atual.map((bit, posicao) => (posicao === indice ? 1 - bit : bit)))
    setSaida(null)
  }

  function depositar() {
    setMemoria((atual) => ({ ...atual, [endereco]: valor }))
    setDepositou(true)
    setSaida(null)
  }

  function executarMaquina() {
    const a = memoria['04'] ?? 0
    const b = memoria['05'] ?? 0
    setSaida(a + b)
    if (!(a === 5 && b === 3)) setErros1((valorAtual) => valorAtual + 1)
  }

  function executarBasic() {
    setRodando(true)
    setSaidaBasic(null)
    setPc(null)
    const sequencia: number[] = []
    const saidas: number[] = []
    const correto =
      programa.length === 3 && programa[0] === 'for' && programa[1] === 'print' && programa[2] === 'next'

    if (correto) {
      for (let i = 1; i <= 3; i += 1) {
        sequencia.push(10)
        sequencia.push(20)
        sequencia.push(30)
        saidas.push(i * i)
      }
      sequencia.push(40)
    } else {
      let i = 0
      programa.forEach((id) => {
        const linha = LINHAS.find((item) => item.id === id)
        if (!linha) return
        if (id === 'for') i = 1
        sequencia.push(linha.numero)
        if (id === 'print') saidas.push(i * i)
      })
    }

    let indice = 0
    const intervalo = window.setInterval(() => {
      setPc(sequencia[indice] ?? null)
      if (indice >= sequencia.length) {
        window.clearInterval(intervalo)
        setRodando(false)
        setSaidaBasic(saidas)
        if (!correto) setErros2((valorAtual) => valorAtual + 1)
        if (correto) setAcertouPrograma(true)
        return
      }
      indice += 1
    }, 700)
    timers.current.push(intervalo)
  }

  return (
    <EraShell eraId={5} onVoltar={onVoltar}>
      {etapa === 1 && (
        <Card>
          <Etapa numero={1} total={2} titulo="Entre com os dados pelo painel de chaves" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            O Altair 8800, de 1975, não tinha teclado nem monitor: o programa entrava por{' '}
            <strong>interruptores no painel</strong>, um byte por vez. O programa abaixo já está na memória. Falta
            carregar os dados: <strong>5 no endereço 04</strong> e <strong>3 no endereço 05</strong>.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="painel p-3">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Memória · {endereco}
              </p>
              <ul className="space-y-1 font-mono text-xs">
                {MEMORIA_PROGRAMA.map((celula) => (
                  <li key={celula.endereco} className="flex justify-between rounded bg-white/70 px-2 py-1">
                    <span className="text-slate-400">{celula.endereco}</span>
                    <span className="font-bold text-slate-800">{celula.texto}</span>
                  </li>
                ))}
                {['04', '05'].map((posicao) => (
                  <li
                    key={posicao}
                    className={`flex justify-between rounded px-2 py-1 ${
                      endereco === posicao ? 'bg-brand-100 ring-1 ring-brand-400' : 'bg-white/70'
                    }`}
                  >
                    <span className="text-slate-400">{posicao}</span>
                    <span className="font-bold text-slate-800">{memoria[posicao] ?? 0}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-1">
                {['04', '05'].map((posicao) => (
                  <button
                    key={posicao}
                    type="button"
                    onClick={() => setEndereco(posicao)}
                    className={`rounded px-2 py-1 text-[11px] font-bold ${
                      endereco === posicao ? 'bg-brand-600 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    endereço {posicao}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <ToggleLeft size={13} aria-hidden="true" /> Chaves do painel
              </p>
              <div className="flex flex-wrap gap-1 sm:gap-1.5">
                {chaves.map((bit, indice) => (
                  <button
                    key={indice}
                    type="button"
                    onClick={() => alternarBit(indice)}
                    aria-label={`Bit ${7 - indice}, valor ${2 ** (7 - indice)}: ${bit}`}
                    aria-pressed={bit === 1}
                    className={`h-11 w-8 rounded-md border-2 font-mono text-sm font-black transition sm:h-12 sm:w-9 ${
                      bit
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                        : 'border-slate-300 bg-slate-100 text-slate-500'
                    }`}
                  >
                    {bit}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <StatBox label="Binário" value={<span className="font-mono text-sm">{binario}</span>} />
                <StatBox label="Decimal" value={valor} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <PrimaryButton onClick={depositar} className="!px-3 !py-1.5 !text-xs">
                  <Cpu size={14} aria-hidden="true" /> Depositar em {endereco}
                </PrimaryButton>
                <GhostButton onClick={executarMaquina} className="!px-3 !py-1.5 !text-xs">
                  <Play size={14} aria-hidden="true" /> Rodar o programa
                </GhostButton>
              </div>
            </div>
          </div>

          {saida !== null && (
            <div className="mt-3">
              {saida === 8 ? (
                <Feedback status="correct" title="Saída: 8">
                  Cinco mais três, com os dois números carregados bit a bit pelos interruptores. No Altair original, cada
                  byte do programa e dos dados precisava ser digitado assim, sem tela.
                </Feedback>
              ) : (
                <Feedback status="wrong" title={`Saída: ${saida}`}>
                  O programa somou o que estava na memória. Confira se o endereço 04 tem 5 e o 05 tem 3. Lembre que o
                  bit da esquerda vale 128 e cada casa à direita vale a metade.
                </Feedback>
              )}
            </div>
          )}

          {saida === 8 && (
            <div className="mt-3 space-y-3">
              <PrimaryButton onClick={() => setEtapa(2)}>
                Digitar um programa <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}

          {saida !== null && saida !== 8 && dicas1 === 0 && (
            <div className="mt-2">
              <GhostButton onClick={() => setDicas1(1)} className="!px-3 !py-1.5 !text-xs">
                Pedir uma dica
              </GhostButton>
            </div>
          )}
          {dicas1 > 0 && saida !== 8 && (
            <div className="mt-2">
              <Hint>
                5 em binário é 00000101: ligue só os dois últimos interruptores. 3 é 00000011: ligue os dois últimos com
                o penúltimo.
              </Hint>
            </div>
          )}
          {!depositou && (
            <p className="mt-2 text-[11px] text-slate-500">
              Escolha o endereço, monte o byte nas chaves e clique em Depositar. Repita para os dois endereços.
            </p>
          )}
        </Card>
      )}

      {etapa === 2 && (
        <Card>
          <Etapa numero={2} total={2} titulo="Digite três linhas e acompanhe o contador de programa" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            Com o interpretador BASIC, o programa deixou de ser interruptor e virou texto. Monte as três linhas para
            imprimir <strong>1, 4 e 9</strong> e observe o <strong>PC</strong> — o contador de programa — pulando de
            linha em linha na memória.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Linhas disponíveis</p>
              <div className="space-y-1.5">
                {LINHAS.filter((linha) => !programa.includes(linha.id)).map((linha) => (
                  <button
                    key={linha.id}
                    type="button"
                    onClick={() => {
                      setPrograma((atual) => [...atual, linha.id])
                      setSaidaBasic(null)
                      setPc(null)
                    }}
                    disabled={rodando || acertouPrograma}
                    className="w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-left font-mono text-xs font-bold text-slate-800 transition hover:border-brand-400 hover:bg-brand-50"
                  >
                    {linha.texto}
                  </button>
                ))}
                {programa.length === LINHAS.length && (
                  <p className="text-xs font-bold text-slate-500">Todas as linhas estão no programa.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs">
              <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>terminal</span>
                <span className={pc !== null ? 'text-amber-300' : 'text-slate-500'}>PC: {pc ?? '—'}</span>
              </div>
              {programa.length === 0 && <p className="text-slate-500">pronto</p>}
              {programa.map((id, indice) => {
                const linha = LINHAS.find((item) => item.id === id)
                if (!linha) return null
                const ativa = pc === linha.numero
                return (
                  <button
                    key={`${id}-${indice}`}
                    type="button"
                    onClick={() => {
                      setPrograma((atual) => atual.filter((_, posicao) => posicao !== indice))
                      setSaidaBasic(null)
                      setPc(null)
                    }}
                    disabled={rodando || acertouPrograma}
                    className={`block w-full text-left ${
                      ativa ? 'bg-amber-300/20 text-amber-200' : 'text-emerald-300'
                    }`}
                  >
                    {ativa ? '▶ ' : '  '}
                    {linha.texto}
                  </button>
                )
              })}
              {saidaBasic && (
                <div className="mt-2 border-t border-slate-700 pt-2 text-white">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">saída</p>
                  <p>{saidaBasic.length > 0 ? saidaBasic.join('  ') : '(vazia)'}</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <PrimaryButton onClick={executarBasic} disabled={programa.length !== 3 || rodando || acertouPrograma}>
              <Play size={16} aria-hidden="true" /> RUN
            </PrimaryButton>
            <StatBox label="Execuções erradas" value={erros2} tone={erros2 > 0 ? 'warn' : 'default'} />
          </div>

          {saidaBasic && !acertouPrograma && (
            <div className="mt-3">
              <Feedback status="wrong" title="A saída não é 1, 4, 9">
                O PC percorre as linhas na ordem em que elas estão na memória. Se o NEXT vier antes do PRINT, o laço não
                repete o cálculo.
              </Feedback>
            </div>
          )}

          {!acertouPrograma && dicas2 === 0 && erros2 > 0 && (
            <div className="mt-3">
              <GhostButton onClick={() => setDicas2(1)} className="!px-3 !py-1.5 !text-xs">
                Pedir uma dica
              </GhostButton>
            </div>
          )}
          {dicas2 > 0 && !acertouPrograma && (
            <div className="mt-3">
              <Hint>
                A ordem é a ordem do BASIC: abrir o laço (FOR), fazer a conta (PRINT) e fechar o laço (NEXT). O NEXT
                manda o PC voltar para a linha do PRINT.
              </Hint>
            </div>
          )}

          {acertouPrograma && (
            <div className="mt-3 space-y-3">
              <Feedback status="correct" title="Saída: 1 4 9">
                O processador não sabe o que é um laço: ele só busca a próxima instrução no endereço indicado pelo PC. O
                NEXT apenas manda o PC voltar. Toda a repetição que você vê na tela é o mesmo trecho de memória sendo
                lido de novo.
              </Feedback>
              <PrimaryButton onClick={() => setEtapa(3)}>
                Ver a ficha e registrar <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </Card>
      )}

      {etapa === 3 && (
        <div className="space-y-4">
          <FichaPioneiro
            nome="Federico Faggin e a equipe do Intel 4004"
            epoca="Intel · 1971"
            contribuicao="Faggin liderou o projeto do primeiro microprocessador comercial, com Masatoshi Shima, Marcian Hoff e Stanley Mazor. O 4004 juntou em um único chip o que antes ocupava uma placa inteira: cerca de 2.300 transistores, clock de 740 kHz, lançado em 15 de novembro de 1971."
            curiosidade="O 4004 nasceu de um pedido de calculadora japonesa, não de um computador. O Altair 8800 chegou em 1975 como kit para montar em casa, e o IBM PC, em 1981, transformou o microcomputador em padrão de mercado."
          />
          <CadernoCard eraId={5} />
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-slate-900">Era restaurada</p>
              <p className="text-xs text-slate-500">
                Compreensão {pontuacao.compreensao} · Execução {pontuacao.execucao} · Eficiência{' '}
                {pontuacao.eficiencia} · Registro até 20
              </p>
            </div>
            <PrimaryButton
              onClick={() => {
                salvarEra(5, {
                  compreensao: pontuacao.compreensao,
                  execucao: pontuacao.execucao,
                  eficiencia: pontuacao.eficiencia,
                  tentativas: erros1 + erros2,
                  dicas: dicas1 + dicas2,
                })
                onConcluir()
              }}
            >
              <MonitorCog size={16} aria-hidden="true" /> Voltar ao museu
            </PrimaryButton>
          </Card>
        </div>
      )}
    </EraShell>
  )
}

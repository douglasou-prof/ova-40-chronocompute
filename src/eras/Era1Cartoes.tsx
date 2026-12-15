import { useMemo, useState } from 'react'
import { ArrowRight, Play, Scissors, Sparkles, Undo2 } from 'lucide-react'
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
  SectionTitle,
  StatBox,
} from '../components/ui'
import {
  pontosCompreensao,
  pontosEficiencia,
  pontosExecucao,
  useProgresso,
} from '../lib/progress'

/* Alvo do tecido: um motivo circular de 6 x 6. 1 = fio levantado (furo no cartão). */
const ALVO = [
  0, 0, 1, 1, 0, 0,
  0, 1, 0, 0, 1, 0,
  1, 0, 0, 0, 0, 1,
  1, 0, 0, 0, 0, 1,
  0, 1, 0, 0, 1, 0,
  0, 0, 1, 1, 0, 0,
]

type Carta = { id: string; texto: string; tipo: 'LDA' | 'ADD' | 'MUL' | 'PRN'; valor?: number }

const CARTAS: Carta[] = [
  { id: 'lda', texto: 'LDA 5', tipo: 'LDA', valor: 5 },
  { id: 'add', texto: 'ADD 3', tipo: 'ADD', valor: 3 },
  { id: 'mul', texto: 'MUL 3', tipo: 'MUL', valor: 3 },
  { id: 'prn', texto: 'PRN', tipo: 'PRN' },
]

function Grade({
  valores,
  interativa = false,
  onToggle,
  rotulo,
}: {
  valores: number[]
  interativa?: boolean
  onToggle?: (indice: number) => void
  rotulo: string
}) {
  return (
    <div
      className="grid grid-cols-6 gap-1 rounded-2xl border-2 border-slate-300 bg-[#f6efe1] p-2"
      role={interativa ? 'group' : 'img'}
      aria-label={rotulo}
    >
      {valores.map((valor, indice) => (
        <button
          key={indice}
          type="button"
          disabled={!interativa}
          onClick={() => onToggle?.(indice)}
          aria-label={`Linha ${Math.floor(indice / 6) + 1}, coluna ${(indice % 6) + 1}: ${
            valor ? 'com furo' : 'sem furo'
          }`}
          aria-pressed={interativa ? Boolean(valor) : undefined}
          className={`furo aspect-square w-full ${
            valor
              ? 'border-amber-700 bg-amber-800 shadow-inner'
              : 'border-amber-200/70 bg-[#fbf7ee]'
          } ${interativa ? 'cursor-pointer hover:border-amber-500' : 'cursor-default'}`}
        >
          {valor ? <span className="block h-2 w-2 rounded-full bg-[#fbf7ee]" /> : null}
        </button>
      ))}
    </div>
  )
}

export function Era1Cartoes({ onConcluir, onVoltar }: { onConcluir: () => void; onVoltar: () => void }) {
  const { salvarEra } = useProgresso()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)

  /* Etapa 1: perfuração do cartão do tear. */
  const [cartao, setCartao] = useState<number[]>(Array(36).fill(0))
  const [tecido, setTecido] = useState<number[] | null>(null)
  const [erros1, setErros1] = useState(0)
  const [acertouCartao, setAcertouCartao] = useState(false)

  /* Etapa 2: programa de quatro cartões na máquina analítica. */
  const [programa, setPrograma] = useState<string[]>([])
  const [saida, setSaida] = useState<number[] | null>(null)
  const [traco, setTraco] = useState<string[]>([])
  const [erros2, setErros2] = useState(0)
  const [acertouPrograma, setAcertouPrograma] = useState(false)
  const [dicas, setDicas] = useState(0)

  const pontuacao = useMemo(() => {
    const compreensao = pontosCompreensao(erros1)
    const execucao = pontosExecucao(dicas, erros2)
    const eficiencia = pontosEficiencia(erros1 + erros2)
    return { compreensao, execucao, eficiencia }
  }, [erros1, erros2, dicas])

  function alternarFuro(indice: number) {
    if (acertouCartao) return
    setCartao((atual) => atual.map((valor, posicao) => (posicao === indice ? 1 - valor : valor)))
    setTecido(null)
  }

  function executarTear() {
    setTecido(cartao)
    const igual = cartao.every((valor, indice) => valor === ALVO[indice])
    if (igual) {
      setAcertouCartao(true)
    } else {
      setErros1((valor) => valor + 1)
    }
  }

  function executarPrograma() {
    let acumulador = 0
    const saidaFinal: number[] = []
    const passos: string[] = []
    programa.forEach((id) => {
      const carta = CARTAS.find((item) => item.id === id)
      if (!carta) return
      if (carta.tipo === 'LDA') acumulador = carta.valor ?? 0
      if (carta.tipo === 'ADD') acumulador += carta.valor ?? 0
      if (carta.tipo === 'MUL') acumulador *= carta.valor ?? 0
      if (carta.tipo === 'PRN') saidaFinal.push(acumulador)
      passos.push(`${carta.texto} → acumulador = ${acumulador}`)
    })
    setSaida(saidaFinal)
    setTraco(passos)
    const correto = saidaFinal.length === 1 && saidaFinal[0] === 24
    if (correto) {
      setAcertouPrograma(true)
    } else {
      setErros2((valor) => valor + 1)
    }
  }

  function concluir() {
    salvarEra(1, {
      compreensao: pontuacao.compreensao,
      execucao: pontuacao.execucao,
      eficiencia: pontuacao.eficiencia,
      tentativas: erros1 + erros2,
      dicas,
    })
    onConcluir()
  }

  return (
    <EraShell eraId={1} onVoltar={onVoltar}>
      {etapa === 1 && (
        <Card>
          <Etapa numero={1} total={2} titulo="Perfure o cartão que controla o tear" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            O tear de Jacquard, de 1804, lia uma fita de cartões perfurados: onde havia furo, a agulha levantava o fio.
            Aqui, <strong>furo = fio levantado = quadradinho escuro no tecido</strong>. Monte o cartão para reproduzir o
            motivo ao lado.
          </p>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Cartão que você perfura (clique para furar)
              </p>
              <Grade valores={cartao} interativa onToggle={alternarFuro} rotulo="Cartão perfurado" />
            </div>
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Tecido desejado (encomenda do cliente)
              </p>
              <Grade valores={ALVO} rotulo="Motivo do tecido desejado" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <PrimaryButton onClick={executarTear} disabled={acertouCartao}>
              <Play size={16} aria-hidden="true" /> Executar o tear
            </PrimaryButton>
            <GhostButton onClick={() => setCartao(Array(36).fill(0))} disabled={acertouCartao}>
              <Undo2 size={16} aria-hidden="true" /> Limpar cartão
            </GhostButton>
            <StatBox label="Execuções erradas" value={erros1} tone={erros1 > 0 ? 'warn' : 'default'} />
          </div>

          {tecido && !acertouCartao && (
            <div className="mt-4">
              <Feedback status="wrong" title="O tecido saiu diferente">
                Compare o tecido abaixo com o desenho desejado. Cada célula errada é um furo faltando ou sobrando.
              </Feedback>
              <div className="mt-3 max-w-[220px]">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Tecido que o tear produziu
                </p>
                <Grade valores={tecido} rotulo="Tecido produzido pelo tear" />
              </div>
            </div>
          )}

          {acertouCartao && (
            <div className="mt-4 space-y-3">
              <Feedback status="correct" title="Tecido aprovado">
                O tear não entende de desenho: ele apenas obedece à fita. Troque o cartão e o tecido muda — a máquina
                continua a mesma. Esse é o primeiro passo do que hoje chamamos de programa.
              </Feedback>
              <PrimaryButton onClick={() => setEtapa(2)}>
                Ir para a máquina analítica <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </Card>
      )}

      {etapa === 2 && (
        <Card>
          <Etapa numero={2} total={2} titulo="Escreva seu primeiro programa de quatro cartões" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            Em 1837, Babbage projetou a Máquina Analítica com um <strong>moinho</strong> (que calcula) e um{' '}
            <strong>armazém</strong> (que guarda). O programa entraria por cartões. Monte os quatro cartões na ordem
            certa para que a máquina <strong>imprima 24</strong>.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Cartões disponíveis
              </p>
              <div className="flex flex-wrap gap-2">
                {CARTAS.filter((carta) => !programa.includes(carta.id)).map((carta) => (
                  <button
                    key={carta.id}
                    type="button"
                    onClick={() => {
                      setPrograma((atual) => [...atual, carta.id])
                      setSaida(null)
                      setTraco([])
                    }}
                    disabled={acertouPrograma}
                    className="rounded-lg border-2 border-amber-300 bg-[#fbf7ee] px-3 py-2 font-mono text-sm font-bold text-amber-900 shadow-sm transition hover:border-amber-500 active:scale-[0.98] disabled:opacity-50"
                  >
                    {carta.texto}
                  </button>
                ))}
                {programa.length === CARTAS.length && (
                  <span className="self-center text-xs font-bold text-slate-500">
                    Todos os cartões foram usados.
                  </span>
                )}
              </div>
              <div className="mt-3">
                {dicas === 0 && !acertouPrograma && (
                  <GhostButton onClick={() => setDicas(1)} className="!px-3 !py-1.5 !text-xs">
                    <Sparkles size={14} aria-hidden="true" /> Pedir uma dica
                  </GhostButton>
                )}
                {dicas > 0 && !acertouPrograma && (
                  <Hint>
                    O acumulador começa em zero. Carregue o 5, some o 3 e só então multiplique por 3. O PRN precisa ser
                    o último cartão.
                  </Hint>
                )}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-3">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Fita da máquina (ordem de leitura)
              </p>
              <ol className="space-y-1.5">
                {programa.length === 0 && (
                  <li className="rounded-lg border-2 border-dashed border-slate-300 px-3 py-2 text-sm text-slate-400">
                    A fita está vazia.
                  </li>
                )}
                {programa.map((id, posicao) => {
                  const carta = CARTAS.find((item) => item.id === id)
                  return (
                    <li key={`${id}-${posicao}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setPrograma((atual) => atual.filter((_, indice) => indice !== posicao))
                          setSaida(null)
                          setTraco([])
                        }}
                        disabled={acertouPrograma}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-left font-mono text-sm font-bold text-slate-800 shadow-sm transition hover:border-rose-300 hover:bg-rose-50"
                      >
                        <span className="mr-2 text-xs text-slate-400">{posicao + 1}º</span>
                        {carta?.texto}
                        <span className="ml-2 text-[11px] font-bold text-slate-400">remover</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <PrimaryButton onClick={executarPrograma} disabled={programa.length !== 4 || acertouPrograma}>
              <Play size={16} aria-hidden="true" /> Executar passo a passo
            </PrimaryButton>
            <StatBox label="Execuções erradas" value={erros2} tone={erros2 > 0 ? 'warn' : 'default'} />
          </div>

          {traco.length > 0 && (
            <div className="mt-3 rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300">
              {traco.map((passo, indice) => (
                <p key={indice}>
                  <span className="text-slate-500">{String(indice + 1).padStart(2, '0')} </span>
                  {passo}
                </p>
              ))}
              <p className="mt-1 text-white">
                saída: {saida && saida.length > 0 ? saida.join(', ') : '(nada foi impresso)'}
              </p>
            </div>
          )}

          {saida && !acertouPrograma && (
            <div className="mt-3">
              <Feedback status="wrong" title="A máquina obedeceu, mas o resultado não é 24">
                O programa faz exatamente o que a fita manda. Se a saída está errada, a ordem dos cartões está errada.
              </Feedback>
            </div>
          )}

          {acertouPrograma && (
            <div className="mt-3">
              <Feedback status="correct" title="Programa funcionando: 24">
                Você acabou de escrever um programa. Em 1843, Ada Lovelace publicou a Nota G com o primeiro algoritmo
                para uma máquina — um programa para calcular números de Bernoulli na Máquina Analítica, que nunca chegou
                a ser construída.
              </Feedback>
              <div className="mt-3">
                <PrimaryButton onClick={() => setEtapa(3)}>
                  Ver a ficha e registrar <ArrowRight size={16} aria-hidden="true" />
                </PrimaryButton>
              </div>
            </div>
          )}
        </Card>
      )}

      {etapa === 3 && (
        <div className="space-y-4">
          <FichaPioneiro
            nome="Ada Lovelace (1815–1852)"
            epoca="Londres · Máquina Analítica"
            contribuicao="Traduziu e anotou o artigo de Menabrea sobre a Máquina Analítica e, na Nota G, descreveu passo a passo um algoritmo para calcular números de Bernoulli. Percebeu que a máquina poderia manipular símbolos, não só números."
            curiosidade="A Máquina Analítica nunca foi construída: Babbage morreu sem terminá-la. O primeiro algoritmo publicado para um computador rodou quase um século depois, em outra máquina."
          />
          <CadernoCard eraId={1} />
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-slate-900">Era restaurada</p>
              <p className="text-xs text-slate-500">
                Compreensão {pontuacao.compreensao} · Execução {pontuacao.execucao} · Eficiência{' '}
                {pontuacao.eficiencia} · Registro até 20
              </p>
            </div>
            <PrimaryButton onClick={concluir}>
              <Scissors size={16} aria-hidden="true" /> Voltar ao museu
            </PrimaryButton>
          </Card>
        </div>
      )}
    </EraShell>
  )
}

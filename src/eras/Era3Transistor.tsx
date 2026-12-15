import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CircuitBoard, Cpu, Lightbulb, Power, RotateCcw, Thermometer } from 'lucide-react'
import { CadernoCard } from '../components/CadernoCard'
import { EraShell } from '../components/EraShell'
import { FichaPioneiro } from '../components/FichaPioneiro'
import {
  Barra,
  Card,
  Etapa,
  Feedback,
  GhostButton,
  Hint,
  Opcao,
  PrimaryButton,
  StatBox,
} from '../components/ui'
import {
  pontosCompreensao,
  pontosEficiencia,
  pontosExecucao,
  useProgresso,
} from '../lib/progress'

type Topologia = 'serie' | 'cruzada' | 'capacitor'

const TOPOLOGIAS: { id: Topologia; nome: string; descricao: string; certo: boolean }[] = [
  {
    id: 'serie',
    nome: 'Dois transistores em série',
    descricao: 'A entrada atravessa os dois e sai amplificada. Sem caminho de volta, nada fica guardado.',
    certo: false,
  },
  {
    id: 'cruzada',
    nome: 'Realimentação cruzada',
    descricao: 'A saída de cada transistor alimenta a entrada do outro. Um mantém o outro ligado.',
    certo: true,
  },
  {
    id: 'capacitor',
    nome: 'Um transistor e um capacitor',
    descricao: 'A carga fica no capacitor por um instante e se perde.',
    certo: false,
  },
]

function Diagrama({ tipo }: { tipo: Topologia }) {
  return (
    <svg viewBox="0 0 180 96" className="h-24 w-full" role="img" aria-label={`Diagrama: ${tipo}`}>
      {tipo === 'serie' && (
        <>
          <line x1="8" y1="48" x2="44" y2="48" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="58" cy="48" r="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <text x="58" y="52" textAnchor="middle" fontSize="10" fill="#0369a1" fontWeight="700">
            T1
          </text>
          <line x1="72" y1="48" x2="96" y2="48" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="110" cy="48" r="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <text x="110" y="52" textAnchor="middle" fontSize="10" fill="#0369a1" fontWeight="700">
            T2
          </text>
          <line x1="124" y1="48" x2="170" y2="48" stroke="#94a3b8" strokeWidth="2" />
          <text x="8" y="34" fontSize="9" fill="#64748b">
            entrada
          </text>
          <text x="150" y="34" fontSize="9" fill="#64748b">
            saída
          </text>
        </>
      )}
      {tipo === 'cruzada' && (
        <>
          <circle cx="56" cy="48" r="15" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          <text x="56" y="52" textAnchor="middle" fontSize="10" fill="#15803d" fontWeight="700">
            T1
          </text>
          <circle cx="124" cy="48" r="15" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          <text x="124" y="52" textAnchor="middle" fontSize="10" fill="#15803d" fontWeight="700">
            T2
          </text>
          <path d="M71 40 Q90 24 109 40" fill="none" stroke="#16a34a" strokeWidth="2" markerEnd="url(#seta)" />
          <path d="M109 56 Q90 72 71 56" fill="none" stroke="#16a34a" strokeWidth="2" markerEnd="url(#seta)" />
          <defs>
            <marker id="seta" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
              <path d="M0 0 L6 3 L0 6 z" fill="#16a34a" />
            </marker>
          </defs>
          <text x="90" y="14" textAnchor="middle" fontSize="9" fill="#15803d" fontWeight="700">
            saída de um na entrada do outro
          </text>
        </>
      )}
      {tipo === 'capacitor' && (
        <>
          <circle cx="62" cy="48" r="15" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
          <text x="62" y="52" textAnchor="middle" fontSize="10" fill="#b91c1c" fontWeight="700">
            T1
          </text>
          <line x1="77" y1="48" x2="104" y2="48" stroke="#94a3b8" strokeWidth="2" />
          <line x1="104" y1="34" x2="104" y2="62" stroke="#dc2626" strokeWidth="3" />
          <line x1="112" y1="34" x2="112" y2="62" stroke="#dc2626" strokeWidth="3" />
          <line x1="112" y1="48" x2="150" y2="48" stroke="#94a3b8" strokeWidth="2" />
          <text x="108" y="78" textAnchor="middle" fontSize="9" fill="#b91c1c">
            capacitor
          </text>
        </>
      )}
    </svg>
  )
}

export function Era3Transistor({ onConcluir, onVoltar }: { onConcluir: () => void; onVoltar: () => void }) {
  const { salvarEra } = useProgresso()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)

  /* Etapa 1 — topologia e operação do flip-flop. */
  const [escolhida, setEscolhida] = useState<Topologia | null>(null)
  const [q, setQ] = useState(0)
  const [mensagem, setMensagem] = useState('')
  const [errosTopologia, setErrosTopologia] = useState(0)
  const [dicas1, setDicas1] = useState(0)
  const [provou, setProvou] = useState(false)

  /* Etapa 2 — substituição e decisão de projeto. */
  const [trocados, setTrocados] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [errosDecisao, setErrosDecisao] = useState(0)
  const [dicas2, setDicas2] = useState(0)

  const correta = escolhida === 'cruzada'

  useEffect(() => {
    if (q !== 1) return
    if (escolhida === 'serie' || escolhida === 'capacitor') {
      const tempo = window.setTimeout(() => {
        setQ(0)
        setMensagem(
          escolhida === 'serie'
            ? 'Quando o pulso termina, a saída volta a zero: essa montagem amplifica, mas não guarda.'
            : 'A carga do capacitor se esvai em instantes: o estado não se sustenta.',
        )
      }, 1200)
      return () => window.clearTimeout(tempo)
    }
    return undefined
  }, [q, escolhida])

  const metricas = useMemo(() => {
    const fator = trocados / 6
    return {
      calor: 100 - 90 * fator,
      volume: 100 - 90 * fator,
      consumo: 100 - 88 * fator,
      velocidade: 30 + 66 * fator,
    }
  }, [trocados])

  const pontuacao = useMemo(
    () => ({
      compreensao: pontosCompreensao(errosTopologia),
      execucao: pontosExecucao(dicas1 + dicas2, errosDecisao),
      eficiencia: pontosEficiencia(errosTopologia + errosDecisao),
    }),
    [errosTopologia, errosDecisao, dicas1, dicas2],
  )

  function escolher(tipo: Topologia) {
    setEscolhida(tipo)
    setQ(0)
    setMensagem('')
    setProvou(false)
    if (tipo !== 'cruzada') setErrosTopologia((valor) => valor + 1)
  }

  function pulsar(valor: number) {
    setQ(valor)
    setMensagem('')
  }

  const decisaoCerta = escolha === 1

  return (
    <EraShell eraId={3} onVoltar={onVoltar}>
      {etapa === 1 && (
        <Card>
          <Etapa numero={1} total={2} titulo="Monte uma memória de 1 bit com dois transistores" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            O transistor inventado em 1947 é um interruptor pequeno e frio. Mas guardar informação exige mais do que
            ligar e desligar: exige <strong>lembrar</strong>. Escolha a montagem capaz de manter o valor depois que o
            pulso termina.
          </p>

          <div className="grid gap-2 sm:grid-cols-3">
            {TOPOLOGIAS.map((topologia) => (
              <button
                key={topologia.id}
                type="button"
                onClick={() => escolher(topologia.id)}
                aria-pressed={escolhida === topologia.id}
                className={`rounded-xl border-2 p-2 text-left transition ${
                  escolhida === topologia.id
                    ? topologia.certo
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-rose-400 bg-rose-50'
                    : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/60'
                }`}
              >
                <Diagrama tipo={topologia.id} />
                <p className="mt-1 text-xs font-extrabold text-slate-900">{topologia.nome}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{topologia.descricao}</p>
              </button>
            ))}
          </div>

          {escolhida && (
            <div className="mt-4 space-y-3">
              <div className="painel flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full border-2 ${
                      q ? 'border-amber-400 bg-amber-300 text-amber-900 shadow-[0_0_18px_rgba(251,191,36,0.7)]' : 'border-slate-300 bg-slate-200 text-slate-400'
                    }`}
                    aria-hidden="true"
                  >
                    <Lightbulb size={18} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Saída Q</p>
                    <p className="font-mono text-lg font-black text-slate-900" aria-live="polite">
                      {q} · {q ? '1 bit guardado' : 'apagado'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <PrimaryButton onClick={() => pulsar(1)} disabled={q === 1} className="!px-3 !py-1.5 !text-xs">
                    <Power size={14} aria-hidden="true" /> SET
                  </PrimaryButton>
                  <GhostButton onClick={() => pulsar(0)} className="!px-3 !py-1.5 !text-xs">
                    <RotateCcw size={14} aria-hidden="true" /> RESET
                  </GhostButton>
                </div>
              </div>

              {mensagem && <Feedback status="wrong">{mensagem}</Feedback>}

              {correta && q === 1 && !provou && (
                <Feedback status="info" title="Agora solte o pulso">
                  A luz continua acesa mesmo sem sinal na entrada. É isso que diferencia uma memória de um interruptor.
                </Feedback>
              )}

              {correta && (
                <div className="flex flex-wrap items-center gap-2">
                  <GhostButton onClick={() => pulsar(0)} className="!px-3 !py-1.5 !text-xs">
                    Testar apagar (RESET)
                  </GhostButton>
                  <PrimaryButton onClick={() => setProvou(true)} className="!px-3 !py-1.5 !text-xs">
                    Confirmar que guarda 1 bit <ArrowRight size={14} aria-hidden="true" />
                  </PrimaryButton>
                </div>
              )}

              {!correta && dicas1 === 0 && (
                <GhostButton onClick={() => setDicas1(1)} className="!px-3 !py-1.5 !text-xs">
                  Pedir uma dica
                </GhostButton>
              )}
              {!correta && dicas1 > 0 && (
                <Hint>
                  Para lembrar um valor, o circuito precisa alimentar a si mesmo. Qual das três montagens tem uma saída
                  que volta para uma entrada?
                </Hint>
              )}
            </div>
          )}

          {provou && (
            <div className="mt-4 space-y-3">
              <Feedback status="correct" title="Flip-flop montado">
                Dois transistores cruzados guardam 1 bit: liga, solta o pulso, e o valor permanece. Uma memória é feita
                de milhões dessas células. Com válvulas, a mesma célula ocupava muito mais espaço, esquentava e pedia
                mais energia.
              </Feedback>
              <PrimaryButton onClick={() => setEtapa(2)}>
                Trocar as válvulas do computador <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </Card>
      )}

      {etapa === 2 && (
        <Card>
          <Etapa numero={2} total={2} titulo="Substitua o componente e meça o que muda" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            O computador a válvulas ocupa uma sala climatizada. Troque as seis válvulas da bancada por transistores e
            observe o efeito nas barras. As escalas são didáticas, para comparar ordem de grandeza.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Bancada</p>
                <StatBox label="Transistores" value={`${trocados} / 6`} tone={trocados === 6 ? 'good' : 'default'} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 6 }, (_, indice) => {
                  const trocado = indice < trocados
                  return (
                    <button
                      key={indice}
                      type="button"
                      onClick={() => setTrocados((valor) => Math.max(valor, indice + 1))}
                      className={`flex h-20 flex-col items-center justify-center gap-1 rounded-xl border-2 transition ${
                        trocado
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                          : 'border-rose-300 bg-rose-50 text-rose-700 hover:border-rose-400'
                      }`}
                      aria-label={trocado ? `Válvula ${indice + 1} já substituída` : `Substituir a válvula ${indice + 1}`}
                    >
                      {trocado ? <Cpu size={22} aria-hidden="true" /> : <Thermometer size={22} aria-hidden="true" />}
                      <span className="text-[10px] font-extrabold">{trocado ? 'transistor' : 'válvula'}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-3 rounded-xl bg-slate-50 p-3">
              <Barra label="Calor produzido" valor={metricas.calor} tom="rose" />
              <Barra label="Volume ocupado" valor={metricas.volume} tom="rose" />
              <Barra label="Consumo de energia" valor={metricas.consumo} tom="rose" />
              <Barra label="Velocidade de cálculo" valor={metricas.velocidade} tom="emerald" />
              <p className="text-[11px] leading-snug text-slate-500">
                Escala didática: o objetivo é comparar ordem de grandeza, não medir um modelo específico.
              </p>
            </div>
          </div>

          {trocados === 6 && (
            <div className="mt-4 space-y-3">
              <Feedback status="info" title="A máquina encolheu">
                Menos calor, menos volume e menos energia para a mesma tarefa. Foi isso que permitiu tirar o computador
                da sala climatizada.
              </Feedback>

              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                <p className="mb-2 text-sm font-extrabold text-slate-900">
                  A IBM quer lançar o computador a transistor. O que fazer com o projeto?
                </p>
                <div className="space-y-2">
                  {[
                    'Reaproveitar o chassi do ENIAC e trocar as válvulas por transistores, peça por peça.',
                    'Projetar uma máquina nova, pensada desde o início em torno do transistor.',
                    'Manter as válvulas e apenas diminuir o tamanho do gabinete.',
                  ].map((texto, indice) => (
                    <Opcao
                      key={indice}
                      onClick={() => {
                        setEscolha(indice)
                        if (indice !== 1) setErrosDecisao((valor) => valor + 1)
                      }}
                      selecionada={escolha === indice}
                      estado={escolha === indice ? (indice === 1 ? 'certo' : 'errado') : 'neutro'}
                      disabled={decisaoCerta}
                    >
                      {texto}
                    </Opcao>
                  ))}
                </div>
                {escolha !== null && !decisaoCerta && (
                  <p className="mt-2 text-xs font-bold text-rose-700">
                    Não foi assim que aconteceu. Os computadores a transistor, como o IBM 1401 de 1959, foram projetos
                    novos — não reformas de máquinas a válvula.
                  </p>
                )}
                {!decisaoCerta && dicas2 === 0 && (
                  <GhostButton onClick={() => setDicas2(1)} className="mt-2 !px-3 !py-1.5 !text-xs">
                    Pedir uma dica
                  </GhostButton>
                )}
                {dicas2 > 0 && !decisaoCerta && (
                  <div className="mt-2">
                    <Hint>
                      Trocar o componente muda o tamanho, o calor e a velocidade. Se tudo muda, o projeto inteiro muda
                      junto.
                    </Hint>
                  </div>
                )}
              </div>

              {decisaoCerta && (
                <PrimaryButton onClick={() => setEtapa(3)}>
                  Ver a ficha e registrar <ArrowRight size={16} aria-hidden="true" />
                </PrimaryButton>
              )}
            </div>
          )}
        </Card>
      )}

      {etapa === 3 && (
        <div className="space-y-4">
          <FichaPioneiro
            nome="Grace Hopper (1906–1992)"
            epoca="Marinha dos EUA · Compiladores"
            contribuicao="Criou o primeiro compilador, o A-0, em 1952, e o FLOW-MATIC em 1957, que influenciou a criação do COBOL em 1959. Defendeu que o programador deveria escrever perto da linguagem humana, e não em código de máquina."
            curiosidade="Em 1947, a equipe do Harvard Mark II colou no caderno de registros uma mariposa encontrada em um relé, com a anotação de que era o primeiro caso real de um inseto causando defeito. A palavra “bug” já existia, mas o registro ficou famoso."
          />
          <CadernoCard eraId={3} />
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
                salvarEra(3, {
                  compreensao: pontuacao.compreensao,
                  execucao: pontuacao.execucao,
                  eficiencia: pontuacao.eficiencia,
                  tentativas: errosTopologia + errosDecisao,
                  dicas: dicas1 + dicas2,
                })
                onConcluir()
              }}
            >
              <CircuitBoard size={16} aria-hidden="true" /> Voltar ao museu
            </PrimaryButton>
          </Card>
        </div>
      )}
    </EraShell>
  )
}

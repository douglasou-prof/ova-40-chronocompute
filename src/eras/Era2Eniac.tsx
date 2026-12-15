import { useMemo, useState } from 'react'
import { ArrowRight, Cable, Clock, CreditCard, Gauge, Search, Zap } from 'lucide-react'
import { CadernoCard } from '../components/CadernoCard'
import { EraShell } from '../components/EraShell'
import { FichaPioneiro } from '../components/FichaPioneiro'
import {
  Card,
  Etapa,
  Feedback,
  GhostButton,
  Hint,
  Opcao,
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

type Painel = {
  id: string
  nome: string
  casa: string
  saida: number
  esperado: number
}

const PAINEIS: Painel[] = [
  { id: 'mil', nome: 'Acumulador 1', casa: 'milhar', saida: 6, esperado: 6 },
  { id: 'cen', nome: 'Acumulador 2', casa: 'centena', saida: 8, esperado: 9 },
  { id: 'dez', nome: 'Acumulador 3', casa: 'dezena', saida: 1, esperado: 1 },
  { id: 'uni', nome: 'Acumulador 4', casa: 'unidade', saida: 2, esperado: 2 },
]

const VALVULAS = [
  { id: 'e7', rotulo: 'Estágio 7', certo: false },
  { id: 'e8', rotulo: 'Estágio 8', certo: false },
  { id: 'e9', rotulo: 'Estágio 9', certo: true },
  { id: 'e0', rotulo: 'Estágio 0', certo: false },
]

const CABOS = [
  { id: 'a', nome: 'Saída do acumulador A', tomada: 'Entrada 1 do somador' },
  { id: 'b', nome: 'Saída do acumulador B', tomada: 'Entrada 2 do somador' },
  { id: 'c', nome: 'Saída do somador', tomada: 'Acumulador C' },
  { id: 'd', nome: 'Pulso de controle', tomada: 'Unidade de programa' },
]

const OPCOES = [
  'Porque o cartão é lido por uma máquina mais rápida do que o operador humano.',
  'Porque o programa deixou de ser a posição dos cabos e passou a ser um dado que a máquina lê.',
  'Porque o ENIAC ficou menor e mais leve depois da manutenção.',
]

const CORRETA = 1

export function Era2Eniac({ onConcluir, onVoltar }: { onConcluir: () => void; onVoltar: () => void }) {
  const { salvarEra } = useProgresso()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)

  /* Etapa 1 — diagnóstico. */
  const [sondados, setSondados] = useState<string[]>([])
  const [achou, setAchou] = useState(false)
  const [escolhaValvula, setEscolhaValvula] = useState<string | null>(null)
  const [errosValvula, setErrosValvula] = useState(0)
  const [dicas1, setDicas1] = useState(0)

  /* Etapa 2 — recabeamento contra cartão. */
  const [caboSelecionado, setCaboSelecionado] = useState<string | null>(null)
  const [conectados, setConectados] = useState<string[]>([])
  const [aviso, setAviso] = useState('')
  const [modoCartao, setModoCartao] = useState(false)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [errosEscolha, setErrosEscolha] = useState(0)
  const [dicas2, setDicas2] = useState(0)

  const horasCabos = conectados.length * 12

  const pontuacao = useMemo(
    () => ({
      compreensao: pontosCompreensao(errosValvula),
      execucao: pontosExecucao(dicas1 + dicas2, errosEscolha),
      eficiencia: pontosEficiencia(errosValvula + errosEscolha),
    }),
    [errosValvula, errosEscolha, dicas1, dicas2],
  )

  function sondar(painel: Painel) {
    if (sondados.includes(painel.id)) return
    setSondados((atual) => [...atual, painel.id])
    if (painel.saida !== painel.esperado) setAchou(true)
  }

  function trocarValvula(id: string) {
    setEscolhaValvula(id)
    const valvula = VALVULAS.find((item) => item.id === id)
    if (!valvula?.certo) setErrosValvula((valor) => valor + 1)
  }

  function conectar(tomada: string) {
    if (!caboSelecionado) {
      setAviso('Escolha um cabo primeiro.')
      return
    }
    const cabo = CABOS.find((item) => item.id === caboSelecionado)
    if (!cabo) return
    if (cabo.tomada !== tomada) {
      setAviso(`Essa tomada não é desse cabo. ${cabo.nome} vai em "${cabo.tomada}".`)
      return
    }
    setConectados((atual) => [...atual, cabo.id])
    setCaboSelecionado(null)
    setAviso('')
  }

  function responder() {
    if (escolha === null) return
    if (escolha !== CORRETA) setErrosEscolha((valor) => valor + 1)
  }

  const valvulaCerta = escolhaValvula === 'e9'
  const todosConectados = conectados.length === CABOS.length
  const respostaCerta = escolha === CORRETA

  return (
    <EraShell eraId={2} onVoltar={onVoltar}>
      {etapa === 1 && (
        <Card>
          <Etapa numero={1} total={2} titulo="Descubra qual painel está com defeito" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            O operador pediu <strong>1234 + 5678</strong>. A máquina deveria mostrar <strong>6912</strong> e mostrou{' '}
            <strong>6812</strong>. Cada acumulador cuida de uma casa decimal. Só existe um jeito de descobrir o culpado
            sem abrir a máquina: medir o que cada painel está entregando.
          </p>

          <div className="painel mb-4 flex flex-wrap items-center justify-between gap-3 p-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Resultado na máquina</p>
              <p className="font-mono text-3xl font-black text-rose-700">6812</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Resultado correto</p>
              <p className="font-mono text-3xl font-black text-emerald-700">6912</p>
            </div>
            <StatBox label="Sondagens" value={`${sondados.length} / 4`} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {PAINEIS.map((painel) => {
              const sondado = sondados.includes(painel.id)
              const falho = painel.saida !== painel.esperado
              return (
                <div key={painel.id} className="painel p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{painel.nome}</p>
                      <p className="text-xs text-slate-500">Casa das {painel.casa}s</p>
                    </div>
                    <GhostButton
                      onClick={() => sondar(painel)}
                      disabled={sondado}
                      className="!px-2.5 !py-1 !text-xs"
                    >
                      <Search size={13} aria-hidden="true" /> Sondar
                    </GhostButton>
                  </div>
                  {sondado ? (
                    <p
                      className={`mt-2 rounded-lg px-2 py-1 font-mono text-xs font-bold ${
                        falho ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      entregou {painel.saida} · deveria entregar {painel.esperado}
                      {falho ? ' · painel suspeito' : ' · ok'}
                    </p>
                  ) : (
                    <p className="mt-2 rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs text-slate-400">
                      saída não medida
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          {achou && !valvulaCerta && (
            <div className="mt-4 space-y-3">
              <Feedback status="info" title="Painel 2 aberto: quatro válvulas">
                O dígito das centenas travou no 8 quando deveria virar 9. No anel de contagem, cada válvula libera a
                passagem para o dígito seguinte. Qual delas está impedindo o 9 de aparecer?
              </Feedback>

              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900 p-3" aria-label="Anel de contagem do painel">
                {Array.from({ length: 10 }, (_, digito) => (
                  <span
                    key={digito}
                    className={`grid h-8 w-8 place-items-center rounded-full font-mono text-xs font-bold ${
                      digito <= 8 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {digito}
                  </span>
                ))}
                <span className="ml-1 text-[11px] font-bold text-rose-300">← o anel para aqui</span>
              </div>

              <div className="grid gap-2 sm:grid-cols-4">
                {VALVULAS.map((valvula) => (
                  <Opcao
                    key={valvula.id}
                    onClick={() => trocarValvula(valvula.id)}
                    selecionada={escolhaValvula === valvula.id}
                    estado={
                      escolhaValvula === valvula.id
                        ? valvula.certo
                          ? 'certo'
                          : 'errado'
                        : 'neutro'
                    }
                    disabled={valvulaCerta}
                  >
                    <span className="flex items-center gap-2 font-mono">
                      <Zap size={14} aria-hidden="true" /> {valvula.rotulo}
                    </span>
                  </Opcao>
                ))}
              </div>

              {errosValvula > 0 && !valvulaCerta && (
                <Feedback status="wrong">
                  Essa válvula não é a que trava o anel. Olhe em que dígito o anel parou e qual é o próximo que deveria
                  aparecer.
                </Feedback>
              )}

              {!valvulaCerta && dicas1 === 0 && (
                <GhostButton onClick={() => setDicas1(1)} className="!px-3 !py-1.5 !text-xs">
                  Pedir uma dica
                </GhostButton>
              )}
              {dicas1 > 0 && !valvulaCerta && (
                <Hint>
                  O painel travou no 8. A válvula que precisa trocar é a do estágio que libera a passagem para o 9.
                </Hint>
              )}
            </div>
          )}

          {valvulaCerta && (
            <div className="mt-4 space-y-3">
              <Feedback status="correct" title="Válvula do estágio 9 trocada">
                O painel voltou a contar até 9 e a soma fechou em 6912. Esse método de estreitar o problema até a peça
                culpada é o que as programadoras do ENIAC faziam: estudavam as plantas da máquina e apontavam a válvula
                para o técnico trocar.
              </Feedback>
              <PrimaryButton onClick={() => setEtapa(2)}>
                Programar a máquina <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </Card>
      )}

      {etapa === 2 && (
        <Card>
          <Etapa numero={2} total={2} titulo="Programe o mesmo cálculo de dois jeitos" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            Agora o ENIAC está funcionando e precisa calcular <strong>2 + 3</strong>. Na época, programar era{' '}
            <strong>ligar cabos e posicionar interruptores</strong>. Ligue os quatro cabos abaixo e observe o relógio.
          </p>

          <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
            <div className="painel p-3">
              <SectionTitle icon={<Cable size={16} />} title="Painel de tomadas" hint="Escolha um cabo e clique na tomada certa." />
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Cabos</p>
                  <div className="space-y-1.5">
                    {CABOS.map((cabo) => {
                      const feito = conectados.includes(cabo.id)
                      return (
                        <button
                          key={cabo.id}
                          type="button"
                          onClick={() => setCaboSelecionado(cabo.id)}
                          disabled={feito || modoCartao}
                          className={`w-full rounded-lg border-2 px-2.5 py-1.5 text-left text-xs font-bold transition ${
                            feito
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : caboSelecionado === cabo.id
                                ? 'border-brand-500 bg-brand-50 text-brand-800'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-brand-300'
                          }`}
                        >
                          {feito ? '✓ ' : ''}
                          {cabo.nome}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Tomadas</p>
                  <div className="space-y-1.5">
                    {CABOS.map((cabo) => (
                      <button
                        key={cabo.tomada}
                        type="button"
                        onClick={() => conectar(cabo.tomada)}
                        disabled={conectados.includes(cabo.id) || modoCartao}
                        className="w-full rounded-lg border-2 border-slate-400 bg-slate-200 px-2.5 py-1.5 text-left text-xs font-bold text-slate-700 transition hover:border-brand-500 hover:bg-white disabled:opacity-50"
                      >
                        ○ {cabo.tomada}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {aviso && <p className="mt-2 text-xs font-bold text-rose-700">{aviso}</p>}
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-slate-900 p-3 text-white">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <Clock size={12} aria-hidden="true" /> Relógio de montagem
                </p>
                {modoCartao ? (
                  <>
                    <p className="font-mono text-2xl font-black text-emerald-300">15 min</p>
                    <p className="text-[11px] text-slate-400">furar os cartões e colocar na leitora</p>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-2xl font-black text-amber-300">
                      {horasCabos === 0 ? '0 h' : `${horasCabos} h`}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {conectados.length} de {CABOS.length} cabos ligados
                    </p>
                  </>
                )}
              </div>
              <StatBox label="Conexões" value={`${conectados.length} / ${CABOS.length}`} tone={todosConectados ? 'good' : 'default'} />
            </div>
          </div>

          {todosConectados && !modoCartao && (
            <div className="mt-4 space-y-3">
              <Feedback status="info" title="Programa montado: 48 horas de trabalho">
                Quatro cabos, dois dias de bancada — e se o programa mudasse amanhã, seria preciso desligar tudo e
                começar de novo. As programadoras do ENIAC relatavam que montar um programa levava dias ou semanas.
              </Feedback>
              <PrimaryButton onClick={() => setModoCartao(true)}>
                <CreditCard size={16} aria-hidden="true" /> Tentar com um baralho de cartões
              </PrimaryButton>
            </div>
          )}

          {modoCartao && (
            <div className="mt-4 space-y-3">
              <Feedback status="correct" title="O mesmo programa, agora em cartões">
                O cartão perfurado já existia desde o tear de Jacquard e já alimentava o ENIAC na entrada e na saída.
                Quando o programa passou a ser guardado como dado, trocar de tarefa deixou de significar refazer a
                fiação. Os tempos acima são uma comparação didática, não uma medida da máquina real: o que a história
                registra é a passagem de dias ou semanas para minutos.
              </Feedback>

              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                <p className="mb-2 text-sm font-extrabold text-slate-900">
                  O que tornou o cartão mais rápido que o cabo?
                </p>
                <div className="space-y-2">
                  {OPCOES.map((texto, indice) => (
                    <Opcao
                      key={indice}
                      onClick={() => {
                        setEscolha(indice)
                        if (indice !== CORRETA) setErrosEscolha((valor) => valor + 1)
                      }}
                      selecionada={escolha === indice}
                      estado={
                        escolha === indice ? (indice === CORRETA ? 'certo' : 'errado') : 'neutro'
                      }
                      disabled={respostaCerta}
                    >
                      {texto}
                    </Opcao>
                  ))}
                </div>
                {escolha !== null && !respostaCerta && (
                  <p className="mt-2 text-xs font-bold text-rose-700">
                    Não é isso. A máquina é a mesma; o que mudou foi onde o programa fica guardado.
                  </p>
                )}
                {!respostaCerta && dicas2 === 0 && (
                  <GhostButton onClick={() => setDicas2(1)} className="mt-2 !px-3 !py-1.5 !text-xs">
                    Pedir uma dica
                  </GhostButton>
                )}
                {dicas2 > 0 && !respostaCerta && (
                  <div className="mt-2">
                    <Hint>Pense no que o operador precisa fazer quando o programa muda de um cálculo para outro.</Hint>
                  </div>
                )}
              </div>

              {respostaCerta && (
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
            nome="As seis programadoras do ENIAC"
            epoca="Filadélfia · 1945"
            contribuicao="Kay McNulty, Jean Bartik, Betty Holberton, Marlyn Meltzer, Frances Spence e Ruth Lichterman estudaram as plantas elétricas da máquina para descobrir como ligar os cabos e posicionar os interruptores. Não existia linguagem de programação: elas deduziam o funcionamento a partir do esquema elétrico."
            curiosidade="Elas conseguiam estreitar um erro até uma válvula específica e apontá-la para o técnico trocar. Em 1989, o engenheiro Eckert lembrou que uma falha era localizada em cerca de quinze minutos."
          />
          <CadernoCard eraId={2} />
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
                salvarEra(2, {
                  compreensao: pontuacao.compreensao,
                  execucao: pontuacao.execucao,
                  eficiencia: pontuacao.eficiencia,
                  tentativas: errosValvula + errosEscolha,
                  dicas: dicas1 + dicas2,
                })
                onConcluir()
              }}
            >
              <Gauge size={16} aria-hidden="true" /> Voltar ao museu
            </PrimaryButton>
          </Card>
        </div>
      )}
    </EraShell>
  )
}

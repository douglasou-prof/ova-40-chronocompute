import { useMemo, useState } from 'react'
import { ArrowRight, Check, Globe2, RotateCcw, Send, Sparkles, Wifi } from 'lucide-react'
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

const CAMINHO = [
  { id: 'app', texto: 'O aplicativo no celular monta o pedido e envia pelo Wi-Fi.' },
  { id: 'roteador', texto: 'O roteador encaminha o pacote para a internet.' },
  { id: 'dns', texto: 'O DNS traduz o nome do serviço no endereço IP do servidor.' },
  { id: 'servidor', texto: 'O servidor na nuvem recebe o pedido e consulta o banco de dados.' },
  { id: 'resposta', texto: 'A resposta volta pelo mesmo caminho e aparece na tela.' },
]

const ORDEM_EMBARALHADA = ['servidor', 'app', 'resposta', 'dns', 'roteador']

const CRITERIOS = [
  { id: 'tabela', rotulo: 'diz o que o ENIAC calculava', teste: /tabela|tiro|balíst|artilharia/i },
  { id: 'valvulas', rotulo: 'informa o número de válvulas', teste: /17[.,]?468|18[.,]?000|18 mil/i },
  { id: 'falha', rotulo: 'explica por que a máquina falhava', teste: /queim|falh|calor|aquec/i },
]

const RESPOSTA_VAGA =
  'O ENIAC foi um dos primeiros computadores eletrônicos, desenvolvido nos anos 1940. Ele ocupava uma sala inteira e usava válvulas. Foi muito importante para a história da computação.'

const RESPOSTA_COMPLETA =
  'O ENIAC (Electronic Numerical Integrator and Computer) foi apresentado em 1946, na Universidade da Pensilvânia, e calculava tabelas de tiro para a artilharia do exército americano. Tinha 17.468 válvulas na entrega e pesava 27 toneladas. A fragilidade principal eram as válvulas: depois de ajustes dos engenheiros, falhava uma a cada dois dias, em média, quase sempre no aquecimento ou no desligamento.'

function respostaLocal(prompt: string): string {
  const detalhado =
    prompt.trim().length > 90 &&
    /válvula|valvula|falha|queim/i.test(prompt) &&
    /tabela|tiro|calcul|fazia/i.test(prompt)
  return detalhado ? RESPOSTA_COMPLETA : RESPOSTA_VAGA
}

export function Era6Atual({ onConcluir, onVoltar }: { onConcluir: () => void; onVoltar: () => void }) {
  const { salvarEra } = useProgresso()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)

  /* Etapa 1 — caminho do dado. */
  const [sequencia, setSequencia] = useState<string[]>([])
  const [errosCaminho, setErrosCaminho] = useState(0)
  const [dicas1, setDicas1] = useState(0)

  /* Etapa 2 — laboratório de enunciados. */
  const [prompt, setPrompt] = useState('')
  const [resposta, setResposta] = useState('')
  const [origem, setOrigem] = useState<'real' | 'local' | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [envios, setEnvios] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [errosDecisao, setErrosDecisao] = useState(0)
  const [dicas2, setDicas2] = useState(0)

  const atendidos = useMemo(
    () => CRITERIOS.filter((criterio) => criterio.teste.test(resposta)),
    [resposta],
  )
  const completo = atendidos.length === CRITERIOS.length
  const caminhoCompleto = sequencia.length === CAMINHO.length

  const pontuacao = useMemo(
    () => ({
      compreensao: pontosCompreensao(errosCaminho),
      execucao: pontosExecucao(dicas1 + dicas2, errosDecisao),
      eficiencia: pontosEficiencia(errosCaminho + errosDecisao),
    }),
    [errosCaminho, errosDecisao, dicas1, dicas2],
  )

  function escolherPasso(id: string) {
    const proximo = CAMINHO[sequencia.length]
    if (!proximo) return
    if (proximo.id !== id) {
      setErrosCaminho((valor) => valor + 1)
      return
    }
    setSequencia((atual) => [...atual, id])
  }

  async function enviar() {
    if (prompt.trim().length < 3 || carregando) return
    setCarregando(true)
    setEnvios((valor) => valor + 1)
    try {
      const respostaHttp = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      if (!respostaHttp.ok) throw new Error('sem serviço')
      const dados = (await respostaHttp.json()) as { resposta?: string }
      if (!dados.resposta) throw new Error('vazia')
      setResposta(dados.resposta)
      setOrigem('real')
    } catch {
      setResposta(respostaLocal(prompt))
      setOrigem('local')
    } finally {
      setCarregando(false)
    }
  }

  const decisaoCerta = escolha === 0

  return (
    <EraShell eraId={6} onVoltar={onVoltar}>
      {etapa === 1 && (
        <Card>
          <Etapa numero={1} total={2} titulo="Ordene o caminho de um pedido pela rede" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            O computador saiu da mesa. Quando você abre um app no celular, o pedido sai do aparelho, atravessa a rede e
            só termina em um servidor que talvez esteja em outro país. Coloque as cinco etapas na ordem em que elas
            acontecem.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Etapas fora de ordem</p>
              <div className="space-y-1.5">
                {ORDEM_EMBARALHADA.filter((id) => !sequencia.includes(id)).map((id) => {
                  const passo = CAMINHO.find((item) => item.id === id)
                  if (!passo) return null
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => escolherPasso(id)}
                      disabled={caminhoCompleto}
                      className="w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-left text-xs font-bold text-slate-700 transition hover:border-brand-400 hover:bg-brand-50"
                    >
                      {passo.texto}
                    </button>
                  )
                })}
              </div>
              {errosCaminho > 0 && !caminhoCompleto && (
                <p className="mt-2 text-xs font-bold text-rose-700">
                  Essa não é a próxima etapa. O pedido precisa sair do aparelho antes de atravessar a rede.
                </p>
              )}
              {!caminhoCompleto && dicas1 === 0 && errosCaminho > 0 && (
                <GhostButton onClick={() => setDicas1(1)} className="mt-2 !px-3 !py-1.5 !text-xs">
                  Pedir uma dica
                </GhostButton>
              )}
              {dicas1 > 0 && !caminhoCompleto && (
                <div className="mt-2">
                  <Hint>
                    Comece pelo aparelho na sua mão e termine na tela. O DNS só entra quando é preciso descobrir o
                    endereço de um serviço pelo nome.
                  </Hint>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 p-3">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Seu caminho</p>
              <ol className="space-y-1.5">
                {Array.from({ length: CAMINHO.length }, (_, indice) => {
                  const id = sequencia[indice]
                  const passo = id ? CAMINHO.find((item) => item.id === id) : null
                  return (
                    <li
                      key={indice}
                      className={`flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs ${
                        passo ? 'bg-white font-bold text-slate-800 shadow-sm' : 'border-2 border-dashed border-slate-300 text-slate-400'
                      }`}
                    >
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-[10px] font-black text-brand-700">
                        {indice + 1}
                      </span>
                      {passo ? passo.texto : 'aguardando'}
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>

          {caminhoCompleto && (
            <div className="mt-4 space-y-3">
              <Feedback status="correct" title="Caminho completo">
                Nenhuma dessas etapas acontece na sua mesa. O celular é só a ponta: o trabalho pesado fica em máquinas
                que você nunca vê, e cada etapa pode falhar de um jeito diferente.
              </Feedback>
              <PrimaryButton onClick={() => setEtapa(2)}>
                Testar um modelo de linguagem <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </Card>
      )}

      {etapa === 2 && (
        <Card>
          <Etapa numero={2} total={2} titulo="O mesmo modelo, dois enunciados" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            Na era atual, parte da decisão foi delegada a modelos de linguagem. A resposta depende do pedido. Seu
            desafio: obter do assistente uma resposta que traga <strong>três informações sobre o ENIAC</strong>.
          </p>

          <div className="mb-3 grid gap-2 sm:grid-cols-3">
            {CRITERIOS.map((criterio) => {
              const ok = atendidos.some((item) => item.id === criterio.id)
              return (
                <div
                  key={criterio.id}
                  className={`flex items-start gap-2 rounded-xl border-2 p-2 text-xs font-bold ${
                    ok ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                      ok ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'
                    }`}
                    aria-hidden="true"
                  >
                    <Check size={12} />
                  </span>
                  {criterio.rotulo}
                </div>
              )
            })}
          </div>

          <label htmlFor="prompt" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
            Seu pedido ao assistente
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            rows={3}
            maxLength={600}
            placeholder="Escreva o pedido. Comece com algo curto e depois melhore."
            className="mt-1 w-full resize-y rounded-xl border border-slate-300 bg-white p-3 font-mono text-sm text-slate-800 shadow-sm outline-none transition focus:border-brand-500"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <PrimaryButton onClick={enviar} disabled={carregando || prompt.trim().length < 3}>
              <Send size={16} aria-hidden="true" /> {carregando ? 'Enviando…' : 'Enviar'}
            </PrimaryButton>
            <GhostButton onClick={() => setPrompt('')} className="!px-3 !py-1.5 !text-xs">
              <RotateCcw size={14} aria-hidden="true" /> Limpar
            </GhostButton>
            <StatBox label="Envios" value={envios} />
            <StatBox label="Critérios" value={`${atendidos.length} / 3`} tone={completo ? 'good' : 'default'} />
          </div>

          {resposta && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <Sparkles size={12} aria-hidden="true" /> Resposta do assistente
                {origem === 'local' && <span className="text-amber-700">· modo demonstração</span>}
              </p>
              <p className="text-sm leading-relaxed text-slate-800" aria-live="polite">
                {resposta}
              </p>
              {origem === 'local' && (
                <p className="mt-2 text-[11px] text-amber-800">
                  O modelo não está conectado neste ambiente. A resposta vem de um banco local para a aula funcionar sem
                  internet. Quando a chave da API estiver configurada no servidor, o assistente responde de verdade.
                </p>
              )}
            </div>
          )}

          {resposta && !completo && envios > 0 && (
            <div className="mt-3">
              <Feedback status="wrong" title="Faltam informações">
                O modelo respondeu o que foi perguntado — e só isso. Reveja o enunciado: ele pede o quê, exatamente? Um
                pedido vago recebe uma resposta vaga.
              </Feedback>
            </div>
          )}

          {!completo && envios > 0 && dicas2 === 0 && (
            <div className="mt-2">
              <GhostButton onClick={() => setDicas2(1)} className="!px-3 !py-1.5 !text-xs">
                Pedir uma dica
              </GhostButton>
            </div>
          )}
          {dicas2 > 0 && !completo && (
            <div className="mt-2">
              <Hint>
                Diga o assunto, quantas frases quer e liste as três informações que precisam aparecer: o que a máquina
                calculava, quantas válvulas tinha e por que falhava.
              </Hint>
            </div>
          )}

          {completo && (
            <div className="mt-4 space-y-3">
              <Feedback status="correct" title="Resposta completa">
                O modelo não mudou entre um envio e outro. O que mudou foi o enunciado. Escrever um bom pedido é parte
                do trabalho — e conferir a resposta continua sendo sua tarefa.
              </Feedback>

              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                <p className="mb-2 text-sm font-extrabold text-slate-900">
                  De onde veio a diferença entre a primeira e a última resposta?
                </p>
                <div className="space-y-2">
                  {[
                    'Do enunciado que eu escrevi: o modelo é o mesmo, o pedido mudou.',
                    'Do modelo, que ficou mais inteligente durante a atividade.',
                    'Da rede, que estava mais rápida no último envio.',
                  ].map((texto, indice) => (
                    <Opcao
                      key={indice}
                      onClick={() => {
                        setEscolha(indice)
                        if (indice !== 0) setErrosDecisao((valor) => valor + 1)
                      }}
                      selecionada={escolha === indice}
                      estado={escolha === indice ? (indice === 0 ? 'certo' : 'errado') : 'neutro'}
                      disabled={decisaoCerta}
                    >
                      {texto}
                    </Opcao>
                  ))}
                </div>
                {escolha !== null && !decisaoCerta && (
                  <p className="mt-2 text-xs font-bold text-rose-700">
                    O modelo é o mesmo nas duas respostas. Repare no que mudou no texto que você enviou.
                  </p>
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
            nome="Radia Perlman (1951–)"
            epoca="DEC · Redes"
            contribuicao="Criou o protocolo Spanning Tree, que permite que switches em rede escolham caminhos sem criar laços infinitos. Escreveu também o algoritmo de roteamento TRILL. Boa parte da internet que funciona sem travar depende desse trabalho."
            curiosidade="Perlman é conhecida como “a mãe da internet” por colegas de área. Ela também trabalhou em educação infantil e criou uma linguagem de programação pensada para crianças pequenas."
          />
          <CadernoCard eraId={6} />
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-slate-900">Linha do tempo restaurada</p>
              <p className="text-xs text-slate-500">
                Compreensão {pontuacao.compreensao} · Execução {pontuacao.execucao} · Eficiência{' '}
                {pontuacao.eficiencia} · Registro até 20
              </p>
            </div>
            <PrimaryButton
              onClick={() => {
                salvarEra(6, {
                  compreensao: pontuacao.compreensao,
                  execucao: pontuacao.execucao,
                  eficiencia: pontuacao.eficiencia,
                  tentativas: errosCaminho + errosDecisao,
                  dicas: dicas1 + dicas2,
                })
                onConcluir()
              }}
            >
              <Globe2 size={16} aria-hidden="true" /> Ver o relatório
            </PrimaryButton>
          </Card>
        </div>
      )}
    </EraShell>
  )
}

import { useMemo, useState } from 'react'
import { ArrowRight, Boxes, CheckCircle2, Cpu, Layers, XCircle } from 'lucide-react'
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

type Porta = 'AND' | 'OR' | 'XOR' | 'NAO'

const PORTAS: Porta[] = ['AND', 'OR', 'XOR', 'NAO']

const FUNCOES: Record<Porta, (a: number, b: number) => number> = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAO: (a) => (a ? 0 : 1),
}

const COMBINACOES = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
]

const ESPERADO_S = [0, 1, 1, 0]
const ESPERADO_COUT = [0, 0, 0, 1]

const OPCOES_INTEGRACAO = [
  'Ganha-se confiabilidade e velocidade, e perde-se a facilidade de trocar uma peça isolada.',
  'Ganha-se apenas velocidade; o resto continua igual.',
  'Ganha-se confiabilidade e também fica mais fácil consertar o computador peça por peça.',
]

export function Era4CI({ onConcluir, onVoltar }: { onConcluir: () => void; onVoltar: () => void }) {
  const { salvarEra } = useProgresso()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)

  /* Etapa 1 — meio-somador. */
  const [portaS, setPortaS] = useState<Porta>('AND')
  const [portaCout, setPortaCout] = useState<Porta>('AND')
  const [testes, setTestes] = useState(0)
  const [dicas1, setDicas1] = useState(0)
  const [confirmado, setConfirmado] = useState(false)

  /* Etapa 2 — integração. */
  const [nivel, setNivel] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [errosDecisao, setErrosDecisao] = useState(0)
  const [dicas2, setDicas2] = useState(0)

  const linhas = useMemo(
    () =>
      COMBINACOES.map(([a, b], indice) => ({
        a,
        b,
        s: FUNCOES[portaS](a, b),
        cout: FUNCOES[portaCout](a, b),
        esperadoS: ESPERADO_S[indice],
        esperadoCout: ESPERADO_COUT[indice],
      })),
    [portaS, portaCout],
  )

  const somadorOk = linhas.every((linha) => linha.s === linha.esperadoS && linha.cout === linha.esperadoCout)

  const soldas = 15 - 3 * nivel
  const confiabilidade = 40 + 14 * nivel
  const conserto = 100 - 21 * nivel
  const decisaoCerta = escolha === 0

  const pontuacao = useMemo(
    () => ({
      compreensao: pontosCompreensao(testes),
      execucao: pontosExecucao(dicas1 + dicas2, errosDecisao),
      eficiencia: pontosEficiencia(testes + errosDecisao),
    }),
    [testes, errosDecisao, dicas1, dicas2],
  )

  return (
    <EraShell eraId={4} onVoltar={onVoltar}>
      {etapa === 1 && (
        <Card>
          <Etapa numero={1} total={2} titulo="Monte um meio-somador com portas lógicas" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            Um circuito integrado reúne portas lógicas em uma pastilha. Antes de integrar, é preciso saber o que
            integrar. Monte um <strong>meio-somador</strong>: ele soma dois bits e devolve a soma <strong>S</strong> e o
            transporte <strong>Cout</strong>. Escolha a porta de cada saída e confira a tabela verdade.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="rounded-xl border-2 border-brand-200 bg-brand-50/50 p-3">
              <span className="text-xs font-extrabold uppercase tracking-wide text-brand-700">
                S = soma (A, B) com a porta
              </span>
              <select
                value={portaS}
                onChange={(event) => {
                  setPortaS(event.target.value as Porta)
                  setConfirmado(false)
                }}
                className="mt-2 w-full rounded-lg border border-brand-300 bg-white px-3 py-2 font-mono text-sm font-bold text-slate-800"
              >
                {PORTAS.map((porta) => (
                  <option key={porta} value={porta}>
                    {porta}
                  </option>
                ))}
              </select>
            </label>
            <label className="rounded-xl border-2 border-brand-200 bg-brand-50/50 p-3">
              <span className="text-xs font-extrabold uppercase tracking-wide text-brand-700">
                Cout = transporte (A, B) com a porta
              </span>
              <select
                value={portaCout}
                onChange={(event) => {
                  setPortaCout(event.target.value as Porta)
                  setConfirmado(false)
                }}
                className="mt-2 w-full rounded-lg border border-brand-300 bg-white px-3 py-2 font-mono text-sm font-bold text-slate-800"
              >
                {PORTAS.map((porta) => (
                  <option key={porta} value={porta}>
                    {porta}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <caption className="mb-2 text-left text-xs font-bold text-slate-500">
                Tabela verdade do seu circuito, atualizada a cada troca de porta
              </caption>
              <thead>
                <tr className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                  <th className="border border-slate-200 px-2 py-1.5">A</th>
                  <th className="border border-slate-200 px-2 py-1.5">B</th>
                  <th className="border border-slate-200 px-2 py-1.5">S esperado</th>
                  <th className="border border-slate-200 px-2 py-1.5">S do circuito</th>
                  <th className="border border-slate-200 px-2 py-1.5">Cout esperado</th>
                  <th className="border border-slate-200 px-2 py-1.5">Cout do circuito</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((linha, indice) => {
                  const okS = linha.s === linha.esperadoS
                  const okC = linha.cout === linha.esperadoCout
                  return (
                    <tr key={indice} className="text-center font-mono">
                      <td className="border border-slate-200 px-2 py-1.5">{linha.a}</td>
                      <td className="border border-slate-200 px-2 py-1.5">{linha.b}</td>
                      <td className="border border-slate-200 px-2 py-1.5 text-slate-500">{linha.esperadoS}</td>
                      <td className={`border border-slate-200 px-2 py-1.5 font-bold ${okS ? 'text-emerald-700' : 'text-rose-700'}`}>
                        <span className="inline-flex items-center gap-1">
                          {okS ? <CheckCircle2 size={14} aria-hidden="true" /> : <XCircle size={14} aria-hidden="true" />}
                          {linha.s}
                        </span>
                      </td>
                      <td className="border border-slate-200 px-2 py-1.5 text-slate-500">{linha.esperadoCout}</td>
                      <td className={`border border-slate-200 px-2 py-1.5 font-bold ${okC ? 'text-emerald-700' : 'text-rose-700'}`}>
                        <span className="inline-flex items-center gap-1">
                          {okC ? <CheckCircle2 size={14} aria-hidden="true" /> : <XCircle size={14} aria-hidden="true" />}
                          {linha.cout}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <PrimaryButton
              onClick={() => {
                if (somadorOk) {
                  setConfirmado(true)
                  return
                }
                setTestes((valor) => valor + 1)
              }}
              disabled={somadorOk && confirmado}
            >
              Testar o circuito
            </PrimaryButton>
            <StatBox label="Testes errados" value={testes} tone={testes > 0 ? 'warn' : 'default'} />
          </div>

          {!somadorOk && testes > 0 && (
            <div className="mt-3">
              <Feedback status="wrong" title="A tabela ainda não fecha">
                A soma precisa ser 1 quando as entradas são diferentes. O transporte só acontece quando as duas
                entradas valem 1.
              </Feedback>
            </div>
          )}

          {!somadorOk && dicas1 === 0 && (
            <div className="mt-3">
              <GhostButton onClick={() => setDicas1(1)} className="!px-3 !py-1.5 !text-xs">
                Pedir uma dica
              </GhostButton>
            </div>
          )}
          {!somadorOk && dicas1 > 0 && (
            <div className="mt-3">
              <Hint>
                A porta que dá 1 só quando as entradas são diferentes se chama XOR. A que dá 1 só quando as duas valem
                1 se chama AND.
              </Hint>
            </div>
          )}

          {somadorOk && confirmado && (
            <div className="mt-3 space-y-3">
              <Feedback status="correct" title="Meio-somador funcionando">
                S = A XOR B e Cout = A AND B. Com dois desses encadeados você soma números de vários bits — é assim que
                se constrói uma unidade de soma.
              </Feedback>
              <PrimaryButton onClick={() => setEtapa(2)}>
                Integrar em um chip <ArrowRight size={16} aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </Card>
      )}

      {etapa === 2 && (
        <Card>
          <Etapa numero={2} total={2} titulo="Veja o que a integração resolve e o que ela cobra" />
          <p className="mb-4 text-sm leading-relaxed text-slate-700">
            Montar o circuito com portas separadas significa muita solda. O ENIAC tinha cerca de{' '}
            <strong>5 milhões de soldas feitas à mão</strong>, e cada uma podia falhar. Arraste o controle de integração
            e observe as três barras.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label htmlFor="integracao" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Grau de integração: {nivel === 0 ? 'componentes separados' : nivel === 4 ? 'tudo em uma pastilha' : `${5 - nivel} chips`}
              </label>
              <input
                id="integracao"
                type="range"
                min={0}
                max={4}
                step={1}
                value={nivel}
                onChange={(event) => setNivel(Number(event.target.value))}
                className="mt-2 w-full accent-brand-600"
                aria-valuetext={`Nível ${nivel} de 4`}
              />
              <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                {Array.from({ length: 5 - nivel }, (_, indice) => (
                  <span
                    key={indice}
                    className="grid h-12 w-12 place-items-center rounded-lg border-2 border-slate-400 bg-slate-200 text-slate-600"
                  >
                    <Boxes size={18} />
                  </span>
                ))}
                {nivel > 0 && (
                  <span className="grid h-12 flex-1 place-items-center rounded-lg border-2 border-brand-500 bg-brand-100 text-brand-700">
                    <Cpu size={20} />
                  </span>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <StatBox label="Soldas" value={soldas} />
                <StatBox label="Pontos de falha" value={soldas} tone={soldas > 8 ? 'warn' : 'good'} />
              </div>
            </div>

            <div className="space-y-3 rounded-xl bg-slate-50 p-3">
              <Barra label="Confiabilidade" valor={confiabilidade} tom="emerald" />
              <Barra label="Facilidade de trocar uma peça" valor={conserto} tom="brand" />
              <p className="text-[11px] leading-snug text-slate-500">
                Menos soldas, menos pontos para falhar. Em troca, um chip soldado não se abre para trocar uma porta
                defeituosa.
              </p>
            </div>
          </div>

          {nivel === 4 && (
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                <p className="mb-2 text-sm font-extrabold text-slate-900">O que se ganha e o que se perde ao integrar?</p>
                <div className="space-y-2">
                  {OPCOES_INTEGRACAO.map((texto, indice) => (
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
                    Repare na barra da direita: quanto mais integrado, mais difícil ficou trocar uma peça isolada.
                  </p>
                )}
                {!decisaoCerta && dicas2 === 0 && (
                  <GhostButton onClick={() => setDicas2(1)} className="mt-2 !px-3 !py-1.5 !text-xs">
                    Pedir uma dica
                  </GhostButton>
                )}
                {dicas2 > 0 && !decisaoCerta && (
                  <div className="mt-2">
                    <Hint>Olhe as duas barras ao mesmo tempo: uma sobe, a outra desce.</Hint>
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
            nome="Jack Kilby e Robert Noyce"
            epoca="Texas Instruments e Fairchild · 1958 e 1959"
            contribuicao="Kilby montou em 1958, em germânio, o primeiro circuito integrado: transistores e componentes no mesmo pedaço de material. Em 1959, Noyce chegou à versão em silício com contatos de alumínio, que se tornou a base da produção em escala."
            curiosidade="O IBM System/360, de 1964, foi a primeira família de computadores a usar circuitos integrados de forma ampla — e a mesma arquitetura ia do modelo pequeno ao grande."
          />
          <CadernoCard eraId={4} />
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
                salvarEra(4, {
                  compreensao: pontuacao.compreensao,
                  execucao: pontuacao.execucao,
                  eficiencia: pontuacao.eficiencia,
                  tentativas: testes + errosDecisao,
                  dicas: dicas1 + dicas2,
                })
                onConcluir()
              }}
            >
              <Layers size={16} aria-hidden="true" /> Voltar ao museu
            </PrimaryButton>
          </Card>
        </div>
      )}
    </EraShell>
  )
}

import { useEffect, useRef } from 'react'
import { CalendarDays, ExternalLink, ShieldCheck, Target, X } from 'lucide-react'
import { ovaConfig } from '../ova.config'
import { GitHubIcon } from './ui'

type Props = { open: boolean; onClose: () => void }

const BNCC = [
  {
    eixo: 'Pensamento Computacional',
    onde: 'Perfurar o cartão é escrever um programa; diagnosticar o painel do ENIAC é depuração por decomposição; montar o meio-somador é abstração.',
  },
  {
    eixo: 'Mundo Digital',
    onde: 'A progressão inteira: válvula, transistor, circuito integrado, microprocessador, rede.',
  },
  {
    eixo: 'Cultura Digital',
    onde: 'As seis programadoras do ENIAC, as fichas de pioneiros, o impacto social da automação e o uso crítico de um modelo de linguagem.',
  },
]

export function AboutModal({ open, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-brand-50 to-fuchsia-50 px-5 py-4 sm:px-7">
          <div>
            <span className="chip bg-brand-600 text-white">{ovaConfig.categoria}</span>
            <h2 id="about-title" className="mt-2 text-xl font-black leading-tight text-slate-900 sm:text-2xl">
              {ovaConfig.titulo}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{ovaConfig.subtitulo}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 text-sm sm:px-7">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Disciplina(s) vinculada(s)</dt>
              <dd className="mt-1 font-semibold text-slate-800">{ovaConfig.disciplinasVinculadas.join(' · ')}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Público-alvo</dt>
              <dd className="mt-1 font-semibold text-slate-800">{ovaConfig.publico}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Autor</dt>
              <dd className="mt-1 font-semibold text-slate-800">
                {ovaConfig.autor.nome} — {ovaConfig.autor.cargo}
                <br />
                {ovaConfig.autor.instituicao} — {ovaConfig.autor.campus}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Ano de publicação</dt>
              <dd className="mt-1 font-semibold text-slate-800">{ovaConfig.ano}</dd>
            </div>
          </dl>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Target size={16} className="text-brand-600" aria-hidden="true" /> Objetivos de aprendizagem
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
              {ovaConfig.objetivos.map((objetivo) => (
                <li key={objetivo}>{objetivo}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Descrição</h3>
            <p className="mt-1 leading-relaxed text-slate-700">{ovaConfig.descricao}</p>
          </div>

          <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-900">
              <CalendarDays size={16} aria-hidden="true" /> Como usar em duas aulas de 50 minutos
            </h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-brand-900/90">
              <li>
                <strong>Aula 1 (eras 1 a 3):</strong> cartões perfurados, válvulas e transistores. Ao fim da terceira era o
                app mostra um código de restauração — peça que os estudantes copiem para retomar na aula seguinte.
              </li>
              <li>
                <strong>Aula 2 (eras 4 a 6):</strong> circuitos integrados, microprocessador e era atual. O código devolve
                a pontuação da aula anterior no mesmo aparelho ou em outro.
              </li>
              <li>
                <strong>Fechamento:</strong> o Painel da Turma, no fim do relatório, recebe os códigos colados e mostra o
                acerto por era e o erro mais comum. Nada é enviado para servidor.
              </li>
            </ol>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Relação com a BNCC Computação</h3>
            <p className="mt-1 text-xs text-slate-600">
              Eixos da Resolução CNE/CEB nº 1, de 4 de outubro de 2022.
            </p>
            <ul className="mt-2 space-y-2">
              {BNCC.map((item) => (
                <li key={item.eixo} className="rounded-xl bg-slate-50 p-3">
                  <p className="font-extrabold text-slate-900">{item.eixo}</p>
                  <p className="text-slate-700">{item.onde}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="flex items-center gap-2 font-bold text-emerald-800">
              <ShieldCheck size={16} aria-hidden="true" /> Licenciamento e privacidade
            </p>
            <p className="mt-1 text-emerald-900/90">
              Conteúdo sob {ovaConfig.licencaConteudo}; código-fonte sob licença {ovaConfig.licencaCodigo}. A aplicação
              funciona no navegador e guarda o progresso apenas no aparelho do estudante. Não há cadastro, banco de dados
              nem envio de dados pessoais.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={ovaConfig.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <GitHubIcon size={16} /> Repositório no GitHub
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Produção didático-tecnológica individual desenvolvida para uso nos cursos de informática do IFPR. Fatos
            históricos conferidos nas fontes citadas ao fim de cada era.
          </p>
        </div>
      </div>
    </div>
  )
}

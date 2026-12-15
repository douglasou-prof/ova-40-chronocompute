import { useEffect, useState } from 'react'
import { ClipboardList } from 'lucide-react'
import { Layout } from './components/Layout'
import { GhostButton } from './components/ui'
import { Era1Cartoes } from './eras/Era1Cartoes'
import { Era2Eniac } from './eras/Era2Eniac'
import { Era3Transistor } from './eras/Era3Transistor'
import { Era4CI } from './eras/Era4CI'
import { Era5Micro } from './eras/Era5Micro'
import { Era6Atual } from './eras/Era6Atual'
import type { EraId } from './data/eras'
import { erasConcluidas, ProgressoProvider, useProgresso } from './lib/progress'
import { Museu } from './screens/Museu'
import { Relatorio } from './screens/Relatorio'
import { PainelProfessor } from './screens/PainelProfessor'

type Vista = 'museu' | 'relatorio' | 'painel' | EraId

function Conteudo() {
  const [vista, setVista] = useState<Vista>('museu')
  const { progress } = useProgresso()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [vista])

  const voltar = () => setVista('museu')
  const temProgresso = erasConcluidas(progress) > 0

  const acao =
    vista === 'museu' && temProgresso ? (
      <GhostButton onClick={() => setVista('relatorio')} className="!px-3 !py-2 !text-xs">
        <ClipboardList size={15} aria-hidden="true" />
        <span className="hidden sm:inline">Relatório</span>
      </GhostButton>
    ) : undefined

  let tela
  if (vista === 'museu') {
    tela = <Museu onAbrirEra={(id) => setVista(id)} onRelatorio={() => setVista('relatorio')} />
  } else if (vista === 'relatorio') {
    tela = <Relatorio onVoltar={voltar} onPainel={() => setVista('painel')} />
  } else if (vista === 'painel') {
    tela = <PainelProfessor onVoltar={() => setVista('relatorio')} />
  } else if (vista === 1) {
    tela = <Era1Cartoes onConcluir={voltar} onVoltar={voltar} />
  } else if (vista === 2) {
    tela = <Era2Eniac onConcluir={voltar} onVoltar={voltar} />
  } else if (vista === 3) {
    tela = <Era3Transistor onConcluir={voltar} onVoltar={voltar} />
  } else if (vista === 4) {
    tela = <Era4CI onConcluir={voltar} onVoltar={voltar} />
  } else if (vista === 5) {
    tela = <Era5Micro onConcluir={voltar} onVoltar={voltar} />
  } else {
    tela = <Era6Atual onConcluir={() => setVista('relatorio')} onVoltar={voltar} />
  }

  return <Layout acao={acao}>{tela}</Layout>
}

export default function App() {
  return (
    <ProgressoProvider>
      <Conteudo />
    </ProgressoProvider>
  )
}

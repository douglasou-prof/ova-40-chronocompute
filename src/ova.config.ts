export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 40,
  slug: 'ova-40-chronocompute',
  titulo: 'ChronoCompute — Museu Interativo das Gerações',
  tituloCurto: 'ChronoCompute',
  subtitulo:
    'Restaure a linha do tempo da computação operando e consertando máquinas históricas, do tear de Jacquard ao microprocessador.',
  disciplina: 'Manutenção e Arquitetura de Computadores',
  disciplinasVinculadas: [
    'Arquitetura e Organização de Computadores',
    'Manutenção e Configuração de Computadores',
    'Introdução à Computação',
  ],
  descricao:
    'Museu virtual organizado em seis eras. Em cada uma o estudante executa uma tarefa sobre a máquina da época: perfurar cartões para o tear de Jacquard, escrever um programa de quatro cartões na máquina analítica, diagnosticar um painel com válvula queimada no ENIAC, montar um flip-flop de dois transistores, projetar um meio-somador e integrá-lo em um chip, entrar no microcomputador pelo painel de chaves e executar um programa, e por fim rastrear o caminho de um dado pela rede e avaliar o efeito do enunciado na resposta de um modelo de linguagem. Cada era exige um registro escrito no Caderno do Curador e libera uma ficha de pioneiro.',
  objetivos: [
    'Explicar por que a programação deixou de ser recabeamento e passou a ser dado armazenado.',
    'Relacionar a troca de componente (válvula, transistor, circuito integrado, microprocessador) a mudanças de calor, tamanho, consumo e velocidade.',
    'Aplicar a decomposição de problemas para localizar a origem de uma falha em uma máquina complexa.',
    'Montar um meio-somador a partir de portas lógicas e reconhecer as camadas de abstração de um circuito integrado.',
    'Distinguir memória, processador e interface em um microcomputador, acompanhando o contador de programa.',
    'Identificar o caminho percorrido por um dado em uma rede e avaliar criticamente a resposta de um modelo de linguagem.',
  ],
  publico: 'Estudantes do 1º ano do Curso Técnico em Informática Integrado ao Ensino Médio',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: 'Douglas Barbosa Sousa',
    cargo: 'Docente EBTT',
    instituicao: 'Instituto Federal do Paraná (IFPR)',
    campus: 'Campus Assis Chateaubriand',
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: 'https://github.com/douglasou-prof/ova-40-chronocompute',
}

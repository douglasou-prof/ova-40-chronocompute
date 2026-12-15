import { CircuitBoard, Globe2, Layers, MonitorCog, Scissors, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type EraId = 1 | 2 | 3 | 4 | 5 | 6

export type Era = {
  id: EraId
  numero: string
  titulo: string
  periodo: string
  maquinas: string
  /** O conceito que o estudante deve levar embora. */
  conceito: string
  /** Pergunta que orienta o registro no Caderno do Curador. */
  pergunta: string
  /** Fato histórico conferido, exibido como curiosidade ao concluir. */
  fato: string
  fonte: string
  icone: LucideIcon
  gradiente: string
  anel: string
  aula: 1 | 2
}

export const ERAS: Era[] = [
  {
    id: 1,
    numero: '01',
    titulo: 'Antes da eletricidade',
    periodo: '1804 a 1843',
    maquinas: 'Tear de Jacquard · Pascalina · Máquina Analítica',
    conceito: 'O cartão é o programa: a máquina não sabe o que vai fazer até receber as instruções.',
    pergunta:
      'No tear você controlou o desenho pelo cartão, e na máquina analítica controlou o cálculo pela sequência de cartões. Explique, com suas palavras, por que dizemos que o cartão é o programa.',
    fato:
      'A Máquina Analítica nunca foi construída: Babbage morreu sem terminá-la. Ada Lovelace publicou em 1843 a Nota G, com o primeiro algoritmo publicado para uma máquina, capaz de calcular números de Bernoulli.',
    fonte: 'https://en.wikipedia.org/wiki/Note_G',
    icone: Scissors,
    gradiente: 'from-amber-500 to-orange-500',
    anel: 'ring-amber-200',
    aula: 1,
  },
  {
    id: 2,
    numero: '02',
    titulo: 'Válvulas',
    periodo: '1945',
    maquinas: 'ENIAC',
    conceito: 'A válvula tornou o cálculo eletrônico e rápido, mas programar ainda era ligar cabos.',
    pergunta:
      'Você levou horas de trabalho simulado para recabeamentar o ENIAC e minutos para ler um baralho de cartões. O que mudou no jeito de programar quando o programa deixou de ser fio e passou a ser dado?',
    fato:
      'As seis programadoras do ENIAC — Kay McNulty, Jean Bartik, Betty Holberton, Marlyn Meltzer, Frances Spence e Ruth Lichterman — estudavam as plantas elétricas da máquina para descobrir como ligar os cabos. Elas costumavam rastrear um erro até a válvula queimada e apontá-la para o técnico trocar.',
    fonte: 'https://en.wikipedia.org/wiki/ENIAC',
    icone: Zap,
    gradiente: 'from-rose-500 to-red-500',
    anel: 'ring-rose-200',
    aula: 1,
  },
  {
    id: 3,
    numero: '03',
    titulo: 'Transistores',
    periodo: '1947 a 1959',
    maquinas: 'IBM 1401',
    conceito: 'Trocar o componente muda a escala da máquina: menos calor, menos volume, menos consumo.',
    pergunta:
      'Compare a máquina a válvulas com a máquina a transistores que você montou. Por que os computadores puderam sair da sala climatizada e chegar mais perto das pessoas?',
    fato:
      'O transistor foi inventado em 1947 nos Bell Labs por John Bardeen, Walter Brattain e William Shockley. Os computadores a transistor, como o IBM 1401 de 1959, foram projetos novos, não reformas de máquinas a válvula.',
    fonte: 'https://en.wikipedia.org/wiki/IBM_1401',
    icone: CircuitBoard,
    gradiente: 'from-sky-500 to-blue-600',
    anel: 'ring-sky-200',
    aula: 1,
  },
  {
    id: 4,
    numero: '04',
    titulo: 'Circuitos integrados',
    periodo: '1958 a 1964',
    maquinas: 'IBM System/360',
    conceito: 'Integrar é reduzir componentes, soldas e distâncias — e ganhar confiabilidade.',
    pergunta:
      'Você montou o mesmo circuito com portas separadas e depois em uma única pastilha. O que se ganha ao integrar, e o que se perde em capacidade de conserto?',
    fato:
      'O circuito integrado foi criado por Jack Kilby em 1958, na Texas Instruments, e por Robert Noyce em 1959, na Fairchild. O ENIAC tinha cerca de 5 milhões de soldas feitas à mão; cada solda era um ponto a mais para falhar.',
    fonte: 'https://en.wikipedia.org/wiki/Integrated_circuit',
    icone: Layers,
    gradiente: 'from-violet-500 to-purple-600',
    anel: 'ring-violet-200',
    aula: 2,
  },
  {
    id: 5,
    numero: '05',
    titulo: 'Microprocessador e PC',
    periodo: '1971 a 1981',
    maquinas: 'Intel 4004 · Altair 8800 · Apple II · IBM PC',
    conceito: 'O processador executa um programa guardado na memória, instrução por instrução.',
    pergunta:
      'No painel de chaves do Altair você entrou com o programa à mão. Depois, no interpretador, bastou digitar linhas. O que o contador de programa fazia enquanto a máquina executava?',
    fato:
      'O Intel 4004 foi lançado em 15 de novembro de 1971, com cerca de 2.300 transistores e clock de 740 kHz. O Altair 8800 chegou em 1975 como kit; o IBM PC, em 1981, tornou o microcomputador um padrão de mercado.',
    fonte: 'https://en.wikipedia.org/wiki/Intel_4004',
    icone: MonitorCog,
    gradiente: 'from-emerald-500 to-teal-600',
    anel: 'ring-emerald-200',
    aula: 2,
  },
  {
    id: 6,
    numero: '06',
    titulo: 'Era atual',
    periodo: '2000 até hoje',
    maquinas: 'Celular · Nuvem · Modelos de linguagem',
    conceito: 'O computador saiu da mesa: o dado atravessa a rede e a decisão passou a ser delegada a modelos.',
    pergunta:
      'Você escreveu dois pedidos para o mesmo modelo e recebeu respostas diferentes. O que no enunciado mudou a resposta, e o que isso ensina sobre confiar (ou não) em um resultado de IA?',
    fato:
      'O rótulo "5ª geração" tem dois sentidos na literatura. O projeto japonês de 5ª geração (1982 a 1992) apostou em programação lógica e máquinas paralelas e não entregou o que prometeu. A onda atual de IA é estatística e neural, uma abordagem diferente.',
    fonte: 'https://en.wikipedia.org/wiki/Fifth_Generation_Computer_Systems',
    icone: Globe2,
    gradiente: 'from-fuchsia-500 to-pink-600',
    anel: 'ring-fuchsia-200',
    aula: 2,
  },
]

export function eraPorId(id: EraId): Era {
  const era = ERAS.find((item) => item.id === id)
  if (!era) throw new Error(`Era ${id} não encontrada`)
  return era
}

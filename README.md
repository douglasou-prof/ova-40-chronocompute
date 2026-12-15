# ChronoCompute — Museu Interativo das Gerações

**OVA 40 — Manutenção e Arquitetura de Computadores**  
Cursos de Informática — Instituto Federal do Paraná (IFPR)

[![Publicado na Vercel](https://img.shields.io/badge/Vercel-vers%C3%A3o%20publicada-000000?logo=vercel)](https://ova-40-chronocompute.vercel.app)
[![Licença MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE)
[![Conteúdo CC BY-NC-SA 4.0](https://img.shields.io/badge/conte%C3%BAdo-CC%20BY--NC--SA%204.0-green)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

## Resumo

Museu virtual organizado em seis eras da história da computação. Em cada era o estudante
opera ou conserta a máquina da época, escreve um registro no Caderno do Curador e libera
a ficha de um pioneiro. A linha do tempo só é restaurada quando as seis eras são concluídas.

| Era | Período | O que o estudante faz |
| --- | --- | --- |
| 01 · Antes da eletricidade | 1804–1843 | Perfura o cartão do tear de Jacquard para produzir um motivo e monta um programa de quatro cartões que imprime 24 na máquina analítica |
| 02 · Válvulas | 1945 | Sonda os quatro acumuladores do ENIAC, troca a válvula do estágio 9, recabeia o painel e compara o tempo de recabeamento com a leitura de cartões |
| 03 · Transistores | 1947–1959 | Escolhe a topologia que guarda 1 bit (realimentação cruzada), opera o flip-flop com SET e RESET e mede o efeito da troca de seis válvulas |
| 04 · Circuitos integrados | 1958–1964 | Monta um meio-somador com portas lógicas (S = XOR, Cout = AND) e avalia o que se ganha e o que se perde ao integrar |
| 05 · Microprocessador e PC | 1971–1981 | Digita os bytes no painel de chaves do Altair 8800, monta um laço em BASIC e acompanha o contador de programa |
| 06 · Era atual | 2000 até hoje | Ordena o caminho de um pedido pela rede e compara duas respostas de um modelo de linguagem a partir de enunciados diferentes |

- **Versão publicada:** https://ova-40-chronocompute.vercel.app
- **Repositório:** https://github.com/douglasou-prof/ova-40-chronocompute
- **Público-alvo:** 1º ano do Curso Técnico em Informática Integrado ao Ensino Médio ou similares
- **Duração prevista:** 2 aulas de 50 minutos
- **Dificuldade sugerida:** Introdutória

## Objetivos de aprendizagem

- Explicar por que a programação deixou de ser recabeamento e passou a ser dado armazenado.
- Relacionar a troca de componente (válvula, transistor, circuito integrado, microprocessador)
  a mudanças de calor, tamanho, consumo e velocidade.
- Aplicar a decomposição de problemas para localizar a origem de uma falha em uma máquina complexa.
- Montar um meio-somador a partir de portas lógicas e reconhecer as camadas de abstração de um
  circuito integrado.
- Distinguir memória, processador e interface em um microcomputador, acompanhando o contador de
  programa.
- Identificar o caminho percorrido por um dado em uma rede e avaliar criticamente a resposta de um
  modelo de linguagem.

## Disciplina e conteúdos abordados

- **Disciplina principal:** Manutenção e Arquitetura de Computadores
- **Disciplinas vinculadas:** Arquitetura e Organização de Computadores · Manutenção e Configuração
  de Computadores · Introdução à Computação
- **Conteúdos:** história da computação, gerações de computadores, sistemas de numeração, portas
  lógicas, circuitos combinacionais, memória, contador de programa, redes e uso crítico de
  modelos de linguagem.

## Como a pontuação funciona

Cada era vale 100 pontos, somando 600:

| Componente | Valor | Critério |
| --- | --- | --- |
| Compreensão | 30 | 0 erros de diagnóstico = 30 · 1 erro = 20 · 2 ou mais = 10 |
| Execução | 40 | 40 − 10 por dica pedida − 5 por erro de decisão (mínimo 5) |
| Eficiência | 10 | 0 tentativas erradas = 10 · 1 = 7 · 2 = 4 · 3 ou mais = 0 |
| Registro | 20 | 80 caracteres ou mais = 20 · 40 a 79 = 12 |

Não existe pontuação por rapidez: quem pensa com calma não é penalizado. O objetivo é
estimular a compreensão, não a corrida contra o relógio.

## Plano de duas aulas

### Aula 1 — da pré-eletrônica aos transistores (eras 1 a 3)

1. Abra a URL publicada e leia a tela inicial do museu com a turma.
2. Cada estudante ou dupla restaura as eras 1, 2 e 3.
3. No fim da aula, abra **Relatório**, digite um apelido sem nome completo, clique em
   **Copiar código** e guarde o código em um local seguro (Moodle, Classroom ou caderno).

O museu exibe um marcador "Fim da Aula 1" na linha do tempo exatamente nesse ponto.

### Aula 2 — dos circuitos integrados à era atual (eras 4 a 6)

1. Cole o código de restauração para continuar do ponto onde parou.
2. Restaure as eras 4, 5 e 6.
3. Abra o relatório final, copie o código e envie ao professor.

### Para o professor

- **Painel da turma:** cole um código por linha para ver a média da turma, a era mais difícil e
  uma tabela por estudante. O botão **Baixar CSV** exporta os mesmos dados.
- **Cadernos:** o código de restauração carrega apenas a pontuação, nunca o texto. Peça que os
  estudantes usem **Copiar caderno** no relatório e colem o texto no ambiente da turma.
- **Mediação sugerida:** apresente cada máquina como um problema real da época e registre no
  quadro as hipóteses da turma antes de liberar a interação. Use os erros como evidência de
  aprendizagem, não como punição.

### Para o aluno

- Cada era tem duas etapas: uma tarefa prática e um registro escrito no Caderno do Curador.
- O botão **Pedir uma dica** ajuda sem encerrar o desafio, mas reduz a pontuação de execução.
- O botão **Sobre o OVA**, no cabeçalho, mostra objetivos, BNCC Computação e licenças.
- O progresso fica salvo no próprio aparelho. **Reiniciar o museu** apaga tudo, então só use se
  quiser recomeçar do zero.

## Uso da IA na era 6

A era 6 compara duas respostas de um modelo de linguagem ao mesmo pedido: um enunciado vago e um
enunciado detalhado. A atividade funciona de dois modos:

- **Com IA real:** quando a variável `OPENAI_API_KEY` está configurada no servidor, a função
  `api/ask.ts` envia o pedido ao modelo e devolve a resposta. O texto enviado é limitado a 600
  caracteres e o endpoint aceita 12 requisições por minuto por IP.
- **Modo demonstração:** sem a chave, o front responde com um banco local de duas respostas e
  avisa na tela que o modelo não está conectado. A aula funciona sem internet.

Nenhuma resposta de estudante é armazenada: o pedido é enviado ao modelo, a resposta volta para a
tela e nada é gravado no servidor.

## Tecnologias utilizadas

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Lucide React (ícones)
- Sem banco de dados: o progresso fica em `localStorage`, e o compartilhamento com o professor
  acontece por um código de restauração em base64url (`CC1.…`)

## Como rodar localmente

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`. A era 6 cai automaticamente no modo
demonstração, porque a função `api/ask.ts` só roda na Vercel.

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Variáveis de ambiente

Crie um arquivo `.env` (ou configure na Vercel) a partir de `.env.example`:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `OPENAI_API_KEY` | Não | Chave da API do modelo. Sem ela, a era 6 usa o modo demonstração |
| `OPENAI_BASE_URL` | Não | Endereço compatível com a API da OpenAI. Padrão: `https://api.openai.com/v1` |
| `OPENAI_MODEL` | Não | Modelo usado na era 6. Padrão: `gpt-4o-mini` |

Configuração usada em produção (Google Gemini):

| Variável | Valor |
| --- | --- |
| `OPENAI_API_KEY` | chave do Google AI Studio (tipo *sensitive* na Vercel) |
| `OPENAI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai/` |
| `OPENAI_MODEL` | `gemini-3.5-flash-lite` |

O Google descontinuou o `gemini-2.5-flash` para contas novas; o `gemini-3.5-flash-lite` é o
substituto indicado e responde em cerca de um segundo com boa qualidade em português. Outros
modelos servidos pela mesma chave podem ser listados em
`GET https://generativelanguage.googleapis.com/v1beta/models`.

Nunca coloque chaves no código: use as variáveis de ambiente da Vercel.

## Publicação

O projeto é publicado na Vercel (time Speed, projeto `ova-40-chronocompute`) e vinculado a este
repositório: cada `push` na branch `main` gera um novo deploy automático. As funções em `api/`
são detectadas automaticamente pela Vercel.

## Acessibilidade e responsividade

- Rótulos ARIA e textos alternativos nos controles interativos (grade de cartões, chaves do painel,
  anel de contagem).
- Navegação por teclado nos botões e campos de texto.
- Contraste adequado e respeito à preferência `prefers-reduced-motion`.
- Layout verificado de 375 px a monitores de laboratório, sem rolagem horizontal.

## BNCC Computação

A proposta dialoga com os eixos de **Pensamento Computacional** (decomposição de problemas e
reconhecimento de padrões), **Mundo Digital** (evolução das máquinas e das redes) e **Cultura
Digital** (uso crítico e ético de modelos de linguagem), conforme a Resolução CNE/CEB nº 1, de 4 de
outubro de 2022.

## Créditos e autoria

- **Autor:** Douglas Barbosa Sousa — Docente EBTT, Instituto Federal do Paraná (IFPR) — Campus Assis Chateaubriand
- **Ano de publicação:** 2026
- **Categoria:** Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)
- **Contexto:** Produção didático-tecnológica individual

## Licença

- **Conteúdo didático:** Creative Commons CC BY-NC-SA 4.0
- **Código-fonte:** MIT (ver arquivo [LICENSE](LICENSE))

Uso educacional livre, com atribuição ao autor e à instituição. É vedado o uso comercial do
conteúdo sem autorização.

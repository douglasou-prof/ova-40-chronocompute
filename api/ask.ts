/**
 * Função de servidor da Vercel usada apenas pela Era 6.
 *
 * A chave do modelo fica em variável de ambiente do projeto (OPENAI_API_KEY) e
 * nunca chega ao navegador. Sem a chave, a função responde 503 e o app entra em
 * modo demonstração, com respostas locais.
 *
 * Variáveis aceitas:
 *   OPENAI_API_KEY   obrigatória
 *   OPENAI_BASE_URL  opcional (padrão https://api.openai.com/v1)
 *   OPENAI_MODEL     opcional (padrão gpt-4o-mini)
 */

type Requisicao = {
  method?: string
  body?: { prompt?: string }
  headers?: Record<string, string | string[] | undefined>
}

type Resposta = {
  status: (codigo: number) => { json: (corpo: unknown) => void }
}

const LIMITE_CARACTERES = 600
const LIMITE_POR_JANELA = 12
const JANELA_MS = 60_000

const contador = new Map<string, { total: number; inicio: number }>()

function dentroDoLimite(chave: string): boolean {
  const agora = Date.now()
  const registro = contador.get(chave)
  if (!registro || agora - registro.inicio > JANELA_MS) {
    contador.set(chave, { total: 1, inicio: agora })
    return true
  }
  if (registro.total >= LIMITE_POR_JANELA) return false
  registro.total += 1
  return true
}

const INSTRUCOES = [
  'Você é um assistente de um museu virtual de história da computação, usado por estudantes do ensino médio técnico no Brasil.',
  'Responda em português do Brasil, de forma clara e curta.',
  'Se o pedido for vago, responda de forma genérica e não invente detalhes.',
  'Se o pedido for específico, traga os dados pedidos com precisão.',
  'Nunca invente números, datas ou fontes. Se não souber, diga que não sabe.',
].join(' ')

export default async function handler(req: Requisicao, res: Resposta) {
  if (req.method !== 'POST') {
    res.status(405).json({ erro: 'Use POST.' })
    return
  }

  const prompt = String(req.body?.prompt ?? '').slice(0, LIMITE_CARACTERES).trim()
  if (prompt.length < 3) {
    res.status(400).json({ erro: 'Pedido vazio.' })
    return
  }

  const chave = process.env.OPENAI_API_KEY
  if (!chave) {
    res.status(503).json({ erro: 'sem_chave' })
    return
  }

  const encaminhado = req.headers?.['x-forwarded-for']
  const identificacao = Array.isArray(encaminhado) ? encaminhado[0] : encaminhado || 'anonimo'
  if (!dentroDoLimite(String(identificacao))) {
    res.status(429).json({ erro: 'Muitas tentativas. Aguarde um minuto.' })
    return
  }

  const base = (process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '')
  const modelo = process.env.OPENAI_MODEL ?? 'gpt-4o-mini'

  try {
    const resposta = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${chave}`,
      },
      body: JSON.stringify({
        model: modelo,
        temperature: 0.3,
        max_tokens: 320,
        messages: [
          { role: 'system', content: INSTRUCOES },
          { role: 'user', content: prompt },
        ],
      }),
    })

    if (!resposta.ok) {
      res.status(502).json({ erro: 'O modelo não respondeu.' })
      return
    }

    const dados = (await resposta.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const texto = dados.choices?.[0]?.message?.content?.trim()

    if (!texto) {
      res.status(502).json({ erro: 'Resposta vazia.' })
      return
    }

    res.status(200).json({ resposta: texto })
  } catch {
    res.status(502).json({ erro: 'Falha ao consultar o modelo.' })
  }
}

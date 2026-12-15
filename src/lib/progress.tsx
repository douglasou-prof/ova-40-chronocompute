import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { EraId } from '../data/eras'

const STORAGE_KEY = 'chronocompute:v1'
const CODE_PREFIX = 'CC1.'

export type EraState = {
  compreensao: number
  execucao: number
  eficiencia: number
  tentativas: number
  dicas: number
  nota: string
}

export type Progress = {
  v: 1
  apelido: string
  eras: Partial<Record<EraId, EraState>>
}

export const PONTOS_POR_ERA = 100

/** Diagnóstico: acertar a causa na primeira tentativa vale mais. */
export function pontosCompreensao(erros: number): number {
  if (erros <= 0) return 30
  if (erros === 1) return 20
  return 10
}

/** Execução: cada dica ou erro custa pontos, com piso para não zerar o esforço. */
export function pontosExecucao(dicas: number, erros: number): number {
  return Math.max(5, 40 - 10 * dicas - 5 * erros)
}

/** Eficiência: quantas tentativas até resolver. */
export function pontosEficiencia(erros: number): number {
  if (erros <= 0) return 10
  if (erros === 1) return 7
  if (erros === 2) return 4
  return 0
}

/** Registro no Caderno do Curador: entrega avaliada pelo professor. */
export function pontosRegistro(texto: string): number {
  const tamanho = texto.trim().length
  if (tamanho >= 80) return 20
  if (tamanho >= 40) return 12
  return 0
}

export function totalDaEra(estado?: EraState): number {
  if (!estado) return 0
  return (
    estado.compreensao + estado.execucao + estado.eficiencia + pontosRegistro(estado.nota)
  )
}

export function totalGeral(progress: Progress): number {
  return (Object.keys(progress.eras) as unknown as EraId[]).reduce(
    (soma, id) => soma + totalDaEra(progress.eras[id]),
    0,
  )
}

export function erasConcluidas(progress: Progress): number {
  return Object.values(progress.eras).filter((estado) => (estado?.execucao ?? 0) > 0).length
}

function progressoInicial(): Progress {
  return { v: 1, apelido: '', eras: {} }
}

function carregar(): Progress {
  if (typeof window === 'undefined') return progressoInicial()
  try {
    const bruto = window.localStorage.getItem(STORAGE_KEY)
    if (!bruto) return progressoInicial()
    const dados = JSON.parse(bruto) as Progress
    if (dados.v !== 1 || typeof dados.eras !== 'object') return progressoInicial()
    return { v: 1, apelido: dados.apelido ?? '', eras: dados.eras ?? {} }
  } catch {
    return progressoInicial()
  }
}

type Contexto = {
  progress: Progress
  setApelido: (apelido: string) => void
  salvarEra: (id: EraId, patch: Partial<EraState>) => void
  reiniciar: () => void
}

const ProgressoContexto = createContext<Contexto | null>(null)

export function ProgressoProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(carregar)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      /* modo privado pode bloquear o armazenamento: o app continua funcionando na sessão */
    }
  }, [progress])

  const setApelido = useCallback((apelido: string) => {
    setProgress((atual) => ({ ...atual, apelido }))
  }, [])

  const salvarEra = useCallback((id: EraId, patch: Partial<EraState>) => {
    setProgress((atual) => {
      const anterior: EraState = atual.eras[id] ?? {
        compreensao: 0,
        execucao: 0,
        eficiencia: 0,
        tentativas: 0,
        dicas: 0,
        nota: '',
      }
      return { ...atual, eras: { ...atual.eras, [id]: { ...anterior, ...patch } } }
    })
  }, [])

  const reiniciar = useCallback(() => {
    setProgress(progressoInicial())
  }, [])

  const valor = useMemo(
    () => ({ progress, setApelido, salvarEra, reiniciar }),
    [progress, setApelido, salvarEra, reiniciar],
  )

  return <ProgressoContexto.Provider value={valor}>{children}</ProgressoContexto.Provider>
}

export function useProgresso(): Contexto {
  const contexto = useContext(ProgressoContexto)
  if (!contexto) throw new Error('useProgresso precisa estar dentro de ProgressoProvider')
  return contexto
}

/* -------------------------------------------------------------------------- */
/* Código de restauração: transporta a pontuação sem servidor e sem cadastro.  */
/* -------------------------------------------------------------------------- */

type Compacto = {
  v: 1
  n: string
  /** [era, diagnóstico, execução, eficiência, tentativas, dicas, caracteres da nota] */
  e: Array<[number, number, number, number, number, number, number]>
}

function paraBase64Url(texto: string): string {
  const bytes = new TextEncoder().encode(texto)
  let binario = ''
  bytes.forEach((byte) => {
    binario += String.fromCharCode(byte)
  })
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function deBase64Url(codigo: string): string {
  const base64 = codigo.replace(/-/g, '+').replace(/_/g, '/')
  const binario = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))
  const bytes = Uint8Array.from(binario, (caractere) => caractere.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function gerarCodigo(progress: Progress): string {
  const compacto: Compacto = {
    v: 1,
    n: progress.apelido.trim().slice(0, 24),
    e: (Object.keys(progress.eras) as unknown as EraId[])
      .filter((id) => (progress.eras[id]?.execucao ?? 0) > 0)
      .sort((a, b) => a - b)
      .map((id) => {
        const estado = progress.eras[id] as EraState
        return [
          id,
          estado.compreensao,
          estado.execucao,
          estado.eficiencia,
          estado.tentativas,
          estado.dicas,
          estado.nota.trim().length,
        ]
      }),
  }
  return CODE_PREFIX + paraBase64Url(JSON.stringify(compacto))
}

export type Leitura = {
  apelido: string
  eras: Partial<Record<EraId, EraState>>
  total: number
}

export function lerCodigo(codigo: string): Leitura | null {
  const limpo = codigo.trim()
  if (!limpo.startsWith(CODE_PREFIX)) return null
  try {
    const compacto = JSON.parse(deBase64Url(limpo.slice(CODE_PREFIX.length))) as Compacto
    if (compacto.v !== 1 || !Array.isArray(compacto.e)) return null
    const eras: Partial<Record<EraId, EraState>> = {}
    compacto.e.forEach((linha) => {
      const [id, compreensao, execucao, eficiencia, tentativas, dicas, caracteres] = linha
      if (id < 1 || id > 6) return
      eras[id as EraId] = {
        compreensao,
        execucao,
        eficiencia,
        tentativas,
        dicas,
        // O código carrega apenas o tamanho do registro; o texto fica no dispositivo do aluno.
        nota: 'x'.repeat(Math.max(0, Math.min(caracteres, 400))),
      }
    })
    const total = (Object.keys(eras) as unknown as EraId[]).reduce(
      (soma, id) => soma + totalDaEra(eras[id]),
      0,
    )
    return { apelido: compacto.n || 'Sem apelido', eras, total }
  } catch {
    return null
  }
}

import type { Href } from 'expo-router'

/**
 * Para onde ir depois de entrar ou criar a conta (parâmetro `next`). Aceita só
 * caminhos internos do app, como "/avaliar/123", para ninguém montar um link que
 * leve a outro lugar.
 */
export function safeNext(next: string | string[] | undefined): Href | null {
  const value = Array.isArray(next) ? next[0] : next
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('://'))
    return null
  return value as Href
}

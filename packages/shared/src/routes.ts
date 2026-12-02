import { z } from 'zod'
import { latitude, longitude } from './schemas'
import type { PlaceSummary } from './types'

/**
 * Rotas acessíveis (RF06, versão básica).
 *
 * O caminho a pé vem de um roteador OSRM (dados do OpenStreetMap). Entre as rotas
 * alternativas, o AcessoLivre recomenda a que passa por menos barreiras avaliadas
 * pela comunidade (locais com selo "pouco acessível" ou mobilidade reprovada) e por
 * mais locais acessíveis, aceitando andar um pouco mais para isso.
 */

const point = z.object({ lat: latitude, lng: longitude })

export const routeRequestSchema = z
  .object({ from: point, to: point })
  .refine((v) => Math.abs(v.from.lat - v.to.lat) + Math.abs(v.from.lng - v.to.lng) > 0.0001, {
    message: 'A origem e o destino são o mesmo lugar.',
    path: ['to'],
  })
  .refine((v) => straightDistance(v.from, v.to) <= ROUTE_CONFIG.maxDistanceMeters, {
    message: 'Rotas a pé de até 20 km. Escolha um destino mais perto.',
    path: ['to'],
  })
export type RouteRequest = z.infer<typeof routeRequestSchema>

export const ROUTE_CONFIG = {
  /** Distância máxima, em linha reta, entre origem e destino. */
  maxDistanceMeters: 20_000,
  /** Um local conta como "no caminho" se estiver a até esta distância da rota. */
  nearbyMeters: 40,
  /** Quantos metros a mais vale andar para evitar uma barreira. */
  barrierPenaltyMeters: 400,
  /** Quantos metros a mais vale andar para passar por um local acessível (apoio no caminho). */
  accessibleBonusMeters: 50,
  /** Ritmo tranquilo (1 m/s ≈ 3,6 km/h), mais realista para cadeira de rodas, andador ou bengala. */
  calmPaceMetersPerSecond: 1,
} as const

export interface RouteStep {
  instruction: string
  /** metros até a próxima instrução */
  distance: number
}

export interface AccessibleRoute {
  /** metros */
  distance: number
  /** segundos, no ritmo tranquilo */
  duration: number
  path: { lat: number; lng: number }[]
  steps: RouteStep[]
  /** Locais no caminho com selo "pouco acessível" ou mobilidade reprovada. */
  barriers: PlaceSummary[]
  /** Locais no caminho com selo "acessível" (pontos de apoio). */
  accessiblePlaces: PlaceSummary[]
  score: number
  recommended: boolean
}

export interface RouteResponse {
  routes: AccessibleRoute[]
  attribution: string
  notice: string
}

/** Pontuação de uma rota: menor é melhor. */
export function routeScore(distance: number, barriers: number, accessible: number): number {
  return (
    distance +
    barriers * ROUTE_CONFIG.barrierPenaltyMeters -
    Math.min(accessible, 5) * ROUTE_CONFIG.accessibleBonusMeters
  )
}

export function straightDistance(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6_371_000
  const rad = (d: number) => (d * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

const TURN: Record<string, string> = {
  left: 'Vire à esquerda',
  right: 'Vire à direita',
  'slight left': 'Siga levemente à esquerda',
  'slight right': 'Siga levemente à direita',
  'sharp left': 'Vire bem à esquerda',
  'sharp right': 'Vire bem à direita',
  straight: 'Siga em frente',
  uturn: 'Volte pelo mesmo caminho',
}

/** Instrução em português claro a partir de uma manobra do OSRM. */
export function stepInstruction(step: {
  type: string
  modifier?: string
  name?: string
  distance: number
}): string {
  const street = step.name ? ` na ${step.name}` : ''
  const meters = step.distance >= 1 ? ` e ande ${Math.round(step.distance / 10) * 10 || 10} m` : ''
  switch (step.type) {
    case 'depart':
      return `Comece${street ? ` pela ${step.name}` : ''}${meters}`
    case 'arrive':
      return 'Você chegou ao destino'
    case 'roundabout':
    case 'rotary':
      return `Contorne a rotatória${meters}`
    default: {
      const turn = TURN[step.modifier ?? 'straight'] ?? 'Siga em frente'
      return `${turn}${street}${meters}`
    }
  }
}

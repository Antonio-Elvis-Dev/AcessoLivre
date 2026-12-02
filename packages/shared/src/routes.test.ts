import { describe, expect, it } from 'vitest'
import { routeRequestSchema, routeScore, stepInstruction } from './routes'

describe('rotas acessíveis (RF06)', () => {
  it('prefere andar um pouco mais para evitar uma barreira', () => {
    const curtaComBarreira = routeScore(1000, 1, 0)
    const longaSemBarreira = routeScore(1250, 0, 0)
    expect(longaSemBarreira).toBeLessThan(curtaComBarreira)
    expect(routeScore(2000, 0, 0)).toBeGreaterThan(curtaComBarreira)
  })

  it('escreve instruções em português claro', () => {
    expect(stepInstruction({ type: 'depart', name: 'Rua São Francisco', distance: 120 })).toBe(
      'Comece pela Rua São Francisco e ande 120 m',
    )
    expect(
      stepInstruction({ type: 'turn', modifier: 'left', name: 'Av. Rio Branco', distance: 47 }),
    ).toBe('Vire à esquerda na Av. Rio Branco e ande 50 m')
    expect(stepInstruction({ type: 'arrive', distance: 0 })).toBe('Você chegou ao destino')
  })

  it('valida origem e destino', () => {
    const p = { lat: -9.7525, lng: -36.6611 }
    expect(routeRequestSchema.safeParse({ from: p, to: p }).success).toBe(false)
    expect(routeRequestSchema.safeParse({ from: p, to: { lat: -9.66, lng: -35.73 } }).success).toBe(
      false,
    )
    expect(
      routeRequestSchema.safeParse({ from: p, to: { lat: -9.75, lng: -36.655 } }).success,
    ).toBe(true)
  })
})

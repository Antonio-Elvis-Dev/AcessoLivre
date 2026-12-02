import { describe, expect, it, vi } from 'vitest'
import { osrmProvider, type RawRoute } from '../src/lib/routing'
import { createPlace, createUser, prisma, useTestApp } from './helpers'

const FROM = { lat: -9.7525, lng: -36.6611 }
const TO = { lat: -9.7525, lng: -36.6511 }

// Duas rotas: a reta (mais curta) passa por uma barreira; a outra dá a volta pelo norte.
const RETA: RawRoute = {
  distance: 1100,
  coordinates: [
    [-36.6611, -9.7525],
    [-36.6511, -9.7525],
  ],
  steps: [
    { type: 'depart', name: 'Rua Direta', distance: 1100 },
    { type: 'arrive', distance: 0 },
  ],
}
const VOLTA: RawRoute = {
  distance: 1300,
  coordinates: [
    [-36.6611, -9.7525],
    [-36.6611, -9.7505],
    [-36.6511, -9.7505],
    [-36.6511, -9.7525],
  ],
  steps: [
    { type: 'depart', name: 'Rua Norte', distance: 220 },
    { type: 'turn', modifier: 'right', name: 'Av. Ceci Cunha', distance: 1080 },
    { type: 'arrive', distance: 0 },
  ],
}

const walkingRoutes = vi.fn(async () => [RETA, VOLTA])

describe('rotas acessíveis (RF06)', () => {
  const ctx = useTestApp({ routing: { walkingRoutes } })

  it('recomenda a rota que evita a barreira avaliada pela comunidade', async () => {
    const u = await createUser(ctx.app)
    const barreira = await createPlace(ctx.app, u.token, {
      name: 'Loja com escadaria',
      lat: -9.7525,
      lng: -36.6561,
    })
    const apoio = await createPlace(ctx.app, u.token, {
      name: 'Posto de saúde acessível',
      lat: -9.7505,
      lng: -36.6561,
    })
    await prisma.$executeRaw`UPDATE places SET seal = 'pouco_acessivel', approval = 0.2 WHERE id = ${barreira.id}::uuid`
    await prisma.$executeRaw`UPDATE places SET seal = 'acessivel', approval = 0.9 WHERE id = ${apoio.id}::uuid`

    const res = await ctx.app.inject({
      method: 'POST',
      url: '/routes',
      payload: { from: FROM, to: TO },
    })
    expect(res.statusCode).toBe(200)
    const { routes, notice } = res.json()
    expect(routes).toHaveLength(2)
    expect(routes[0]).toMatchObject({ recommended: true, distance: 1300, barriers: [] })
    expect(routes[0].accessiblePlaces.map((p: { name: string }) => p.name)).toEqual([
      'Posto de saúde acessível',
    ])
    expect(routes[0].steps[1].instruction).toBe('Vire à direita na Av. Ceci Cunha e ande 1080 m')
    expect(routes[0].path[1]).toEqual({ lat: -9.7505, lng: -36.6611 })
    expect(routes[1].barriers.map((p: { name: string }) => p.name)).toEqual(['Loja com escadaria'])
    expect(notice).toMatch(/versão básica/i)
  })

  it('sem barreiras, fica com a rota mais curta', async () => {
    const res = await ctx.app.inject({
      method: 'POST',
      url: '/routes',
      payload: { from: FROM, to: TO },
    })
    expect(res.json().routes[0]).toMatchObject({ recommended: true, distance: 1100 })
  })

  it('avisa quando o roteador está fora do ar', async () => {
    walkingRoutes.mockRejectedValueOnce(new (await import('../src/lib/routing')).RoutingError('x'))
    const res = await ctx.app.inject({
      method: 'POST',
      url: '/routes',
      payload: { from: FROM, to: TO },
    })
    expect(res.statusCode).toBe(502)
    expect(res.json().code).toBe('ROUTING_UNAVAILABLE')
  })

  it('valida origem e destino', async () => {
    const res = await ctx.app.inject({
      method: 'POST',
      url: '/routes',
      payload: { from: FROM, to: FROM },
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('cliente OSRM', () => {
  it('converte a resposta do OSRM e manda a origem só para o roteador', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json({
        code: 'Ok',
        routes: [
          {
            distance: 500,
            geometry: {
              coordinates: [
                [-36.66, -9.75],
                [-36.65, -9.75],
              ],
            },
            legs: [{ steps: [{ distance: 500, name: 'Rua A', maneuver: { type: 'depart' } }] }],
          },
        ],
      }),
    )
    const provider = osrmProvider('https://osrm.test/', fetchMock as unknown as typeof fetch)
    const routes = await provider.walkingRoutes(FROM, TO)
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://osrm.test/route/v1/foot/-36.6611,-9.7525;-36.6511,-9.7525?alternatives=3&overview=full&geometries=geojson&steps=true',
    )
    expect(routes[0]).toEqual({
      distance: 500,
      coordinates: [
        [-36.66, -9.75],
        [-36.65, -9.75],
      ],
      steps: [{ type: 'depart', modifier: undefined, name: 'Rua A', distance: 500 }],
    })
  })
})

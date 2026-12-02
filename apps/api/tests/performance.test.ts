import { describe, expect, it } from 'vitest'
import { prisma, useTestApp } from './helpers'

/**
 * RNF03: o mapa deve carregar em até 3 segundos. A parte da API é a consulta da área
 * visível; aqui ela é medida com 5.000 locais espalhados por Arapiraca, bem mais do que
 * o piloto terá. O orçamento de 300 ms deixa folga para a rede e para o app desenhar.
 */
describe('desempenho do mapa (RNF03)', () => {
  const ctx = useTestApp()

  it('lista os locais da área visível bem abaixo do orçamento de tempo', async () => {
    await prisma.$executeRawUnsafe(`
      INSERT INTO places (id, name, type, location, updated_at, approval, seal, evaluation_count)
      SELECT gen_random_uuid(), 'Local ' || i, 'outro',
        ST_SetSRID(ST_MakePoint(-36.70 + random() * 0.08, -9.79 + random() * 0.08), 4326)::geography,
        now(), random(), 'parcial', (random() * 20)::int
      FROM generate_series(1, 5000) AS i`)
    await prisma.$executeRawUnsafe('ANALYZE places')

    const url = '/places?bbox=-36.68,-9.77,-36.64,-9.73&limit=300'
    await ctx.app.inject({ method: 'GET', url }) // aquece conexão e planos

    const times: number[] = []
    for (let i = 0; i < 10; i++) {
      const start = performance.now()
      const res = await ctx.app.inject({ method: 'GET', url })
      times.push(performance.now() - start)
      expect(res.statusCode).toBe(200)
      expect(res.json()).toHaveLength(300)
    }
    times.sort((a, b) => a - b)
    const p90 = times[8] as number
    console.info(
      `[RNF03] /places com 300 de 5.000 locais: mediana ${times[5]?.toFixed(0)} ms, p90 ${p90.toFixed(0)} ms`,
    )
    expect(p90).toBeLessThan(300)
  })

  it('comprime a lista de locais quando o app aceita gzip', async () => {
    await prisma.$executeRawUnsafe(`
      INSERT INTO places (id, name, type, location, updated_at)
      SELECT gen_random_uuid(), 'Local ' || i, 'outro',
        ST_SetSRID(ST_MakePoint(-36.66, -9.75), 4326)::geography, now()
      FROM generate_series(1, 100) AS i`)
    const res = await ctx.app.inject({
      method: 'GET',
      url: '/places?bbox=-36.7,-9.8,-36.6,-9.7',
      headers: { 'accept-encoding': 'gzip' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.headers['content-encoding']).toBe('gzip')
  })
})

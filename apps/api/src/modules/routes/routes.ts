import { Prisma } from '@prisma/client'
import { z } from 'zod'
import {
  ROUTE_CONFIG,
  routeRequestSchema,
  routeScore,
  stepInstruction,
  type AccessibleRoute,
  type RouteResponse,
} from '@acessolivre/shared'
import { AppError } from '../../lib/errors'
import { PLACE_COLUMNS, toPlaceSummary, type PlaceRow } from '../../lib/geo'
import { RoutingError, type RoutingProvider } from '../../lib/routing'
import type { AppInstance } from '../types'
import { errorSchema } from '../users'
import { placeSummarySchema } from '../places/schemas'

const routeSchema = z.object({
  distance: z.number(),
  duration: z.number(),
  path: z.array(z.object({ lat: z.number(), lng: z.number() })),
  steps: z.array(z.object({ instruction: z.string(), distance: z.number() })),
  barriers: z.array(placeSummarySchema),
  accessiblePlaces: z.array(placeSummarySchema),
  score: z.number(),
  recommended: z.boolean(),
})

type NearRow = PlaceRow & { mobility: number | null }

export async function routeRoutes(app: AppInstance, opts: { provider: RoutingProvider }) {
  app.post(
    '/',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        tags: ['routes'],
        summary: 'Rota a pé que evita barreiras avaliadas pela comunidade (RF06, versão básica)',
        description:
          'Busca até 3 caminhos a pé no roteador OSRM e recomenda o que passa por menos locais com selo "pouco acessível" ou mobilidade reprovada, e por mais locais acessíveis. A origem vai no corpo (não na URL) para não aparecer nos logs, e não é guardada.',
        body: routeRequestSchema,
        response: {
          200: z.object({
            routes: z.array(routeSchema),
            attribution: z.string(),
            notice: z.string(),
          }),
          400: errorSchema,
          502: errorSchema,
        },
      },
    },
    async (request) => {
      const { from, to } = request.body
      let raw
      try {
        raw = await opts.provider.walkingRoutes(from, to)
      } catch (e) {
        if (e instanceof RoutingError) {
          throw new AppError(
            502,
            'Não deu para calcular a rota agora. Tente de novo ou abra no app de mapas.',
            'ROUTING_UNAVAILABLE',
          )
        }
        throw e
      }
      if (raw.length === 0) {
        throw new AppError(400, 'Não encontramos um caminho a pé até esse local.', 'NO_ROUTE')
      }

      const routes: AccessibleRoute[] = []
      for (const r of raw) {
        const line = JSON.stringify({ type: 'LineString', coordinates: r.coordinates })
        const near = await app.prisma.$queryRaw<NearRow[]>(Prisma.sql`
          SELECT ${PLACE_COLUMNS}, (p.category_approval ->> 'mobilidade')::float8 AS mobility
          FROM places p
          WHERE ST_DWithin(
            p.location,
            ST_SetSRID(ST_GeomFromGeoJSON(${line}), 4326)::geography,
            ${ROUTE_CONFIG.nearbyMeters}
          )`)
        const barriers = near.filter(
          (p) => p.seal === 'pouco_acessivel' || (p.mobility !== null && p.mobility < 0.5),
        )
        const accessible = near.filter((p) => p.seal === 'acessivel' && !barriers.includes(p))
        routes.push({
          distance: Math.round(r.distance),
          duration: Math.round(r.distance / ROUTE_CONFIG.calmPaceMetersPerSecond),
          path: r.coordinates.map(([lng, lat]) => ({ lat, lng })),
          steps: r.steps.map((s) => ({
            instruction: stepInstruction(s),
            distance: Math.round(s.distance),
          })),
          barriers: barriers.map(toPlaceSummary),
          accessiblePlaces: accessible.map(toPlaceSummary),
          score: Math.round(routeScore(r.distance, barriers.length, accessible.length)),
          recommended: false,
        })
      }
      routes.sort((a, b) => a.score - b.score)
      routes[0]!.recommended = true

      const response: RouteResponse = {
        routes,
        attribution: 'Rotas: OSRM · dados © colaboradores do OpenStreetMap',
        notice:
          'Versão básica: a rota evita locais que a comunidade avaliou como pouco acessíveis, mas ainda não conhece calçadas, rampas e degraus da rua. Confira o caminho antes de sair.',
      }
      return response
    },
  )
}

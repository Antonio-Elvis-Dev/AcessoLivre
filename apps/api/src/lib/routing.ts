/**
 * Cliente do roteador a pé (OSRM). Por padrão usa o servidor público de rotas a pé da
 * FOSSGIS (routing.openstreetmap.de), que aceita uso leve e não comercial. Para o
 * piloto ou produção, suba um OSRM próprio com o perfil "foot" e defina ROUTING_URL.
 */
export interface RawStep {
  type: string
  modifier?: string
  name?: string
  distance: number
}

export interface RawRoute {
  distance: number
  /** [lng, lat], como no GeoJSON */
  coordinates: [number, number][]
  steps: RawStep[]
}

export interface RoutingProvider {
  walkingRoutes(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number },
  ): Promise<RawRoute[]>
}

interface OsrmResponse {
  code: string
  message?: string
  routes?: {
    distance: number
    geometry: { coordinates: [number, number][] }
    legs: {
      steps: { distance: number; name?: string; maneuver: { type: string; modifier?: string } }[]
    }[]
  }[]
}

export class RoutingError extends Error {}

export function osrmProvider(
  baseUrl: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 10_000,
): RoutingProvider {
  const base = baseUrl.replace(/\/$/, '')
  return {
    async walkingRoutes(from, to) {
      const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`
      const url = `${base}/route/v1/foot/${coords}?alternatives=3&overview=full&geometries=geojson&steps=true`
      let res: Response
      try {
        res = await fetchImpl(url, {
          headers: { 'User-Agent': 'AcessoLivre/0.1 (tecnologia social, IFAL Arapiraca)' },
          signal: AbortSignal.timeout(timeoutMs),
        })
      } catch {
        throw new RoutingError('O serviço de rotas não respondeu.')
      }
      const body = (await res.json().catch(() => ({ code: 'Error' }))) as OsrmResponse
      if (body.code === 'NoRoute' || body.code === 'NoSegment') return []
      if (!res.ok || body.code !== 'Ok' || !body.routes) {
        throw new RoutingError(body.message ?? 'O serviço de rotas falhou.')
      }
      return body.routes.map((r) => ({
        distance: r.distance,
        coordinates: r.geometry.coordinates,
        steps: r.legs.flatMap((l) =>
          l.steps.map((s) => ({
            type: s.maneuver.type,
            modifier: s.maneuver.modifier,
            name: s.name || undefined,
            distance: s.distance,
          })),
        ),
      }))
    },
  }
}

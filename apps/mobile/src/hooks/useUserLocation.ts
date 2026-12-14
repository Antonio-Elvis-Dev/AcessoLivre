import * as Location from 'expo-location'
import { useCallback, useState } from 'react'

export interface Coords {
  latitude: number
  longitude: number
}

/** Posição guardada pelo celular que ainda serve (2 min, até 100 m de erro). */
const LAST_KNOWN = { maxAge: 2 * 60 * 1000, requiredAccuracy: 100 }

export const LOCATION_ERRORS = {
  denied: 'Sem permissão de localização. Você pode liberar nas configurações do celular.',
  gpsOff: 'A localização do celular está desligada. Ligue o GPS e tente de novo.',
  failed: 'Não deu para encontrar sua localização agora. Tente de novo em um lugar aberto.',
} as const

/**
 * Localização do usuário, usada só no aparelho (LGPD): para centralizar o mapa e
 * calcular distâncias na lista. Só é enviada quando a pessoa pede uma rota acessível
 * (tela app/rota/[id].tsx), depois de um aviso, e não é guardada.
 *
 * `error` traz uma mensagem pronta para mostrar quando não deu para localizar
 * (permissão negada, GPS desligado ou falha), para a pessoa nunca ficar sem resposta.
 */
export function useUserLocation() {
  const [coords, setCoords] = useState<Coords | null>(null)
  const [denied, setDenied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const locate = useCallback(async (): Promise<Coords | null> => {
    setLoading(true)
    setError(null)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        setDenied(true)
        setError(LOCATION_ERRORS.denied)
        return null
      }
      setDenied(false)
      if (!(await Location.hasServicesEnabledAsync())) {
        setError(LOCATION_ERRORS.gpsOff)
        return null
      }
      // A última posição conhecida é instantânea, mas pode ser de horas atrás: só vale
      // se for recente. Senão, pede uma posição nova.
      const pos =
        (await Location.getLastKnownPositionAsync(LAST_KNOWN)) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }))
      const c = { latitude: pos.coords.latitude, longitude: pos.coords.longitude }
      setCoords(c)
      return c
    } catch {
      setError(LOCATION_ERRORS.failed)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { coords, denied, error, loading, locate }
}

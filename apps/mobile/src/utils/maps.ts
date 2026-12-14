import { Linking, Platform } from 'react-native'

export interface MapTarget {
  lat: number
  lng: number
  name?: string
}

/**
 * Links para abrir um ponto no app de mapas que a pessoa já usa.
 * - Android: link `geo:`, que mostra a lista de apps de mapa instalados (Google Maps,
 *   OsmAnd, Waze...) ou abre o preferido.
 * - iOS: Mapas da Apple, que é o app de mapas padrão do sistema.
 * - Se nada abrir, usa o OpenStreetMap no navegador.
 * Com `walking`, pede o caminho a pé até o ponto (quando o app aceita).
 */
export function mapLinks(
  { lat, lng, name }: MapTarget,
  { walking = false, os = Platform.OS }: { walking?: boolean; os?: string } = {},
): { native: string; web: string } {
  const label = name ? encodeURIComponent(name) : ''
  const web = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=19/${lat}/${lng}`
  if (os === 'ios') {
    const native = walking
      ? `https://maps.apple.com/?daddr=${lat},${lng}&dirflg=w`
      : `https://maps.apple.com/?ll=${lat},${lng}&q=${label || `${lat},${lng}`}`
    return { native, web }
  }
  return { native: `geo:${lat},${lng}?q=${lat},${lng}${label ? `(${label})` : ''}`, web }
}

export async function openInMaps(target: MapTarget, options?: { walking?: boolean }) {
  const { native, web } = mapLinks(target, options)
  try {
    await Linking.openURL(native)
  } catch {
    await Linking.openURL(web)
  }
}

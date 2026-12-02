import { Ionicons } from '@expo/vector-icons'
import { useMutation } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Linking, StyleSheet, View } from 'react-native'
import MapView, { Marker, Polyline } from 'react-native-maps'
import type { AccessibleRoute, PlaceSummary } from '@acessolivre/shared'
import { AppText } from '../../src/components/AppText'
import { Button } from '../../src/components/Button'
import { Card, Screen } from '../../src/components/Screen'
import { ErrorState, Loading } from '../../src/components/States'
import { usePlace } from '../../src/hooks/queries'
import { useUserLocation } from '../../src/hooks/useUserLocation'
import { api } from '../../src/services/api'
import { radius, spacing, useTheme } from '../../src/theme'
import { formatDistance } from '../../src/utils/geo'

function formatMinutes(seconds: number) {
  const min = Math.max(1, Math.round(seconds / 60))
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`
}

function routeSummary(r: AccessibleRoute) {
  const parts = [
    `${formatDistance(r.distance)}, cerca de ${formatMinutes(r.duration)} em ritmo tranquilo`,
  ]
  parts.push(
    r.barriers.length === 0
      ? 'sem barreiras avaliadas no caminho'
      : `${r.barriers.length} ${r.barriers.length === 1 ? 'barreira avaliada' : 'barreiras avaliadas'} no caminho`,
  )
  if (r.accessiblePlaces.length)
    parts.push(
      `${r.accessiblePlaces.length} ${r.accessiblePlaces.length === 1 ? 'local acessível' : 'locais acessíveis'} de apoio`,
    )
  return parts.join(', ')
}

/** Rota acessível até o local (RF06, versão básica). */
export default function RouteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { colors } = useTheme()
  const place = usePlace(id)
  const location = useUserLocation()
  const mapRef = useRef<MapView>(null)
  const [selected, setSelected] = useState(0)

  const route = useMutation({
    mutationFn: api.route,
    onSuccess: (res) => {
      setSelected(0)
      const best = res.routes[0]
      if (best) AccessibilityInfo.announceForAccessibility(`Rota encontrada: ${routeSummary(best)}`)
    },
  })

  async function calculate() {
    if (!place.data) return
    const c = await location.locate()
    if (!c) return
    route.mutate({
      from: { lat: c.latitude, lng: c.longitude },
      to: { lat: place.data.lat, lng: place.data.lng },
    })
  }

  const current = route.data?.routes[selected]
  const coords = useMemo(
    () => current?.path.map((p) => ({ latitude: p.lat, longitude: p.lng })) ?? [],
    [current],
  )

  useEffect(() => {
    if (coords.length > 1) {
      mapRef.current?.fitToCoordinates(coords, {
        edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
        animated: true,
      })
    }
  }, [coords])

  if (place.isLoading) return <Loading label="Carregando local..." />
  if (place.isError || !place.data)
    return <ErrorState message="Local não encontrado." onRetry={place.refetch} />

  const dest = place.data
  const openExternal = () =>
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}&travelmode=walking`,
    )

  const marker = (p: PlaceSummary, kind: 'barreira' | 'apoio') => (
    <Marker
      key={`${kind}-${p.id}`}
      coordinate={{ latitude: p.lat, longitude: p.lng }}
      tracksViewChanges={false}
      accessibilityLabel={`${kind === 'barreira' ? 'Barreira' : 'Local acessível'}: ${p.name}`}
      accessibilityHint="Local avaliado pela comunidade perto do caminho"
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor:
              kind === 'barreira' ? colors.seal.pouco_acessivel : colors.seal.acessivel,
          },
        ]}
      >
        <Ionicons
          name={kind === 'barreira' ? 'close' : 'checkmark'}
          size={18}
          color={colors.onSeal}
        />
      </View>
    </Marker>
  )

  return (
    <Screen>
      <AppText variant="title">Como chegar a {dest.name}</AppText>
      <AppText>
        Procuramos caminhos a pé e recomendamos o que evita os locais que a comunidade avaliou como
        pouco acessíveis.
      </AppText>

      {!route.data ? (
        <Card>
          <AppText variant="caption" muted>
            Para traçar a rota, seu ponto de partida é enviado uma vez para calcular o caminho e não
            é guardado.
          </AppText>
          <Button
            label="Traçar rota a partir de onde estou"
            icon="walk"
            loading={location.loading || route.isPending}
            onPress={calculate}
            accessibilityHint="Pede sua localização e calcula o caminho a pé"
          />
          {location.denied ? (
            <AppText color={colors.danger} accessibilityLiveRegion="polite">
              Sem permissão de localização. Libere nas configurações do celular ou use o app de
              mapas.
            </AppText>
          ) : null}
        </Card>
      ) : null}

      {route.isError ? (
        <AppText color={colors.danger} accessibilityLiveRegion="assertive">
          {(route.error as Error).message}
        </AppText>
      ) : null}

      {route.data && current ? (
        <>
          <View style={[styles.mapWrap, { borderColor: colors.border }]}>
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={{
                latitude: dest.lat,
                longitude: dest.lng,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              }}
              showsUserLocation
              toolbarEnabled={false}
              accessibilityLabel={`Mapa da rota: ${routeSummary(current)}`}
              accessibilityHint="As instruções em texto estão logo abaixo do mapa"
            >
              {route.data.routes.map((r, i) =>
                i === selected ? null : (
                  <Polyline
                    key={i}
                    coordinates={r.path.map((p) => ({ latitude: p.lat, longitude: p.lng }))}
                    strokeColor={colors.textMuted}
                    strokeWidth={4}
                    lineDashPattern={[8, 8]}
                  />
                ),
              )}
              <Polyline coordinates={coords} strokeColor={colors.primary} strokeWidth={7} />
              <Marker
                coordinate={{ latitude: dest.lat, longitude: dest.lng }}
                accessibilityLabel={`Destino: ${dest.name}`}
                accessibilityHint="Fim da rota"
              />
              {current.barriers.map((p) => marker(p, 'barreira'))}
              {current.accessiblePlaces.map((p) => marker(p, 'apoio'))}
            </MapView>
          </View>
          <AppText variant="caption" muted>
            {route.data.attribution}
          </AppText>

          {route.data.routes.length > 1 ? (
            <View
              style={styles.options}
              accessibilityRole="radiogroup"
              accessibilityLabel="Caminhos encontrados"
              accessibilityHint="Escolha um caminho para ver no mapa e nas instruções"
            >
              {route.data.routes.map((r, i) => (
                <Button
                  key={i}
                  compact
                  variant={i === selected ? 'primary' : 'secondary'}
                  label={r.recommended ? 'Recomendada' : `Opção ${i + 1}`}
                  accessibilityLabel={`${r.recommended ? 'Rota recomendada' : `Opção ${i + 1}`}: ${routeSummary(r)}`}
                  accessibilityHint="Mostra este caminho"
                  accessibilityState={{ selected: i === selected }}
                  onPress={() => setSelected(i)}
                />
              ))}
            </View>
          ) : null}

          <Card>
            <AppText variant="subtitle" accessibilityRole="header">
              {current.recommended ? 'Rota recomendada' : `Opção ${selected + 1}`}
            </AppText>
            <AppText>{routeSummary(current)}.</AppText>
            {current.barriers.length ? (
              <AppText color={colors.danger}>
                ✗ Passa perto de: {current.barriers.map((b) => b.name).join(' · ')}
              </AppText>
            ) : null}
            {current.accessiblePlaces.length ? (
              <AppText color={colors.success}>
                ✓ Apoio no caminho: {current.accessiblePlaces.map((b) => b.name).join(' · ')}
              </AppText>
            ) : null}
          </Card>

          <Card>
            <AppText variant="subtitle" accessibilityRole="header">
              Passo a passo
            </AppText>
            {current.steps.map((s, i) => (
              <AppText key={i}>
                {i + 1}. {s.instruction}
              </AppText>
            ))}
          </Card>

          <AppText variant="caption" muted>
            {route.data.notice}
          </AppText>
          <Button
            label="Calcular de novo"
            variant="secondary"
            icon="refresh"
            loading={route.isPending}
            onPress={calculate}
            accessibilityHint="Usa sua localização atual"
          />
        </>
      ) : null}

      <Button
        label="Abrir no app de mapas"
        variant="ghost"
        icon="navigate"
        onPress={openExternal}
        accessibilityHint="Abre o Google Maps com o caminho a pé"
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  mapWrap: { height: 300, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1 },
  map: { flex: 1 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
})

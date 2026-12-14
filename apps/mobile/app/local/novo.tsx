import { useMutation, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import MapView from 'react-native-maps'
import {
  createPlaceSchema,
  PLACE_TYPE_LABELS,
  PLACE_TYPES,
  type PlaceType,
} from '@acessolivre/shared'
import { AppText } from '../../src/components/AppText'
import { Button } from '../../src/components/Button'
import { Chip } from '../../src/components/Chip'
import { Card, Screen } from '../../src/components/Screen'
import { TextField } from '../../src/components/TextField'
import { useUserLocation } from '../../src/hooks/useUserLocation'
import { api, RequestError } from '../../src/services/api'
import { useAuth } from '../../src/store/auth'
import { radius, spacing, useTheme } from '../../src/theme'
import { fieldErrors } from '../../src/utils/form'
import { ARAPIRACA } from '../../src/utils/geo'

export default function NewPlaceScreen() {
  const params = useLocalSearchParams<{ lat?: string; lng?: string }>()
  const { colors } = useTheme()
  const token = useAuth((s) => s.token)
  const hydrated = useAuth((s) => s.hydrated)
  const queryClient = useQueryClient()
  const location = useUserLocation()
  const [name, setName] = useState('')
  const [type, setType] = useState<PlaceType | undefined>()
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    params.lat && params.lng ? { lat: Number(params.lat), lng: Number(params.lng) } : null,
  )
  /** De onde veio a posição: centro do mapa principal, GPS ou ajuste no mini-mapa. */
  const [source, setSource] = useState<'mapa' | 'gps' | 'ajuste' | null>(coords ? 'mapa' : null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [scrollLocked, setScrollLocked] = useState(false)
  const miniMapRef = useRef<MapView>(null)
  // Só vale como ajuste quando a pessoa mexe no mini-mapa (o mapa também se move sozinho
  // ao abrir e ao usar o GPS).
  const touchedMap = useRef(false)
  const [initialCenter] = useState(() =>
    coords ? { latitude: coords.lat, longitude: coords.lng } : ARAPIRACA,
  )

  useEffect(() => {
    if (hydrated && !token) {
      // Depois de entrar, volta para este formulário com a mesma posição do mapa.
      const qs = params.lat && params.lng ? `?lat=${params.lat}&lng=${params.lng}` : ''
      router.replace({ pathname: '/login', params: { next: `/local/novo${qs}` } })
    }
  }, [hydrated, token, params.lat, params.lng])

  const save = useMutation({
    mutationFn: api.createPlace,
    onSuccess: (place) => {
      void queryClient.invalidateQueries({ queryKey: ['places'] })
      router.replace(`/local/${place.id}`)
    },
  })

  async function useMyLocation() {
    const c = await location.locate()
    if (c) {
      touchedMap.current = false
      setCoords({ lat: c.latitude, lng: c.longitude })
      setSource('gps')
      miniMapRef.current?.animateToRegion(
        { ...c, latitudeDelta: 0.003, longitudeDelta: 0.003 },
        400,
      )
    }
  }

  function submit() {
    const parsed = createPlaceSchema.safeParse({
      name,
      type,
      address: address || undefined,
      description: description || undefined,
      lat: coords?.lat,
      lng: coords?.lng,
    })
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error)
      if (!coords) errs.lat = 'Escolha a posição do local: use sua localização ou o centro do mapa.'
      setErrors(errs)
      return
    }
    setErrors({})
    save.mutate(parsed.data)
  }

  const apiError = save.error instanceof RequestError ? save.error.message : null

  return (
    <Screen scrollEnabled={!scrollLocked}>
      <AppText>Cadastre um lugar que ainda não está no mapa. Depois você já pode avaliar.</AppText>
      <TextField
        label="Nome do local"
        value={name}
        onChangeText={setName}
        error={errors.name}
        maxLength={120}
      />

      <View
        style={styles.gap}
        accessibilityRole="radiogroup"
        accessibilityLabel="Tipo de local"
        accessibilityHint="Escolha uma das opções"
      >
        <AppText variant="label">Tipo de local</AppText>
        <View style={styles.wrap}>
          {PLACE_TYPES.map((tp) => (
            <Chip
              key={tp}
              label={PLACE_TYPE_LABELS[tp]}
              selected={type === tp}
              onPress={() => setType(tp)}
            />
          ))}
        </View>
        {errors.type ? (
          <AppText variant="caption" color={colors.danger}>
            {errors.type}
          </AppText>
        ) : null}
      </View>

      <TextField
        label="Endereço (opcional)"
        value={address}
        onChangeText={setAddress}
        maxLength={200}
      />
      <TextField
        label="Descrição (opcional)"
        value={description}
        onChangeText={setDescription}
        multiline
        maxLength={500}
      />

      <Card>
        <AppText variant="label">Posição no mapa</AppText>
        <AppText variant="caption" muted>
          Arraste o mapa até o pino ficar em cima da entrada do local.
        </AppText>
        <View
          style={[styles.miniMap, { borderColor: colors.border }]}
          onTouchStart={() => {
            touchedMap.current = true
            setScrollLocked(true)
          }}
          onTouchEnd={() => setScrollLocked(false)}
          onTouchCancel={() => setScrollLocked(false)}
        >
          <MapView
            ref={miniMapRef}
            style={styles.flex}
            initialRegion={{ ...initialCenter, latitudeDelta: 0.004, longitudeDelta: 0.004 }}
            onRegionChangeComplete={(r) => {
              if (!touchedMap.current) return
              setCoords({ lat: r.latitude, lng: r.longitude })
              setSource('ajuste')
            }}
            toolbarEnabled={false}
            showsPointsOfInterests={false}
            accessibilityLabel="Mapa para ajustar a posição do local"
            accessibilityHint="Arraste para mover. Com leitor de tela, use o botão Usar minha localização"
          />
          <View style={styles.pin} pointerEvents="none">
            <Ionicons name="location" size={44} color={colors.primary} accessible={false} />
          </View>
        </View>
        <AppText variant="caption" muted accessibilityLiveRegion="polite">
          {source === 'ajuste'
            ? 'Posição ajustada no mapa.'
            : source === 'gps'
              ? 'Usando sua localização atual. Arraste o mapa se precisar ajustar.'
              : source === 'mapa'
                ? 'Usando o centro do mapa. Se você está no local, use sua localização para mais precisão.'
                : 'Nenhuma posição escolhida ainda.'}
        </AppText>
        <Button
          variant="secondary"
          icon="locate"
          label="Usar minha localização"
          loading={location.loading}
          onPress={useMyLocation}
        />
        {location.error ? (
          <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
            {location.error}
          </AppText>
        ) : null}
        {errors.lat ? (
          <AppText variant="caption" color={colors.danger}>
            {errors.lat}
          </AppText>
        ) : null}
      </Card>

      {apiError ? (
        <AppText color={colors.danger} accessibilityLiveRegion="assertive">
          {apiError}
        </AppText>
      ) : null}
      <Button label="Cadastrar local" icon="checkmark" loading={save.isPending} onPress={submit} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  gap: { gap: spacing.xs },
  flex: { flex: 1 },
  miniMap: { height: 240, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1 },
  // A ponta do ícone "location" fica embaixo: sobe meio ícone para a ponta marcar o centro.
  pin: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -22,
    marginTop: -44,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
})

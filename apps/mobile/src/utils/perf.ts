import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { PlaceSummary } from '@acessolivre/shared'

/**
 * Medição do RNF03 ("carregar o mapa em até 3 segundos"). O relógio começa quando o
 * JavaScript do app começa a rodar (este módulo é importado pelo layout raiz) e para
 * quando o mapa está pronto E os locais da área chegaram da API. A última medição
 * aparece no Perfil, para testar em celulares de verdade.
 */
export const APP_START = Date.now()
export const MAP_BUDGET_MS = 3000

interface PerfState {
  lastMapLoadMs: number | null
  measuredAt: string | null
  record: (ms: number) => void
}

export const usePerf = create<PerfState>()(
  persist(
    (set) => ({
      lastMapLoadMs: null,
      measuredAt: null,
      record: (ms) => set({ lastMapLoadMs: ms, measuredAt: new Date().toISOString() }),
    }),
    {
      name: 'acessolivre-perf',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ record: _r, ...rest }) => rest,
    },
  ),
)

let reported = false

/** Registra o tempo até o mapa ficar pronto, uma vez por abertura do app. */
export function reportMapLoaded(now = Date.now()): number | null {
  if (reported) return null
  reported = true
  const ms = now - APP_START
  usePerf.getState().record(ms)
  if (__DEV__) {
    console.log(`[RNF03] mapa pronto em ${ms} ms (meta: até ${MAP_BUDGET_MS} ms)`)
  }
  return ms
}

/** Só para testes. */
export function resetMapLoadReport() {
  reported = false
}

/**
 * Últimos locais mostrados no mapa, guardados no aparelho. Na próxima abertura os
 * marcadores aparecem na hora, enquanto a lista atualizada chega da API.
 */
const CACHE_KEY = 'acessolivre-places-cache'
const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export async function loadCachedPlaces(): Promise<PlaceSummary[]> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const { savedAt, places } = JSON.parse(raw) as { savedAt: number; places: PlaceSummary[] }
    return Date.now() - savedAt < CACHE_MAX_AGE_MS && Array.isArray(places) ? places : []
  } catch {
    return []
  }
}

export async function saveCachedPlaces(places: PlaceSummary[]) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), places }))
  } catch {
    // Cache é só um atalho: se falhar, o mapa continua buscando na API.
  }
}

import { bboxFromRegion } from '../utils/geo'
import { APP_START, reportMapLoaded, resetMapLoadReport, usePerf } from '../utils/perf'

describe('desempenho do mapa (RNF03)', () => {
  const region = {
    latitude: -9.7525,
    longitude: -36.6611,
    latitudeDelta: 0.03,
    longitudeDelta: 0.03,
  }

  it('pequenos arrastos geram a mesma área de busca, aproveitando o cache', () => {
    const a = bboxFromRegion(region)
    const b = bboxFromRegion({
      ...region,
      latitude: region.latitude + 0.0005,
      longitude: region.longitude - 0.0005,
    })
    expect(b).toBe(a)
  })

  it('a área de busca cobre a tela com folga', () => {
    const [minLng, minLat, maxLng, maxLat] = bboxFromRegion(region)
      .split(',')
      .map(Number) as number[]
    expect(minLng).toBeLessThanOrEqual(region.longitude - region.longitudeDelta / 2)
    expect(maxLng).toBeGreaterThanOrEqual(region.longitude + region.longitudeDelta / 2)
    expect(minLat).toBeLessThanOrEqual(region.latitude - region.latitudeDelta / 2)
    expect(maxLat).toBeGreaterThanOrEqual(region.latitude + region.latitudeDelta / 2)
    expect(maxLng - minLng).toBeLessThan(region.longitudeDelta * 2.5)
  })

  it('registra o tempo até o mapa ficar pronto só uma vez por abertura', () => {
    resetMapLoadReport()
    expect(reportMapLoaded(APP_START + 1800)).toBe(1800)
    expect(reportMapLoaded(APP_START + 5000)).toBeNull()
    expect(usePerf.getState().lastMapLoadMs).toBe(1800)
  })
})

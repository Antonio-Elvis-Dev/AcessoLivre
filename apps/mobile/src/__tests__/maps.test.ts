import { mapLinks } from '../utils/maps'

const target = { lat: -9.75, lng: -36.66, name: 'Praça Marques' }

describe('mapLinks', () => {
  it('usa geo: no Android, para abrir o app de mapas que a pessoa preferir', () => {
    expect(mapLinks(target, { os: 'android' }).native).toBe(
      'geo:-9.75,-36.66?q=-9.75,-36.66(Pra%C3%A7a%20Marques)',
    )
  })

  it('usa o Mapas da Apple no iOS, com caminho a pé na rota', () => {
    expect(mapLinks(target, { os: 'ios', walking: true }).native).toBe(
      'https://maps.apple.com/?daddr=-9.75,-36.66&dirflg=w',
    )
  })

  it('tem o OpenStreetMap no navegador como reserva', () => {
    expect(mapLinks(target, { os: 'android' }).web).toContain('openstreetmap.org/?mlat=-9.75')
  })
})

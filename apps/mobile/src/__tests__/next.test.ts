import { safeNext } from '../utils/next'

describe('safeNext', () => {
  it('aceita caminhos internos do app', () => {
    expect(safeNext('/avaliar/123')).toBe('/avaliar/123')
    expect(safeNext(['/local/novo?lat=1&lng=2'])).toBe('/local/novo?lat=1&lng=2')
  })

  it('recusa endereços externos ou vazios', () => {
    expect(safeNext(undefined)).toBeNull()
    expect(safeNext('')).toBeNull()
    expect(safeNext('https://exemplo.org')).toBeNull()
    expect(safeNext('//exemplo.org')).toBeNull()
    expect(safeNext('avaliar/123')).toBeNull()
  })
})

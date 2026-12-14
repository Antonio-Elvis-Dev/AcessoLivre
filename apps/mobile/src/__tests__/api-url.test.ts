import { resolveBaseUrl, resolvePhotoUrl } from '../services/api'

describe('resolveBaseUrl', () => {
  it('usa o IP do Metro quando não há .env', () => {
    expect(resolveBaseUrl(undefined, '192.168.1.20:8081')).toBe('http://192.168.1.20:3333')
  })

  it('respeita um IP de rede definido no .env', () => {
    expect(resolveBaseUrl('http://192.168.1.50:4000/', '192.168.1.20:8081')).toBe(
      'http://192.168.1.50:4000',
    )
  })

  it('troca 10.0.2.2 e localhost pelo IP do Metro, mantendo a porta', () => {
    expect(resolveBaseUrl('http://10.0.2.2:3333', '192.168.1.20:8081')).toBe(
      'http://192.168.1.20:3333',
    )
    expect(resolveBaseUrl('http://localhost:4000', '192.168.1.20:8081')).toBe(
      'http://192.168.1.20:4000',
    )
  })

  it('mantém o .env quando o Metro também é local', () => {
    expect(resolveBaseUrl('http://10.0.2.2:3333', 'localhost:8081')).toBe('http://10.0.2.2:3333')
  })

  it('cai em localhost sem .env e sem Metro', () => {
    expect(resolveBaseUrl(undefined, undefined)).toBe('http://localhost:3333')
  })
})

describe('resolvePhotoUrl', () => {
  const base = 'http://192.168.1.20:3333'

  it('completa a URL relativa com o endereço da API', () => {
    expect(resolvePhotoUrl('/uploads/a.jpg', base)).toBe(`${base}/uploads/a.jpg`)
  })

  it('troca um PUBLIC_URL velho ou local pelo endereço atual da API', () => {
    expect(resolvePhotoUrl('http://10.154.160.1:3333/uploads/a.jpg', base)).toBe(
      `${base}/uploads/a.jpg`,
    )
    expect(resolvePhotoUrl('http://localhost:3333/uploads/a.jpg', base)).toBe(
      `${base}/uploads/a.jpg`,
    )
  })

  it('mantém fotos servidas por outro endereço (ex.: um CDN)', () => {
    expect(resolvePhotoUrl('https://cdn.exemplo.org/fotos/a.jpg', base)).toBe(
      'https://cdn.exemplo.org/fotos/a.jpg',
    )
  })
})

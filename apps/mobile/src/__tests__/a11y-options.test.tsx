import { act, render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { AppText } from '../components/AppText'
import { CategoryBar } from '../components/CategoryBar'
import { EmptyState } from '../components/States'
import { Emblema, FaixaCordel } from '../components/Xilogravura'
import { useSettings } from '../store/settings'
import { defaultPalette, highContrastPalette, type Palette } from '../theme/colors'

/** Contraste WCAG 2.x entre duas cores #RRGGBB. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe.each([
  ['padrão', defaultPalette],
  ['alto contraste', highContrastPalette],
] as [string, Palette][])('paleta %s (WCAG 2.2 AA, 1.4.3 e 1.4.11)', (_name, p) => {
  it('texto tem contraste mínimo de 4,5:1', () => {
    for (const bg of [p.background, p.surface, p.surfaceAlt]) {
      expect(contrast(p.text, bg)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(p.textMuted, bg)).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast(p.onPrimary, p.primary)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(p.primary, p.surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(p.danger, p.surface)).toBeGreaterThanOrEqual(4.5)
  })

  it('selos têm texto legível e se destacam do fundo', () => {
    for (const color of Object.values(p.seal)) {
      expect(contrast(p.onSeal, color)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(color, p.background)).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('opções de acessibilidade do perfil', () => {
  afterEach(() => act(() => useSettings.getState().set({ dyslexicFont: false, pictograms: true })))

  it('fonte para dislexia troca a família da fonte', async () => {
    await act(() => useSettings.getState().set({ dyslexicFont: true }))
    await render(<AppText variant="title">Mapa</AppText>)
    const style = StyleSheet.flatten(screen.getByText('Mapa').props.style)
    expect(style.fontFamily).toBe('OpenDyslexic-Bold')
  })

  it('sem a opção, usa a fonte do sistema', async () => {
    await render(<AppText>Mapa</AppText>)
    const style = StyleSheet.flatten(screen.getByText('Mapa').props.style)
    expect(style.fontFamily).toBeUndefined()
  })

  it('pictogramas aparecem só quando ligados e não mudam o texto lido', async () => {
    const view = await render(
      <CategoryBar slug="mobilidade" name="Mobilidade" approval={0.8} answers={10} />,
    )
    expect(view.toJSON()).toBeTruthy()
    const withIcon = JSON.stringify(view.toJSON())
    expect(screen.getByLabelText('Mobilidade: 80% de aprovação, 10 respostas')).toBeTruthy()

    await act(() => useSettings.getState().set({ pictograms: false }))
    await view.rerender(
      <CategoryBar slug="mobilidade" name="Mobilidade" approval={0.8} answers={10} />,
    )
    expect(JSON.stringify(view.toJSON()).length).toBeLessThan(withIcon.length)
    expect(screen.getByLabelText('Mobilidade: 80% de aprovação, 10 respostas')).toBeTruthy()
  })
})

describe('identidade em xilogravura', () => {
  it('ilustrações são decorativas e ficam fora do leitor de tela', async () => {
    const view = await render(
      <>
        <Emblema />
        <FaixaCordel />
        <EmptyState message="Nenhum local encontrado nesta área." />
      </>,
    )
    expect(screen.getByText('Nenhum local encontrado nesta área.')).toBeTruthy()
    expect(screen.queryAllByRole('image')).toHaveLength(0)
    const hidden = JSON.stringify(view.toJSON()).match(
      /"importantForAccessibility":"no-hide-descendants"/g,
    )
    expect(hidden?.length).toBeGreaterThanOrEqual(3)
  })
})

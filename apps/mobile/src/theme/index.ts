import { useMemo } from 'react'
import { useSettings } from '../store/settings'
import { defaultPalette, highContrastPalette, type Palette } from './colors'

/** Área mínima de toque. A WCAG pede 44 px; usamos 48 para dar folga a quem tem tremor. */
export const TOUCH_MIN = 48

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const

export interface Theme {
  colors: Palette
  highContrast: boolean
  /** Multiplicador extra de fonte escolhido no app (além do tamanho do sistema). */
  fontScale: number
  font: (size: number) => number
  /** Família da fonte, ou undefined para a fonte do sistema. */
  fontFamily: (weight?: 'regular' | 'bold') => string | undefined
  /** Estilo de texto em negrito: OpenDyslexic-Bold ou o peso pedido na fonte do sistema. */
  boldFont: (weight?: '600' | '700') => { fontFamily?: string; fontWeight?: '600' | '700' }
  dyslexicFont: boolean
  pictograms: boolean
}

/** Nomes registrados no useFonts do layout raiz (app/_layout.tsx). */
export const FONT_FILES = {
  OpenDyslexic: require('../../assets/fonts/OpenDyslexic-Regular.ttf'),
  'OpenDyslexic-Bold': require('../../assets/fonts/OpenDyslexic-Bold.ttf'),
}

export function useTheme(): Theme {
  const highContrast = useSettings((s) => s.highContrast)
  const largeText = useSettings((s) => s.largeText)
  const dyslexicFont = useSettings((s) => s.dyslexicFont)
  const pictograms = useSettings((s) => s.pictograms)
  return useMemo(() => {
    const fontScale = largeText ? 1.25 : 1
    return {
      colors: highContrast ? highContrastPalette : defaultPalette,
      highContrast,
      fontScale,
      font: (size: number) => Math.round(size * fontScale),
      fontFamily: (weight: 'regular' | 'bold' = 'regular') =>
        dyslexicFont ? (weight === 'bold' ? 'OpenDyslexic-Bold' : 'OpenDyslexic') : undefined,
      // Fontes personalizadas no Android não combinam com fontWeight: usamos o arquivo Bold.
      boldFont: (weight: '600' | '700' = '700') =>
        dyslexicFont ? { fontFamily: 'OpenDyslexic-Bold' } : { fontWeight: weight },
      dyslexicFont,
      pictograms,
    }
  }, [highContrast, largeText, dyslexicFont, pictograms])
}

export type { Palette }

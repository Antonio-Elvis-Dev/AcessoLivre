import { Image, StyleSheet, View } from 'react-native'
import { useTheme } from '../theme'

/**
 * Identidade nordestina (README, seção 12): ilustrações em estilo xilogravura e
 * faixas de cordel. As imagens são decorativas, ficam escondidas do leitor de tela
 * e, no alto contraste, viram traço único na cor do tema (via tintColor), para não
 * atrapalhar a leitura. Os arquivos são gerados por scripts/xilogravura.
 */
const EMBLEMA = require('../../assets/images/emblema.png')
const EMBLEMA_MONO = require('../../assets/images/emblema-mono.png')
const SERTAO = require('../../assets/images/sertao.png')
const CORDEL = require('../../assets/images/cordel.png')

const decorative = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const

/** Sol do sertão, mandacarus e o pino do mapa com o símbolo de acessibilidade. */
export function Emblema({ size = 120 }: { size?: number }) {
  const { colors, highContrast } = useTheme()
  return (
    <View {...decorative} style={styles.center}>
      <Image
        source={highContrast ? EMBLEMA_MONO : EMBLEMA}
        style={[{ width: size, height: size }, highContrast ? { tintColor: colors.primary } : null]}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  )
}

/** Paisagem do sertão em traço de xilogravura, para estados vazios. */
export function Sertao({ width = 200 }: { width?: number }) {
  const { colors } = useTheme()
  return (
    <View {...decorative} style={styles.center}>
      <Image
        source={SERTAO}
        style={{ width, height: width * 0.625, tintColor: colors.primary }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  )
}

/** Faixa de bandeirinhas de cordel, para separar seções. */
export function FaixaCordel() {
  const { colors } = useTheme()
  return (
    <View {...decorative} style={styles.strip}>
      <Image
        source={CORDEL}
        style={[styles.stripImage, { tintColor: colors.primary }]}
        resizeMode="repeat"
        accessibilityIgnoresInvertColors
      />
    </View>
  )
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  strip: { height: 18, overflow: 'hidden' },
  stripImage: { width: '100%', height: 18 },
})

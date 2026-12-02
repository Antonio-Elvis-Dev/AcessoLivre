import { MaterialCommunityIcons } from '@expo/vector-icons'
import { StyleSheet, View } from 'react-native'
import type { AnswerValue, CategorySlug } from '@acessolivre/shared'
import { radius, useTheme } from '../theme'

type IconName = keyof typeof MaterialCommunityIcons.glyphMap

/**
 * Pictogramas de apoio (RNF04, WCAG 2.2 AA). Ajudam pessoas com deficiência
 * intelectual, com pouca alfabetização ou que leem devagar a reconhecer cada
 * categoria e resposta sem depender só do texto. Sempre aparecem JUNTO do texto,
 * nunca no lugar dele, e ficam escondidos do leitor de tela (o texto já é lido).
 */
export const CATEGORY_PICTOGRAMS: Record<CategorySlug, IconName> = {
  mobilidade: 'wheelchair-accessibility',
  visual: 'eye',
  auditiva: 'ear-hearing',
  comunicacao_cognicao: 'head-lightbulb',
  servicos: 'hand-heart',
}

export const ANSWER_PICTOGRAMS: Record<AnswerValue, IconName> = {
  sim: 'thumb-up',
  nao: 'thumb-down',
  nao_sei: 'help',
}

export function Pictogram({
  name,
  size = 28,
  color,
  framed = true,
  force = false,
}: {
  name: IconName
  size?: number
  color?: string
  /** Moldura quadrada, como nos pictogramas de comunicação alternativa. */
  framed?: boolean
  /** Mostra mesmo com a opção "Pictogramas" desligada. */
  force?: boolean
}) {
  const { colors, pictograms } = useTheme()
  if (!pictograms && !force) return null
  const icon = (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={color ?? colors.text}
      accessible={false}
      importantForAccessibility="no"
    />
  )
  if (!framed) return icon
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        styles.frame,
        {
          borderColor: color ?? colors.text,
          backgroundColor: colors.surface,
          width: size + 16,
          height: size + 16,
        },
      ]}
    >
      {icon}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: 2,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

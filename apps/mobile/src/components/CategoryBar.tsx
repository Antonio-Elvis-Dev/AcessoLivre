import { StyleSheet, View } from 'react-native'
import { formatApproval, sealLevel, type CategorySlug } from '@acessolivre/shared'
import { radius, spacing, useTheme } from '../theme'
import { AppText } from './AppText'
import { CATEGORY_PICTOGRAMS, Pictogram } from './Pictogram'

/** Barra de aprovação de uma categoria, com o percentual escrito ao lado. */
export function CategoryBar({
  slug,
  name,
  approval,
  answers,
}: {
  slug?: CategorySlug
  name: string
  approval: number | null
  answers: number
}) {
  const { colors } = useTheme()
  const level = approval === null ? 'poucas_avaliacoes' : sealLevel(approval, Infinity)
  const color = colors.seal[level]
  const text = approval === null ? 'sem respostas' : formatApproval(approval)
  return (
    <View
      accessible
      accessibilityHint="Percentual de respostas Sim nesta categoria"
      accessibilityLabel={`${name}: ${approval === null ? 'ainda sem respostas' : `${text} de aprovação, ${answers} respostas`}`}
      style={styles.wrap}
    >
      <View style={styles.header}>
        <View style={styles.title}>
          {slug ? <Pictogram name={CATEGORY_PICTOGRAMS[slug]} framed={false} size={24} /> : null}
          <AppText variant="label">{name}</AppText>
        </View>
        <AppText variant="label" muted={approval === null}>
          {text}
        </AppText>
      </View>
      <View
        style={[styles.track, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
      >
        {approval !== null ? (
          <View
            style={[
              styles.fill,
              { width: `${Math.max(4, approval * 100)}%`, backgroundColor: color },
            ]}
          />
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 1 },
  track: { height: 12, borderRadius: radius.pill, overflow: 'hidden', borderWidth: 1 },
  fill: { height: '100%' },
})

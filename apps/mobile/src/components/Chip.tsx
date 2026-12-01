import { Pressable, StyleSheet, View } from 'react-native'
import { radius, spacing, TOUCH_MIN, useTheme } from '../theme'
import { AppText } from './AppText'
import { Pictogram } from './Pictogram'

/** Filtro liga/desliga. Anuncia "selecionado" ao leitor de tela. */
export function Chip({
  label,
  selected,
  onPress,
  accessibilityHint,
  pictogram,
}: {
  label: string
  /** Pictograma de apoio (aparece só com a opção "Pictogramas" ligada). */
  pictogram?: React.ComponentProps<typeof Pictogram>['name']
  selected: boolean
  onPress: () => void
  accessibilityHint?: string
}) {
  const { colors } = useTheme()
  return (
    <Pressable
      accessibilityRole="togglebutton"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.content}>
        {pictogram ? (
          <Pictogram
            name={pictogram}
            framed={false}
            size={22}
            color={selected ? colors.onPrimary : colors.text}
          />
        ) : null}
        <AppText variant="label" color={selected ? colors.onPrimary : colors.text}>
          {selected ? '✓ ' : ''}
          {label}
        </AppText>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    minHeight: TOUCH_MIN,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
})

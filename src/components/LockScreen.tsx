import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAppState } from '../lib/AppState'
import { PrimaryButton } from './ui'

export default function LockScreen({ onEnter }: { onEnter: () => void }) {
  const { colors } = useAppState()
  const insets = useSafeAreaInsets()

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.brand}>
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>0</Text>
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Counter</Text>
          <Text style={[styles.body, { color: colors.mutedForeground }]}>
            Nothing is shown until you enter. Your count, timer and laps stay hidden on this screen.
          </Text>
        </View>

        <PrimaryButton colors={colors} title="Enter counter" icon="arrow-forward" height={56} textSize={18} onPress={onEnter} />

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          Sessions are saved on this device only when you exit.
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: 40,
  },
  brand: {
    alignItems: 'center',
    gap: 14,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 30,
    fontWeight: '800',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  body: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 21,
  },
  note: {
    textAlign: 'center',
    fontSize: 12,
  },
})

import { Alert, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAppState } from '../lib/AppState'
import { showLockHelp } from '../lib/focusMode'
import { isDndAccessGranted, isDndAvailable, openDndAccessSettings } from '../modules/counterDnd'
import type { Settings } from '../types/counter'
import { Card, IconButton, Toggle } from './ui'

const STEP_OPTIONS = [1, 5, 10]
const PRIVACY_POLICY_URL = 'https://eigenworksai.github.io/counter/privacy.html'

export default function SettingsScreen() {
  const { settings, colors, updateSettings } = useAppState()
  const router = useRouter()
  const insets = useSafeAreaInsets()

  const patch = (partial: Partial<Settings>) => updateSettings({ ...settings, ...partial })

  const openAndroidDndSettings = async () => {
    if (await isDndAccessGranted()) {
      await openDndAccessSettings()
      return
    }
    Alert.alert(
      'Silence notifications',
      'Focus mode can turn on Do Not Disturb while you count, so notifications never interrupt you. Grant Counter access on the next screen to enable it.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'How to lock the screen', onPress: showLockHelp },
        { text: 'Open settings', onPress: () => void openDndAccessSettings() },
      ]
    )
  }

  const handleSilenceNotifications = () => {
    if (Platform.OS === 'android' && isDndAvailable()) {
      void openAndroidDndSettings()
      return
    }
    Alert.alert(
      'Silence notifications',
      'iOS does not allow apps to control Focus. Turn on a Focus mode before counting to silence notifications, or use Guided Access to lock the screen.',
      [
        { text: 'How to lock the screen', onPress: showLockHelp },
        { text: 'OK' },
      ]
    )
  }

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
        },
      ]}
    >
      <View style={styles.header}>
        <IconButton colors={colors} icon="chevron-back" label="Back to counter" onPress={() => router.back()} />
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <Card colors={colors}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Count step</Text>
          <View style={styles.stepRow}>
            {STEP_OPTIONS.map((step) => {
              const selected = settings.step === step
              return (
                <Pressable
                  key={step}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => patch({ step })}
                  style={({ pressed }) => [
                    styles.stepButton,
                    {
                      backgroundColor: selected ? colors.primary : colors.background,
                      borderColor: selected ? colors.primary : colors.border,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepText,
                      { color: selected ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    +{step}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </Card>

        <Card colors={colors}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Start value</Text>
          <View style={styles.startRow}>
            <IconButton
              colors={colors}
              icon="remove"
              label="Decrease start value"
              onPress={() => patch({ startValue: settings.startValue - 1 })}
              size={48}
              iconSize={24}
            />
            <Text style={[styles.startValue, { color: colors.foreground }]}>{settings.startValue}</Text>
            <IconButton
              colors={colors}
              icon="add"
              label="Increase start value"
              onPress={() => patch({ startValue: settings.startValue + 1 })}
              size={48}
              iconSize={24}
            />
          </View>
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            Applies to the next session; the current count is not changed.
          </Text>
        </Card>

        <Card colors={colors} style={styles.toggleCard}>
          <Toggle colors={colors} label="Show timer" value={settings.timerVisible} onValueChange={(value) => patch({ timerVisible: value })} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Toggle colors={colors} label="Tick sound" value={settings.sound} onValueChange={(value) => patch({ sound: value })} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Toggle colors={colors} label="Vibration" value={settings.haptics} onValueChange={(value) => patch({ haptics: value })} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Toggle
            colors={colors}
            label="Dark mode"
            value={settings.theme === 'dark'}
            onValueChange={(value) => patch({ theme: value ? 'dark' : 'light' })}
          />
        </Card>

        <Card colors={colors} style={styles.notifyCard}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Silence notifications"
            onPress={handleSilenceNotifications}
            style={({ pressed }) => [styles.linkRow, { opacity: pressed ? 0.75 : 1 }]}
          >
            <Text style={[styles.linkText, { color: colors.foreground }]}>Silence notifications</Text>
            <Ionicons name="notifications-off-outline" size={20} color={colors.mutedForeground} />
          </Pressable>
          <Text style={[styles.notifyHint, { color: colors.mutedForeground }]}>
            Focus mode can silence notifications on Android. Tap to manage Do Not Disturb access or learn how to lock
            the screen.
          </Text>
        </Card>

        <Card colors={colors} style={styles.linkCard}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Privacy policy"
            onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
            style={({ pressed }) => [styles.linkRow, { opacity: pressed ? 0.75 : 1 }]}
          >
            <Text style={[styles.linkText, { color: colors.foreground }]}>Privacy policy</Text>
            <Ionicons name="open-outline" size={20} color={colors.mutedForeground} />
          </Pressable>
        </Card>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    gap: 20,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stepButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  startRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  startValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  hint: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 17,
  },
  toggleCard: {
    paddingHorizontal: 0,
    paddingVertical: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  linkCard: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    overflow: 'hidden',
  },
  notifyCard: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    overflow: 'hidden',
  },
  notifyHint: {
    fontSize: 12,
    lineHeight: 17,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  linkText: {
    fontSize: 16,
    fontWeight: '500',
  },
})

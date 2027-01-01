import { useEffect, useRef, useState } from 'react'
import { Animated, BackHandler, FlatList, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useAppState } from '../lib/AppState'
import { isFocusModeActive, releaseFocusMode } from '../lib/focusMode'
import { formatClock, formatDuration, useCounterSession } from '../hooks/useCounterSession'
import type { Lap } from '../types/counter'
import { Card, IconButton, PrimaryButton } from './ui'

const ARM_WINDOW_MS = 3000

export default function CounterScreen() {
  const { settings, colors, refreshSessions, addSession } = useAppState()
  const session = useCounterSession(settings)
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [resetArmed, setResetArmed] = useState(false)
  const [focused] = useState(() => isFocusModeActive())
  const armTimeout = useRef<number | null>(null)
  const [countScale] = useState(() => new Animated.Value(1))

  useEffect(() => {
    return () => {
      void releaseFocusMode()
    }
  }, [])

  useEffect(() => {
    if (!focused) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true)
    return () => subscription.remove()
  }, [focused])

  useEffect(() => {
    if (!resetArmed) return
    armTimeout.current = setTimeout(() => setResetArmed(false), ARM_WINDOW_MS)
    return () => {
      if (armTimeout.current) clearTimeout(armTimeout.current)
    }
  }, [resetArmed])

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(countScale, { toValue: 1.06, duration: 80, useNativeDriver: true }),
      Animated.timing(countScale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ])
    animation.start()
    return () => animation.stop()
  }, [session.count, countScale])

  const handleCount = (direction: 1 | -1) => {
    if (direction === 1) session.increment()
    else session.decrement()
  }

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true)
      session.haptic(20)
      return
    }
    setResetArmed(false)
    session.resetCount()
  }

  const handleOpenHistory = () => {
    void refreshSessions()
    router.push('/history')
  }

  const handleOpenSettings = () => {
    router.push('/settings')
  }

  const handleExit = () => {
    const ended = session.endAndSave()
    addSession(ended)
    router.replace('/')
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
        <IconButton colors={colors} icon="time-outline" label="Session history" onPress={handleOpenHistory} />
        <View style={styles.headerRight}>
          <IconButton colors={colors} icon="settings-outline" label="Settings" onPress={handleOpenSettings} />
          <IconButton colors={colors} icon="log-out-outline" label="Exit and lock" onPress={handleExit} destructive />
        </View>
      </View>

      {settings.timerVisible ? (
        <Card colors={colors} style={styles.timerCard}>
          <View style={styles.timerLeft}>
            <Ionicons
              name="timer-outline"
              size={22}
              color={session.timerRunning ? colors.primary : colors.mutedForeground}
            />
            <Text style={[styles.timerText, { color: colors.foreground }]}>{formatDuration(session.elapsedMs)}</Text>
          </View>
          <View style={styles.timerControls}>
            <IconButton
              colors={colors}
              icon={session.timerRunning ? 'pause' : 'play'}
              label={session.timerRunning ? 'Pause timer' : 'Start timer'}
              onPress={session.timerRunning ? session.timerPause : session.timerStart}
            />
            <IconButton
              colors={colors}
              icon="refresh-outline"
              label="Reset timer"
              onPress={session.timerReset}
              disabled={!session.timerRunning && session.elapsedMs === 0}
            />
          </View>
        </Card>
      ) : null}

      {session.laps.length > 0 ? (
        <Card colors={colors} style={styles.lapsCard}>
          <FlatList
            data={[...session.laps].reverse()}
            keyExtractor={(item: Lap) => String(item.n)}
            style={styles.lapsList}
            renderItem={({ item }) => (
              <View style={[styles.lapRow, { borderColor: colors.border }]}>
                <Text style={[styles.lapIndex, { color: colors.mutedForeground }]}>#{item.n}</Text>
                <Text style={[styles.lapCount, { color: colors.foreground }]}>{item.countAt}</Text>
                <Text style={[styles.lapMeta, { color: colors.mutedForeground }]}>
                  {formatDuration(item.elapsedMs)} · {formatClock(item.at)}
                </Text>
                <IconButton
                  colors={colors}
                  icon="trash-outline"
                  label={`Delete lap ${item.n}`}
                  onPress={() => session.deleteLap(item.n)}
                  size={36}
                  iconSize={18}
                />
              </View>
            )}
          />
        </Card>
      ) : null}

      <View style={styles.main}>
        <Animated.Text
          style={[styles.count, { color: colors.foreground, transform: [{ scale: countScale }] }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {session.count}
        </Animated.Text>

        <View style={styles.controlRow}>
          <IconButton
            colors={colors}
            icon="remove"
            label={`Decrease by ${settings.step}`}
            onPress={() => handleCount(-1)}
            size={64}
            iconSize={30}
          />
          <IconButton
            colors={colors}
            icon="refresh-outline"
            label={resetArmed ? 'Tap again to confirm reset' : 'Reset count'}
            onPress={handleReset}
            destructive={resetArmed}
            size={56}
            iconSize={24}
          />
          <IconButton colors={colors} icon="flag-outline" label="Save lap" onPress={session.lap} size={64} iconSize={30} />
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          colors={colors}
          title="Count"
          icon="add"
          height={104}
          iconSize={36}
          textSize={24}
          onPress={() => handleCount(1)}
        />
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
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  timerCard: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerText: {
    fontSize: 28,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  timerControls: {
    flexDirection: 'row',
    gap: 8,
  },
  lapsCard: {
    marginTop: 12,
    padding: 0,
    overflow: 'hidden',
    maxHeight: 176,
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
  lapsList: {
    width: '100%',
  },
  lapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  lapIndex: {
    width: 38,
    fontSize: 14,
    fontWeight: '700',
  },
  lapCount: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  lapMeta: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  main: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
  },
  count: {
    fontSize: 112,
    lineHeight: 122,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
  },
  footer: {
    marginTop: 10,
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
})

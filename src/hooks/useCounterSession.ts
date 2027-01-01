import { useCallback, useEffect, useRef, useState } from 'react'
import * as Haptics from 'expo-haptics'
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio'
import type { Lap, Session, Settings } from '../types/counter'
import tickSource from '../assets/tick.wav'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function useCounterSession(settings: Settings) {
  const [count, setCount] = useState(settings.startValue)
  const [laps, setLaps] = useState<Lap[]>([])
  const startedAtRef = useRef<number>(0)
  const [accumulatedMs, setAccumulatedMs] = useState(0)
  const [runningSince, setRunningSince] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const player = useAudioPlayer(tickSource)

  useEffect(() => {
    startedAtRef.current = Date.now()
  }, [])

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true })
  }, [])

  const timerRunning = runningSince !== null
  const elapsedMs = accumulatedMs + (runningSince !== null ? now - runningSince : 0)

  useEffect(() => {
    if (runningSince === null) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [runningSince])

  const haptic = useCallback(
    (pattern: number | number[] = 12) => {
      if (!settings.haptics) return
      if (Array.isArray(pattern)) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        return
      }
      if (pattern >= 20) {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        return
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    },
    [settings.haptics]
  )

  const tickSound = useCallback(() => {
    if (!settings.sound) return
    try {
      player.seekTo(0)
      player.play()
    } catch {
      // audio unavailable
    }
  }, [settings.sound, player])

  const increment = useCallback(() => {
    setCount((current) => current + settings.step)
    haptic(12)
    tickSound()
  }, [settings.step, haptic, tickSound])

  const decrement = useCallback(() => {
    setCount((current) => current - settings.step)
    haptic(12)
    tickSound()
  }, [settings.step, haptic, tickSound])

  const lap = useCallback(() => {
    setLaps((previous) => [
      ...previous,
      { n: previous.length + 1, countAt: count, elapsedMs, at: Date.now() },
    ])
    haptic([20, 40, 20])
  }, [count, elapsedMs, haptic])

  const deleteLap = useCallback((n: number) => {
    setLaps((previous) => previous.filter((item) => item.n !== n))
  }, [])

  const resetCount = useCallback(() => {
    setCount(settings.startValue)
    haptic([30, 50, 30])
  }, [settings.startValue, haptic])

  const timerStart = useCallback(() => {
    if (runningSince === null) {
      const time = Date.now()
      setRunningSince(time)
      setNow(time)
    }
  }, [runningSince])

  const timerPause = useCallback(() => {
    if (runningSince !== null) {
      setAccumulatedMs((current) => current + Date.now() - runningSince)
      setRunningSince(null)
    }
  }, [runningSince])

  const timerReset = useCallback(() => {
    setRunningSince(null)
    setAccumulatedMs(0)
    setNow(Date.now())
  }, [])

  const snapshot = useCallback((): Session => {
    const total = accumulatedMs + (runningSince !== null ? Date.now() - runningSince : 0)
    return {
      id: `${startedAtRef.current}-${Math.random().toString(36).slice(2, 8)}`,
      startedAt: startedAtRef.current,
      endedAt: Date.now(),
      finalCount: count,
      startValue: settings.startValue,
      step: settings.step,
      timerTotalMs: total,
      laps,
    }
  }, [accumulatedMs, runningSince, count, settings.startValue, settings.step, laps])

  const endAndSave = useCallback((): Session => {
    const session = snapshot()
    setCount(settings.startValue)
    setLaps([])
    setAccumulatedMs(0)
    setRunningSince(null)
    startedAtRef.current = Date.now()
    return session
  }, [snapshot, settings.startValue])

  return {
    count,
    laps,
    elapsedMs,
    timerRunning,
    increment,
    decrement,
    lap,
    deleteLap,
    resetCount,
    timerStart,
    timerPause,
    timerReset,
    endAndSave,
    haptic,
  }
}

export type CounterSession = ReturnType<typeof useCounterSession>

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export function formatClock(ts: number): string {
  const date = new Date(ts)
  const rawHour = date.getHours()
  const hour = rawHour % 12 || 12
  const suffix = rawHour >= 12 ? 'PM' : 'AM'
  return `${hour}:${String(date.getMinutes()).padStart(2, '0')} ${suffix}`
}

export function formatDate(ts: number): string {
  const date = new Date(ts)
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${formatClock(ts)}`
}

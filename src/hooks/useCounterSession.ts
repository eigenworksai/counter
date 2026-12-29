import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lap, Session, Settings } from '@/types/counter'
import { saveSession } from '@/lib/storage'

/**
 * A live counting session.
 * - Timer is timestamp-driven: total = accumulated + (now - startedAt) while running.
 *   A 250ms interval only refreshes the display, so background throttling and
 *   drift never corrupt elapsed time.
 */
export function useCounterSession(settings: Settings) {
  const [count, setCount] = useState(settings.startValue)
  const [laps, setLaps] = useState<Lap[]>([])
  const startedAtRef = useRef<number>(0)

  // timer state: accumulated ms of completed run segments + live segment
  const [accumulatedMs, setAccumulatedMs] = useState(0)
  const [runningSince, setRunningSince] = useState<number | null>(null)
  const [now, setNow] = useState(0)

  // seed the session start timestamp after mount (ref-only effect)
  useEffect(() => {
    startedAtRef.current = Date.now()
  }, [])

  const timerRunning = runningSince !== null
  const elapsedMs = accumulatedMs + (runningSince !== null ? now - runningSince : 0)

  useEffect(() => {
    if (runningSince === null) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [runningSince])

  const haptic = useCallback(
    (pattern: number | number[] = 12) => {
      if (settings.haptics && 'vibrate' in navigator) {
        try {
          navigator.vibrate(pattern)
        } catch {
          /* unsupported */
        }
      }
    },
    [settings.haptics]
  )

  const tickSound = useCallback(() => {
    if (!settings.sound) return
    try {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 1400
      gain.gain.setValueAtTime(0.06, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.05)
      osc.onended = () => ctx.close()
    } catch {
      /* audio unavailable */
    }
  }, [settings.sound])

  const increment = useCallback(() => {
    setCount((c) => c + settings.step)
    haptic(12)
    tickSound()
  }, [settings.step, haptic, tickSound])

  const decrement = useCallback(() => {
    setCount((c) => c - settings.step)
    haptic(12)
    tickSound()
  }, [settings.step, haptic, tickSound])

  const lap = useCallback(() => {
    setLaps((prev) => [
      ...prev,
      { n: prev.length + 1, countAt: count, elapsedMs, at: Date.now() },
    ])
    haptic([20, 40, 20])
  }, [count, elapsedMs, haptic])

  const deleteLap = useCallback((n: number) => {
    setLaps((prev) => prev.filter((l) => l.n !== n))
  }, [])

  const resetCount = useCallback(() => {
    setCount(settings.startValue)
    haptic([30, 50, 30])
  }, [settings.startValue, haptic])

  const timerStart = useCallback(() => {
    if (runningSince === null) {
      const t = Date.now()
      setRunningSince(t)
      setNow(t)
    }
  }, [runningSince])

  const timerPause = useCallback(() => {
    if (runningSince !== null) {
      setAccumulatedMs((a) => a + Date.now() - runningSince)
      setRunningSince(null)
    }
  }, [runningSince])

  const timerReset = useCallback(() => {
    setRunningSince(null)
    setAccumulatedMs(0)
    setNow(Date.now())
  }, [])

  /** Snapshot the session for persistence; does not mutate live state. */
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

  /** Persist the session and return to a clean slate. */
  const endAndSave = useCallback((): Session => {
    const session = snapshot()
    saveSession(session)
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
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

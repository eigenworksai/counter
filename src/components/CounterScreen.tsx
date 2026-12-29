import { useEffect, useRef, useState } from 'react'
import {
  Flag,
  History,
  LogOut,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings as SettingsIcon,
  Timer,
  Trash2,
} from 'lucide-react'
import { formatClock, formatDuration } from '@/hooks/useCounterSession'
import type { CounterSession } from '@/hooks/useCounterSession'
import type { Settings } from '@/types/counter'

interface Props {
  session: CounterSession
  settings: Settings
  onOpenHistory: () => void
  onOpenSettings: () => void
  onExit: () => void
}

const ARM_WINDOW_MS = 3000

export default function CounterScreen({
  session,
  settings,
  onOpenHistory,
  onOpenSettings,
  onExit,
}: Props) {
  const [resetArmed, setResetArmed] = useState(false)
  const armTimeout = useRef<number | null>(null)
  const [tickKey, setTickKey] = useState(0)

  // disarm reset after 3 s
  useEffect(() => {
    if (!resetArmed) return
    armTimeout.current = window.setTimeout(() => setResetArmed(false), ARM_WINDOW_MS)
    return () => {
      if (armTimeout.current) window.clearTimeout(armTimeout.current)
    }
  }, [resetArmed])

  const bump = () => setTickKey((k) => k + 1)

  const handleCount = (dir: 1 | -1) => {
    if (dir === 1) session.increment()
    else session.decrement()
    bump()
  }

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true)
      session.haptic(20)
      return
    }
    setResetArmed(false)
    session.resetCount()
    bump()
  }

  const timerControls = (
    <div className="flex items-center gap-2">
      <button
        onClick={session.timerRunning ? session.timerPause : session.timerStart}
        aria-label={session.timerRunning ? 'Pause timer' : 'Start timer'}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-transform duration-150 active:scale-95"
      >
        {session.timerRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </button>
      <button
        onClick={session.timerReset}
        aria-label="Reset timer"
        disabled={!session.timerRunning && session.elapsedMs === 0}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-transform duration-150 active:scale-95 disabled:opacity-40"
      >
        <RotateCcw className="h-5 w-5" />
      </button>
    </div>
  )

  return (
    <div className="flex h-100dvh flex-col overflow-hidden px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
      {/* top bar */}
      <header className="mx-auto flex w-full max-w-md items-center justify-between py-2">
        <button
          onClick={onOpenHistory}
          aria-label="Session history"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-transform duration-150 active:scale-95"
        >
          <History className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-transform duration-150 active:scale-95"
          >
            <SettingsIcon className="h-5 w-5" />
          </button>
          <button
            onClick={onExit}
            aria-label="Exit and lock"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive transition-transform duration-150 active:scale-95"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* timer row */}
      {settings.timerVisible && (
        <div className="mx-auto flex w-full max-w-md items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <Timer className={`h-5 w-5 ${session.timerRunning ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className="tnum text-2xl font-semibold tracking-tight">
              {formatDuration(session.elapsedMs)}
            </span>
          </div>
          {timerControls}
        </div>
      )}

      {/* laps — newest first */}
      {session.laps.length > 0 && (
        <div className="mx-auto mt-3 w-full max-w-md overflow-y-auto">
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {[...session.laps].reverse().map((l) => (
              <li key={l.n} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-10 text-sm font-semibold text-muted-foreground">
                  #{l.n}
                </span>
                <span className="tnum flex-1 text-lg font-semibold">{l.countAt}</span>
                <span className="tnum text-sm text-muted-foreground">
                  {formatDuration(l.elapsedMs)} · {formatClock(l.at)}
                </span>
                <button
                  onClick={() => session.deleteLap(l.n)}
                  aria-label={`Delete lap ${l.n}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors active:bg-destructive/10 active:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* big count + primary controls */}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 py-6 md:flex-[2] md:gap-6">
        <div
          key={tickKey}
          className="tick-pop tnum select-none text-[7rem] font-bold leading-none tracking-tight sm:text-[9rem] md:text-[7rem]"
          aria-live="polite"
        >
          {session.count}
        </div>

        <div className="flex w-full items-center justify-center gap-6">
          <button
            onClick={() => handleCount(-1)}
            aria-label={`Decrease by ${settings.step}`}
            className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border bg-card transition-transform duration-150 active:scale-90"
          >
            <Minus className="h-7 w-7" />
          </button>

          <button
            onClick={handleReset}
            aria-label={resetArmed ? 'Tap again to confirm reset' : 'Reset count'}
            className={`flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-150 active:scale-90 ${
              resetArmed
                ? 'arm-pulse border-destructive bg-destructive/10 text-destructive'
                : 'border-border bg-card'
            }`}
          >
            <RotateCcw className="h-6 w-6" />
          </button>

          <button
            onClick={() => session.lap()}
            aria-label="Save lap"
            className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border bg-card transition-transform duration-150 active:scale-90"
          >
            <Flag className="h-7 w-7" />
          </button>
        </div>
      </main>

      {/* primary count button — thumb zone */}
      <footer className="mx-auto mt-6 w-full max-w-md md:mt-0 md:flex-1 md:content-start">
        <button
          onClick={() => handleCount(1)}
          aria-label={`Increase by ${settings.step}`}
          className="flex h-24 w-full items-center justify-center gap-3 rounded-3xl bg-primary text-primary-foreground shadow-lg transition-transform duration-100 active:scale-[0.97] sm:h-28 md:h-24 md:max-h-28"
        >
          <Plus className="h-10 w-10" strokeWidth={2.5} />
          <span className="text-2xl font-bold">Count</span>
        </button>
      </footer>

      {resetArmed && (
        <p className="sr-only" role="status">
          Reset armed — tap the reset button again within 3 seconds to confirm.
        </p>
      )}
    </div>
  )
}

import { ChevronLeft, Trash2 } from 'lucide-react'
import type { Session } from '@/types/counter'
import { formatDate, formatDuration } from '@/hooks/useCounterSession'

interface Props {
  sessions: Session[]
  onBack: () => void
  onDelete: (id: string) => void
  onClearAll: () => void
}

export default function HistoryScreen({ sessions, onBack, onDelete, onClearAll }: Props) {
  return (
    <div className="flex min-h-100dvh flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-between py-2">
        <button
          onClick={onBack}
          aria-label="Back to counter"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-transform duration-150 active:scale-95"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">History</h1>
        {sessions.length > 0 ? (
          <button
            onClick={onClearAll}
            className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-destructive transition-transform duration-150 active:scale-95"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
        ) : (
          <span className="w-11" />
        )}
      </header>

      <div className="mx-auto w-full max-w-md flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-24 text-center">
            <p className="text-lg font-medium">No sessions yet</p>
            <p className="text-sm text-muted-foreground">
              Sessions are saved automatically when you exit the counter.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {sessions.map((s) => (
              <li key={s.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="tnum text-2xl font-bold leading-none">{s.finalCount}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(s.startedAt)} · step {s.step}
                      {s.timerTotalMs > 0 && ` · ${formatDuration(s.timerTotalMs)}`}
                    </p>
                  </div>
                  <button
                    onClick={() => onDelete(s.id)}
                    aria-label="Delete session"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors active:bg-destructive/10 active:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {s.laps.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-medium text-primary">
                      {s.laps.length} lap{s.laps.length > 1 ? 's' : ''}
                    </summary>
                    <ul className="mt-2 divide-y divide-border">
                      {s.laps.map((l) => (
                        <li key={l.n} className="flex items-center gap-3 py-1.5 text-sm">
                          <span className="w-8 text-muted-foreground">#{l.n}</span>
                          <span className="tnum flex-1 font-semibold">{l.countAt}</span>
                          <span className="tnum text-muted-foreground">
                            {formatDuration(l.elapsedMs)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

import { ArrowRight } from 'lucide-react'

export default function LockScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="flex min-h-100dvh flex-col items-center justify-center px-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-sm flex-col items-stretch gap-10">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
            <span className="tnum text-3xl font-bold text-primary-foreground">0</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Counter</h1>
          <p className="text-muted-foreground">
            Nothing is shown until you enter. Your count, timer and laps stay hidden on this screen.
          </p>
        </div>

        <button
          onClick={onEnter}
          className="group flex h-14 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground transition-transform duration-150 ease-out active:scale-[0.97]"
        >
          Enter counter
          <ArrowRight className="h-5 w-5 transition-transform duration-150 group-active:translate-x-0.5" />
        </button>

        <p className="text-center text-xs text-muted-foreground">
          Sessions are saved on this device only when you exit.
        </p>
      </div>
    </div>
  )
}

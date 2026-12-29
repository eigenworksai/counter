import { ChevronLeft } from 'lucide-react'
import type { Settings } from '@/types/counter'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface Props {
  settings: Settings
  onChange: (s: Settings) => void
  onBack: () => void
}

const STEP_OPTIONS = [1, 5, 10]

export default function SettingsScreen({ settings, onChange, onBack }: Props) {
  const patch = (p: Partial<Settings>) => onChange({ ...settings, ...p })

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
        <h1 className="text-lg font-semibold">Settings</h1>
        <span className="w-11" />
      </header>

      <div className="mx-auto flex w-full max-w-md flex-col gap-6 py-4">
        {/* step size */}
        <section className="rounded-2xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Count step</h2>
          <div className="flex gap-2">
            {STEP_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => patch({ step: n })}
                aria-pressed={settings.step === n}
                className={`tnum h-12 flex-1 rounded-xl text-lg font-semibold transition-all duration-150 active:scale-95 ${
                  settings.step === n
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-background'
                }`}
              >
                {n > 0 ? `+${n}` : n}
              </button>
            ))}
          </div>
        </section>

        {/* start value */}
        <section className="rounded-2xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Start value</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => patch({ startValue: settings.startValue - 1 })}
              aria-label="Decrease start value"
              className="h-12 w-12 rounded-xl border border-border text-xl font-bold transition-transform active:scale-95"
            >
              −
            </button>
            <span className="tnum flex-1 text-center text-2xl font-bold">{settings.startValue}</span>
            <button
              onClick={() => patch({ startValue: settings.startValue + 1 })}
              aria-label="Increase start value"
              className="h-12 w-12 rounded-xl border border-border text-xl font-bold transition-transform active:scale-95"
            >
              +
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Applies to the next session; the current count is not changed.
          </p>
        </section>

        {/* toggles */}
        <section className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between px-4 py-3.5">
            <Label htmlFor="tgl-timer" className="text-base font-medium">
              Show timer
            </Label>
            <Switch
              id="tgl-timer"
              checked={settings.timerVisible}
              onCheckedChange={(v) => patch({ timerVisible: v })}
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <Label htmlFor="tgl-sound" className="text-base font-medium">
              Tick sound
            </Label>
            <Switch
              id="tgl-sound"
              checked={settings.sound}
              onCheckedChange={(v) => patch({ sound: v })}
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <Label htmlFor="tgl-haptics" className="text-base font-medium">
              Vibration
            </Label>
            <Switch
              id="tgl-haptics"
              checked={settings.haptics}
              onCheckedChange={(v) => patch({ haptics: v })}
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <Label htmlFor="tgl-theme" className="text-base font-medium">
              Dark mode
            </Label>
            <Switch
              id="tgl-theme"
              checked={settings.theme === 'dark'}
              onCheckedChange={(v) => patch({ theme: v ? 'dark' : 'light' })}
            />
          </div>
        </section>
      </div>
    </div>
  )
}

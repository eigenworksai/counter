export interface Lap {
  n: number
  countAt: number
  elapsedMs: number
  at: number // wall-clock timestamp of the lap
}

export interface Session {
  id: string
  startedAt: number
  endedAt: number
  finalCount: number
  startValue: number
  step: number
  timerTotalMs: number
  laps: Lap[]
}

export interface Settings {
  step: number // counting increment
  startValue: number
  sound: boolean
  haptics: boolean
  timerVisible: boolean
  theme: 'light' | 'dark'
}

export const DEFAULT_SETTINGS: Settings = {
  step: 1,
  startValue: 0,
  sound: true,
  haptics: true,
  timerVisible: true,
  theme: 'light',
}

export type Screen = 'lock' | 'counter' | 'history' | 'settings'

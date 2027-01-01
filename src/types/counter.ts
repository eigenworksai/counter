export interface Lap {
  n: number
  countAt: number
  elapsedMs: number
  at: number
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
  step: number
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

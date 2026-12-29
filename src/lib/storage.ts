import { DEFAULT_SETTINGS } from '@/types/counter'
import type { Session, Settings } from '@/types/counter'

const SESSIONS_KEY = 'counter.sessions.v1'
const SETTINGS_KEY = 'counter.settings.v1'

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — fail silently, counter keeps working in-memory
  }
}

export function loadSettings(): Settings {
  const s = readJSON<Partial<Settings>>(SETTINGS_KEY, {})
  return { ...DEFAULT_SETTINGS, ...s }
}

export function saveSettings(s: Settings) {
  writeJSON(SETTINGS_KEY, s)
}

export function loadSessions(): Session[] {
  const list = readJSON<Session[]>(SESSIONS_KEY, [])
  return Array.isArray(list) ? list : []
}

export function saveSession(session: Session) {
  const list = loadSessions()
  list.unshift(session)
  writeJSON(SESSIONS_KEY, list.slice(0, 200)) // cap history at 200 entries
}

export function deleteSession(id: string) {
  writeJSON(
    SESSIONS_KEY,
    loadSessions().filter((s) => s.id !== id)
  )
}

export function clearSessions() {
  writeJSON(SESSIONS_KEY, [])
}

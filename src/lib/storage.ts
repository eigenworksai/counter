import AsyncStorage from '@react-native-async-storage/async-storage'
import { DEFAULT_SETTINGS } from '../types/counter'
import type { Session, Settings } from '../types/counter'

const SESSIONS_KEY = 'counter.sessions.v1'
const SETTINGS_KEY = 'counter.settings.v1'

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJSON(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — keep working in-memory
  }
}

export async function loadSettings(): Promise<Settings> {
  const saved = await readJSON<Partial<Settings>>(SETTINGS_KEY, {})
  return { ...DEFAULT_SETTINGS, ...saved }
}

export async function saveSettings(settings: Settings) {
  await writeJSON(SETTINGS_KEY, settings)
}

export async function loadSessions(): Promise<Session[]> {
  const list = await readJSON<Session[]>(SESSIONS_KEY, [])
  return Array.isArray(list) ? list : []
}

export async function saveSession(session: Session) {
  const list = await loadSessions()
  await writeJSON(SESSIONS_KEY, [session, ...list].slice(0, 200))
}

export async function deleteSession(id: string) {
  const list = await loadSessions()
  await writeJSON(
    SESSIONS_KEY,
    list.filter((session) => session.id !== id)
  )
}

export async function clearSessions() {
  await writeJSON(SESSIONS_KEY, [])
}

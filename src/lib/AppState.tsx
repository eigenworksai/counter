import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { DEFAULT_SETTINGS } from '../types/counter'
import type { Session, Settings } from '../types/counter'
import {
  clearSessions,
  deleteSession,
  loadSessions,
  loadSettings,
  saveSession,
  saveSettings,
} from './storage'
import { getColors } from './theme'
import type { ThemeColors } from './theme'

interface AppStateValue {
  loaded: boolean
  settings: Settings
  colors: ThemeColors
  updateSettings: (settings: Settings) => void
  sessions: Session[]
  refreshSessions: () => Promise<void>
  addSession: (session: Session) => void
  deleteSessionById: (id: string) => void
  clearAllSessions: () => void
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [sessions, setSessions] = useState<Session[]>([])

  useEffect(() => {
    let alive = true
    Promise.all([loadSettings(), loadSessions()]).then(([nextSettings, nextSessions]) => {
      if (!alive) return
      setSettings(nextSettings)
      setSessions(nextSessions)
      setLoaded(true)
    })
    return () => {
      alive = false
    }
  }, [])

  const value = useMemo<AppStateValue>(() => {
    const updateSettings = (nextSettings: Settings) => {
      setSettings(nextSettings)
      void saveSettings(nextSettings)
    }

    const refreshSessions = async () => {
      setSessions(await loadSessions())
    }

    const addSession = (session: Session) => {
      setSessions((current) => [session, ...current].slice(0, 200))
      void saveSession(session)
    }

    const deleteSessionById = (id: string) => {
      setSessions((current) => current.filter((session) => session.id !== id))
      void deleteSession(id)
    }

    const clearAllSessions = () => {
      setSessions([])
      void clearSessions()
    }

    return {
      loaded,
      settings,
      colors: getColors(settings.theme),
      updateSettings,
      sessions,
      refreshSessions,
      addSession,
      deleteSessionById,
      clearAllSessions,
    }
  }, [loaded, settings, sessions])

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('useAppState must be used inside AppProvider')
  return value
}

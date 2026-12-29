import { useEffect, useState } from 'react'
import type { Screen, Session, Settings } from '@/types/counter'
import {
  clearSessions,
  deleteSession,
  loadSessions,
  loadSettings,
  saveSettings,
} from '@/lib/storage'
import { useCounterSession } from '@/hooks/useCounterSession'
import LockScreen from '@/components/LockScreen'
import CounterScreen from '@/components/CounterScreen'
import HistoryScreen from '@/components/HistoryScreen'
import SettingsScreen from '@/components/SettingsScreen'

export default function App() {
  const [screen, setScreen] = useState<Screen>('lock')
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [sessions, setSessions] = useState<Session[]>(() => loadSessions())
  const session = useCounterSession(settings)

  useEffect(() => {
    saveSettings(settings)
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings])

  const refreshSessions = () => setSessions(loadSessions())

  const handleExit = () => {
    // silent auto-save, then back to the locked screen
    session.endAndSave()
    refreshSessions()
    setScreen('lock')
  }

  return (
    <div className="min-h-100dvh bg-background text-foreground">
      {screen === 'lock' && <LockScreen onEnter={() => setScreen('counter')} />}

      {screen === 'counter' && (
        <CounterScreen
          session={session}
          settings={settings}
          onOpenHistory={() => {
            refreshSessions()
            setScreen('history')
          }}
          onOpenSettings={() => setScreen('settings')}
          onExit={handleExit}
        />
      )}

      {screen === 'history' && (
        <HistoryScreen
          sessions={sessions}
          onBack={() => setScreen('counter')}
          onDelete={(id) => {
            deleteSession(id)
            refreshSessions()
          }}
          onClearAll={() => {
            clearSessions()
            refreshSessions()
          }}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          settings={settings}
          onChange={setSettings}
          onBack={() => setScreen('counter')}
        />
      )}
    </div>
  )
}

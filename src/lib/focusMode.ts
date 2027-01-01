import { Alert, AppState, Platform } from 'react-native'
import type { NativeEventSubscription } from 'react-native'
import { NavigationBar } from 'expo-navigation-bar'
import { StatusBar } from 'expo-status-bar'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import {
  isDndAvailable,
  isDndAccessGranted,
  openDndAccessSettings,
  restoreNotifications,
  suppressNotifications,
} from '../modules/counterDnd'

const KEEP_AWAKE_TAG = 'counter-focus-mode'

let focusActive = false
let dndSuppressed = false
let dndPromptShown = false
let appStateSubscription: NativeEventSubscription | null = null

function applyImmersion() {
  if (Platform.OS === 'android') {
    // SDK 58: the native setHidden implementation pins
    // WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE,
    // which is the sticky-immersive behavior (bars stay hidden on edge swipe).
    NavigationBar.setHidden(true)
  }
  StatusBar.setHidden(true, 'none')
}

function clearImmersion() {
  if (Platform.OS === 'android') {
    NavigationBar.setHidden(false)
  }
  StatusBar.setHidden(false, 'fade')
}

async function activateKeepAwake() {
  try {
    await activateKeepAwakeAsync(KEEP_AWAKE_TAG)
  } catch {
    // The lock is best-effort; never block focus mode on it.
  }
}

async function suppressDnd() {
  if (!isDndAvailable() || dndSuppressed) return
  try {
    await suppressNotifications()
    dndSuppressed = true
  } catch {
    // Access revoked or module unavailable; focus mode still works.
  }
}

async function restoreDnd() {
  if (!dndSuppressed) return
  dndSuppressed = false
  try {
    await restoreNotifications()
  } catch {
    // Best-effort restore.
  }
}

function promptForDndAccess() {
  if (dndPromptShown) return
  dndPromptShown = true
  Alert.alert(
    'Silence notifications?',
    'Counter can turn on Do Not Disturb while focus mode is active so notifications never interrupt your count.',
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open settings', onPress: () => void openDndAccessSettings() },
    ]
  )
}

async function handleMaybeSuppressDnd() {
  if (!isDndAvailable()) return
  if (await isDndAccessGranted()) {
    await suppressDnd()
  } else {
    promptForDndAccess()
  }
}

function ensureAppStateListener() {
  if (appStateSubscription) return
  appStateSubscription = AppState.addEventListener('change', (state) => {
    if (state === 'background') {
      // Release keep-awake and DND while the app is backgrounded.
      void deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined)
      void restoreDnd()
    } else if (state === 'active' && focusActive) {
      void activateKeepAwake()
      void handleMaybeSuppressDnd()
    }
  })
}

export function isFocusModeActive() {
  return focusActive
}

export async function enterFocusMode() {
  if (focusActive) return
  focusActive = true
  ensureAppStateListener()
  applyImmersion()
  await activateKeepAwake()
  await handleMaybeSuppressDnd()
}

export async function exitFocusMode() {
  if (!focusActive) return
  focusActive = false
  clearImmersion()
  await deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined)
  await restoreDnd()
}

// Full cleanup for screen unmount: clears bars, keep-awake, DND and the listener.
export async function releaseFocusMode() {
  focusActive = false
  appStateSubscription?.remove()
  appStateSubscription = null
  clearImmersion()
  await deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined)
  await restoreDnd()
}

export function showLockHelp() {
  Alert.alert(
    'How to lock the screen',
    '• Android: Settings → Security & privacy → App pinning, then pin Counter from the recents screen.\n' +
      '• iOS: Settings → Accessibility → Guided Access, then triple-click the side button to start it.\n\n' +
      'While pinning or Guided Access is active, the only way out is the exit button inside the app.',
    [{ text: 'OK' }]
  )
}

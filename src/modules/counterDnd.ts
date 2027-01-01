import { Platform } from 'react-native'
import { NativeModule, requireOptionalNativeModule } from 'expo-modules-core'

export const DND_ACCESS_ERROR_CODE = 'ERR_DND_ACCESS_NOT_GRANTED'

export class DndAccessError extends Error {
  code = DND_ACCESS_ERROR_CODE

  constructor() {
    super('Do Not Disturb access is not granted for Counter')
    this.name = 'DndAccessError'
  }
}

interface CounterDndNativeModule extends NativeModule {
  isAccessGranted: () => boolean
  openAccessSettings: () => Promise<void>
  suppress: () => Promise<void>
  restore: () => Promise<void>
}

const nativeModule = requireOptionalNativeModule<CounterDndNativeModule>('CounterDnd')

export function isDndAvailable(): boolean {
  return Platform.OS === 'android' && nativeModule != null
}

function requireNative(): CounterDndNativeModule {
  if (!nativeModule) {
    throw new Error('The CounterDnd native module is not available in this build')
  }
  return nativeModule
}

export async function isDndAccessGranted(): Promise<boolean> {
  if (!isDndAvailable()) return false
  return requireNative().isAccessGranted()
}

export async function openDndAccessSettings(): Promise<void> {
  requireNative().openAccessSettings()
}

export async function suppressNotifications(): Promise<void> {
  const native = requireNative()
  if (!native.isAccessGranted()) {
    throw new DndAccessError()
  }
  await native.suppress()
}

export async function restoreNotifications(): Promise<void> {
  if (!nativeModule) return
  await nativeModule.restore()
}

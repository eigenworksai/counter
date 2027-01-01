import type { ComponentProps, ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { ThemeColors } from '../lib/theme'

type IconName = ComponentProps<typeof Ionicons>['name']

interface IconButtonProps {
  colors: ThemeColors
  icon: IconName
  label: string
  onPress: () => void
  destructive?: boolean
  disabled?: boolean
  size?: number
  iconSize?: number
  style?: ViewStyle
}

export function IconButton({
  colors,
  icon,
  label,
  onPress,
  destructive = false,
  disabled = false,
  size = 44,
  iconSize = 22,
  style,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: destructive ? colors.destructiveSoft : colors.card,
          borderColor: destructive ? colors.destructive : colors.border,
          opacity: disabled ? 0.4 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={iconSize} color={destructive ? colors.destructive : colors.foreground} />
    </Pressable>
  )
}

interface PrimaryButtonProps {
  colors: ThemeColors
  title: string
  onPress: () => void
  icon?: IconName
  height?: number
  iconSize?: number
  textSize?: number
  style?: ViewStyle
}

export function PrimaryButton({
  colors,
  title,
  onPress,
  icon,
  height = 56,
  iconSize = 24,
  textSize = 18,
  style,
}: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: colors.primary,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={iconSize} color={colors.primaryForeground} /> : null}
      <Text style={[styles.primaryText, { color: colors.primaryForeground, fontSize: textSize }]}>{title}</Text>
    </Pressable>
  )
}

export function Card({ colors, style, children }: { colors: ThemeColors; style?: ViewStyle; children: ReactNode }) {
  return <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>{children}</View>
}

export function Toggle({
  colors,
  label,
  value,
  onValueChange,
}: {
  colors: ThemeColors
  label: string
  value: boolean
  onValueChange: (value: boolean) => void
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => [styles.toggleRow, { opacity: pressed ? 0.75 : 1 }]}
    >
      <Text style={[styles.toggleLabel, { color: colors.foreground }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: value ? colors.primary : colors.secondary, borderColor: colors.border }]}>
        <View style={[styles.thumb, { backgroundColor: colors.card, alignSelf: value ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 22,
  },
  primaryText: {
    fontWeight: '700',
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
  },
  toggleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    padding: 3,
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
})

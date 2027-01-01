import { FlatList, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAppState } from '../lib/AppState'
import { formatDate, formatDuration } from '../hooks/useCounterSession'
import type { Lap, Session } from '../types/counter'
import { Card, IconButton } from './ui'

export default function HistoryScreen() {
  const { sessions, colors, deleteSessionById, clearAllSessions } = useAppState()
  const router = useRouter()
  const insets = useSafeAreaInsets()

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
        },
      ]}
    >
      <View style={styles.header}>
        <IconButton colors={colors} icon="chevron-back" label="Back to counter" onPress={() => router.back()} />
        <Text style={[styles.title, { color: colors.foreground }]}>History</Text>
        {sessions.length > 0 ? (
          <IconButton colors={colors} icon="trash-outline" label="Clear history" onPress={clearAllSessions} destructive />
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(item: Session) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No sessions yet</Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
              Sessions are saved automatically when you exit the counter.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card colors={colors} style={styles.sessionCard}>
            <View style={styles.sessionTop}>
              <View style={styles.sessionMain}>
                <Text style={[styles.sessionCount, { color: colors.foreground }]}>{item.finalCount}</Text>
                <Text style={[styles.sessionMeta, { color: colors.mutedForeground }]}>
                  {formatDate(item.startedAt)} · step {item.step}
                  {item.timerTotalMs > 0 ? ` · ${formatDuration(item.timerTotalMs)}` : ''}
                </Text>
              </View>
              <IconButton
                colors={colors}
                icon="trash-outline"
                label="Delete session"
                onPress={() => deleteSessionById(item.id)}
                size={40}
                iconSize={20}
              />
            </View>

            {item.laps.length > 0 ? (
              <View style={[styles.lapsBox, { borderColor: colors.border }]}>
                <Text style={[styles.lapsTitle, { color: colors.primary }]}>
                  {item.laps.length} lap{item.laps.length > 1 ? 's' : ''}
                </Text>
                {item.laps.map((lap: Lap) => (
                  <View key={lap.n} style={styles.lapRow}>
                    <Text style={[styles.lapIndex, { color: colors.mutedForeground }]}>#{lap.n}</Text>
                    <Text style={[styles.lapCount, { color: colors.foreground }]}>{lap.countAt}</Text>
                    <Text style={[styles.lapMeta, { color: colors.mutedForeground }]}>{formatDuration(lap.elapsedMs)}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  list: {
    flex: 1,
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 96,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyBody: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  sessionCard: {
    marginBottom: 12,
  },
  sessionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sessionMain: {
    flex: 1,
  },
  sessionCount: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  sessionMeta: {
    marginTop: 4,
    fontSize: 12,
  },
  lapsBox: {
    marginTop: 12,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  lapsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  lapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    gap: 12,
  },
  lapIndex: {
    width: 34,
    fontSize: 13,
  },
  lapCount: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  lapMeta: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
})

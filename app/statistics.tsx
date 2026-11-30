import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Page, PageHeading, SectionTitle, Sheet, Status } from '../src/components/ui/controls';
import { difficultyLevels } from '../src/components/ui/DifficultyMark';
import { getRepository } from '../src/database';
import { goBack, useFocusedResource } from '../src/hooks/navigation';
import { useLocalization } from '../src/localization/useLocalization';
import { flushSaves, useSessionStore } from '../src/store/sessionStore';
import { useTheme } from '../src/theme/theme';
import { formatDate, formatDays, formatTime, localDate } from '../src/utils/format';

const filters = ['all', ...difficultyLevels] as const;
type Filter = (typeof filters)[number];

export default function StatisticsScreen() {
  const { t, language } = useLocalization();
  const theme = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [visibleDays, setVisibleDays] = useState(7);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState(false);
  const load = useCallback(async () => {
    await flushSaves();
    return (await getRepository()).getStatistics(localDate());
  }, []);
  const { data, error, retry } = useFocusedResource(load);
  const time = (value: number | null) => value === null ? t.statistics.empty : formatTime(value);
  const stats = data ? (filter === 'all' ? data.total : data.byDifficulty[filter]) : null;
  const rate = stats?.started ? Math.round(stats.completed * 100 / stats.started) : 0;

  function closeReset() {
    if (resetting) return;
    setResetOpen(false);
    setResetError(false);
  }

  async function resetStatistics() {
    if (resetting) return;
    setResetting(true);
    setResetError(false);
    try {
      await flushSaves();
      if (useSessionStore.getState().saveFailed) throw new Error('Pending saves failed');
      await (await getRepository()).resetStatistics();
      setResetOpen(false);
      setFilter('all');
      setVisibleDays(7);
      retry();
    } catch {
      setResetError(true);
    } finally {
      setResetting(false);
    }
  }

  return (
    <Page fullWidth>
      <PageHeading title={t.home.stats} onBack={goBack} inline />
      {error && <Status message={t.common.error} action={<Button label={t.common.retry} onPress={retry} />} />}
      {!error && !data && <Status loading message={t.common.loading} />}
      {data && stats && (
        <>
          <SectionTitle>{t.statistics.byDifficulty}</SectionTitle>
          <View style={styles.filters}>
            {filters.map((item) => {
              const active = item === filter;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setFilter(item)}
                  style={[
                    styles.filter,
                    { backgroundColor: active ? theme.primaryTint : theme.surface, borderColor: active ? theme.primary : theme.border },
                  ]}
                >
                  <Text style={[styles.filterLabel, { color: active ? theme.primary : theme.muted }]}>
                    {item === 'all' ? t.statistics.all : t.difficulty[item]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Card>
            <View style={styles.summary}>
              <Metric label={t.statistics.started} value={String(stats.started)} />
              <Metric label={t.statistics.won} value={String(stats.won)} />
              <Metric label={t.statistics.rate} value={`${rate}%`} />
            </View>
          </Card>
          <Card>
            <MetricRow label={t.statistics.best} value={time(stats.bestMs)} />
            <MetricRow label={t.statistics.average} value={time(stats.averageMs)} />
            <MetricRow label={t.common.mistakes} value={String(stats.mistakes)} />
            <MetricRow label={t.common.hints} value={String(stats.hintsUsed)} />
          </Card>
          <SectionTitle>{t.statistics.daily}</SectionTitle>
          <Card>
            <MetricRow label={t.daily.streak} value={formatDays(data.currentStreak, language)} />
            <MetricRow label={t.daily.bestStreak} value={formatDays(data.longestStreak, language)} />
          </Card>
          {data.dailyResults.length > 0 && (
            <>
              <SectionTitle>{t.statistics.dailyResults}</SectionTitle>
              <Card>
                {data.dailyResults.slice(0, visibleDays).map((result) => (
                  <View key={result.date} style={styles.day}>
                    <Text style={[styles.rowValue, { color: theme.text }]}>{formatDate(result.date, language)}</Text>
                    <Text style={[styles.label, { color: result.status === 'won' ? theme.primary : theme.warning }]}>
                      {result.status === 'won' ? t.daily.won : t.game.lost}
                    </Text>
                    <Text style={[styles.label, { color: theme.muted }]}>
                      {formatTime(result.elapsedMs)} · {t.common.mistakes} {result.mistakes}
                    </Text>
                  </View>
                ))}
                {visibleDays < data.dailyResults.length && (
                  <Button label={t.statistics.more} variant="secondary" onPress={() => setVisibleDays((days) => days + 7)} />
                )}
              </Card>
            </>
          )}
          <Button label={t.statistics.reset} variant="secondary" onPress={() => setResetOpen(true)} />
        </>
      )}
      {resetOpen && (
        <Sheet title={t.statistics.resetQuestion} onClose={closeReset}>
          <Text style={[styles.description, { color: theme.muted }]}>{t.statistics.resetDescription}</Text>
          {resetError && <Status message={t.statistics.resetError} />}
          {resetting && <Status loading message={t.statistics.resetting} />}
          <Button label={t.statistics.resetConfirm} disabled={resetting} onPress={() => void resetStatistics()} />
          <Button label={t.common.cancel} variant="secondary" disabled={resetting} onPress={closeReset} />
        </Sheet>
      )}
    </Page>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.metric}>
      <Text style={[styles.value, { color: theme.primary }]}>{value}</Text>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  description: { fontSize: 15, lineHeight: 22 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filter: { borderWidth: 1, minHeight: 42, paddingVertical: 8, paddingHorizontal: 10, justifyContent: 'center', borderRadius: 12 },
  filterLabel: { fontSize: 13, fontWeight: '700' },
  summary: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metric: { flexGrow: 1, minWidth: 72, gap: 4 },
  value: { fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  label: { fontSize: 12, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  rowLabel: { flexShrink: 1, fontSize: 15, fontWeight: '600' },
  rowValue: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  day: { gap: 3, paddingVertical: 4 },
});

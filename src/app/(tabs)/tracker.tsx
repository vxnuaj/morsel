import { router } from 'expo-router';
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { nameOf } from '@/lib/allergens';
import { allStats } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { Body, Card, H2, Row, Screen, StatusPill, Ticks } from '@/ui/kit';
import { space, useColors } from '@/ui/theme';

export default function Tracker() {
  const c = useColors();
  const { entries, plan } = useStore();
  const stats = useMemo(() => allStats(entries, plan), [entries, plan]);
  const introduced = stats.filter((s) => s.entries.length).length;

  return (
    <Screen title="Tracker" subtitle={`${introduced} of 9 introduced · last 14 days`}>
      {stats.map((s) => (
        <Card key={s.key} onPress={() => router.push(`/allergen/${s.key}`)} style={{ gap: space.m }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>{nameOf(s.key)}</H2>
            <StatusPill s={s.status} due={s.due} />
          </Row>
          <Ticks days={s.days} />
          <Body muted style={{ fontSize: 13 }}>
            {s.last
              ? `${s.recent}× in 14 days · last ${s.gap === 0 ? 'today' : `${s.gap}d ago`}${s.perWeek ? ` · plan ${s.perWeek}×/wk` : ''}`
              : 'No entries yet'}
          </Body>
        </Card>
      ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.l }}>
        {[
          [c.accent, 'given'],
          [c.warn, 'mild reaction'],
          [c.bad, 'serious reaction'],
          [c.sunk, 'not given'],
        ].map(([col, t]) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: col }} />
            <Text style={{ color: c.muted, fontSize: 12 }}>{t}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

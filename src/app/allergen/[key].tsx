import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { byKey, AllergenKey } from '@/lib/allergens';
import { relDay, shortDate } from '@/lib/dates';
import { allergenStats } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { Body, Card, Chip, Divider, H2, Label, ReactionPill, Row, Screen, StatusPill, Ticks } from '@/ui/kit';
import { fonts, space, useColors } from '@/ui/theme';

const PLAN_CHOICES = [0, 1, 2, 3, 5, 7];

export default function AllergenScreen() {
  const c = useColors();
  const { key } = useLocalSearchParams<{ key: string }>();
  const allergen = byKey(key);
  const { entries, plan, setPlan } = useStore();
  const s = useMemo(() => (allergen ? allergenStats(entries, plan, allergen.key) : null), [entries, plan, allergen]);

  if (!allergen || !s) {
    return (
      <Screen tabbed={false}>
        <Body>Unknown allergen.</Body>
      </Screen>
    );
  }

  return (
    <Screen tabbed={false}>
      <Stack.Screen options={{ title: allergen.name }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <StatusPill s={s.status} due={s.due} />
        <Text style={{ color: c.muted, fontSize: 13 }}>{s.entries.length} entries total</Text>
      </Row>

      <Card style={{ gap: space.m }}>
        <Label>Last 14 days</Label>
        <Ticks days={s.days} height={24} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Stat label="First" value={s.first ? shortDate(s.first) : '—'} />
          <Stat label="Latest" value={s.last ? shortDate(s.last) : '—'} />
          <Stat label="In 14 d" value={String(s.recent)} />
          <Stat label="Reactions" value={String(s.reactions.length)} />
        </Row>
      </Card>

      <Card style={{ gap: space.m }}>
        <H2>Plan from your allergist</H2>
        <Body muted style={{ fontSize: 14 }}>How many times a week to give {allergen.name.toLowerCase()} once introduced. Morsel flags it as due when you fall behind.</Body>
        <Row>
          {PLAN_CHOICES.map((n) => (
            <Chip key={n} label={n === 0 ? 'No plan' : `${n}×/wk`} selected={(s.perWeek ?? 0) === n} onPress={() => setPlan(allergen.key as AllergenKey, n)} />
          ))}
        </Row>
      </Card>

      <View style={{ gap: space.s }}>
        <Label>History</Label>
        {s.entries.length === 0 ? (
          <Card>
            <Body muted>
              Nothing logged yet. Common first forms: {allergen.firstForms.join(', ')}. Ask your pediatrician or allergist how and when to start.
            </Body>
          </Card>
        ) : (
          <Card style={{ paddingVertical: space.s, gap: 0 }}>
            {[...s.entries].reverse().map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Divider /> : null}
                <View style={{ paddingVertical: space.m, gap: 4 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: c.muted }}>
                      {relDay(e.date)}
                      {e.amount ? ` · ${e.amount}` : ''}
                    </Text>
                    <ReactionPill r={e.reaction} />
                  </Row>
                  <Body>{e.text}</Body>
                </View>
              </View>
            ))}
          </Card>
        )}
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 2 }}>
      <Label>{label}</Label>
      <Text style={{ fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: c.ink, fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

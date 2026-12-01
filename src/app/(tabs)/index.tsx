import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { ALLERGENS, AllergenKey, nameOf } from '@/lib/allergens';
import { ageLabel, daysAgo, relDay } from '@/lib/dates';
import { parseEntry, Reaction } from '@/lib/parse';
import { allStats } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { Body, Button, Card, Chip, Divider, EmergencyBanner, H2, Label, ReactionPill, Row, Screen } from '@/ui/kit';
import { fonts, radius, space, useColors } from '@/ui/theme';

const DATE_CHOICES = [
  { label: 'Today', n: 0 },
  { label: 'Yesterday', n: 1 },
  { label: '2 days ago', n: 2 },
];

export default function LogScreen() {
  const c = useColors();
  const store = useStore();
  const { child, entries, plan, emergencyNumber } = store;

  const [text, setText] = useState('');
  // Manual overrides. null = use what the parser found.
  const [allergens, setAllergens] = useState<AllergenKey[] | null>(null);
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [amount, setAmount] = useState<string | null>(null);
  const [dayN, setDayN] = useState(0);
  const [saving, setSaving] = useState(false);

  const parsed = useMemo(() => parseEntry(text), [text]);
  const finalAllergens = allergens ?? parsed.allergens;
  const finalReaction = reaction ?? parsed.reaction;
  const finalAmount = amount ?? parsed.amount;
  const hasText = text.trim().length > 0;

  const due = useMemo(() => allStats(entries, plan).filter((s) => s.due), [entries, plan]);
  const recent = entries.slice(0, 8);

  const reset = () => {
    setText('');
    setAllergens(null);
    setReaction(null);
    setAmount(null);
    setDayN(0);
  };

  const toggle = (k: AllergenKey) => {
    const cur = finalAllergens;
    setAllergens(cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]);
  };

  const save = async () => {
    setSaving(true);
    try {
      await store.addEntry({ date: daysAgo(dayN), text: text.trim(), allergens: finalAllergens, amount: finalAmount.trim(), reaction: finalReaction });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      reset();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (id: number, label: string) =>
    Alert.alert('Delete entry?', label, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => store.deleteEntry(id) },
    ]);

  return (
    <Screen title={child?.name ?? ''} subtitle={child ? ageLabel(child.dob) : undefined}>
      <Card style={{ gap: space.m }}>
        <H2>What did they eat?</H2>
        <TextInput
          value={text}
          onChangeText={(t) => {
            setText(t);
          }}
          placeholder="Half a teaspoon of peanut butter in oatmeal, no reaction"
          placeholderTextColor={c.muted}
          multiline
          style={{
            minHeight: 84,
            borderRadius: radius.m,
            borderWidth: 1.5,
            borderColor: hasText ? c.accent : c.line,
            backgroundColor: c.bg,
            padding: space.m,
            fontSize: 17,
            lineHeight: 23,
            color: c.ink,
            textAlignVertical: 'top',
          }}
          accessibilityLabel="Describe what your child ate"
        />
        {!hasText ? <Body muted style={{ fontSize: 13 }}>Tip: tap the microphone on your keyboard to say it instead of typing.</Body> : null}

        {hasText ? (
          <View style={{ gap: space.m }}>
            {finalReaction === 'severe' ? <EmergencyBanner number={emergencyNumber} /> : null}

            <Label>Allergens</Label>
            <Row>
              {ALLERGENS.map((a) => (
                <Chip key={a.key} label={a.name} selected={finalAllergens.includes(a.key)} onPress={() => toggle(a.key)} />
              ))}
            </Row>
            {finalAllergens.length === 0 ? <Body muted style={{ fontSize: 13 }}>No top-9 allergen found. Tap one above if we missed it, or save it as a plain food.</Body> : null}

            <Label>Reaction{parsed.reactionCue && reaction === null ? ` · heard “${parsed.reactionCue}”` : ''}</Label>
            <Row>
              <Chip label="None" selected={finalReaction === 'none'} tone="ok" onPress={() => setReaction('none')} />
              <Chip label="Mild" selected={finalReaction === 'mild'} tone="warn" onPress={() => setReaction('mild')} />
              <Chip label="Serious" selected={finalReaction === 'severe'} tone="bad" onPress={() => setReaction('severe')} />
            </Row>

            <Label>Amount</Label>
            <TextInput
              value={finalAmount}
              onChangeText={setAmount}
              placeholder="e.g. ½ tsp"
              placeholderTextColor={c.muted}
              style={{ borderRadius: radius.s, borderWidth: 1.5, borderColor: c.line, padding: space.s + 2, fontSize: 16, color: c.ink, fontFamily: fonts.mono }}
            />

            <Label>When</Label>
            <Row>
              {DATE_CHOICES.map((d) => (
                <Chip key={d.n} label={d.label} selected={dayN === d.n} onPress={() => setDayN(d.n)} />
              ))}
            </Row>

            <Row style={{ flexWrap: 'nowrap' }}>
              <Button title="Cancel" kind="ghost" onPress={reset} style={{ flex: 1 }} />
              <Button title={saving ? 'Saving…' : 'Save entry'} onPress={save} disabled={saving} style={{ flex: 2 }} />
            </Row>
          </View>
        ) : null}
      </Card>

      {due.length ? (
        <Card style={{ backgroundColor: c.warnSoft, borderColor: c.warnSoft }}>
          <H2 style={{ color: c.warn }}>Due on your plan</H2>
          {due.map((s) => (
            <Pressable key={s.key} onPress={() => router.push(`/allergen/${s.key}`)}>
              <Body>
                <Text style={{ fontWeight: '700' }}>{nameOf(s.key)}</Text>: last given {s.gap} days ago, plan is {s.perWeek}× a week
              </Body>
            </Pressable>
          ))}
        </Card>
      ) : null}

      <View style={{ gap: space.s }}>
        <Label>Recent</Label>
        {recent.length === 0 ? (
          <Card>
            <Body muted>No entries yet. Your first one will show up here.</Body>
          </Card>
        ) : (
          <Card style={{ paddingVertical: space.s, gap: 0 }}>
            {recent.map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Divider /> : null}
                <Pressable onLongPress={() => confirmDelete(e.id, e.text)} style={{ paddingVertical: space.m, gap: 4 }} accessibilityHint="Long press to delete">
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: c.muted }}>{relDay(e.date)}</Text>
                    <ReactionPill r={e.reaction} />
                  </Row>
                  <Body>
                    {e.allergens.length ? <Text style={{ fontWeight: '700' }}>{e.allergens.map(nameOf).join(' + ')} · </Text> : null}
                    {e.text}
                  </Body>
                </Pressable>
              </View>
            ))}
          </Card>
        )}
        {recent.length ? <Body muted style={{ fontSize: 12 }}>Long press an entry to delete it.</Body> : null}
      </View>
    </Screen>
  );
}

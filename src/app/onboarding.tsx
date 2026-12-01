import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { isValidISO, localISO } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { Body, Button, Card, H1, Label, Screen } from '@/ui/kit';
import { radius, space, useColors } from '@/ui/theme';

export default function Onboarding() {
  const c = useColors();
  const { saveChild, loadExample } = useStore();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [busy, setBusy] = useState(false);

  const dobOk = isValidISO(dob) && dob <= localISO();
  const ok = name.trim().length > 0 && dobOk;
  const input = {
    backgroundColor: c.surface,
    borderColor: c.line,
    borderWidth: 1.5,
    borderRadius: radius.m,
    padding: space.m,
    fontSize: 17,
    color: c.ink,
  } as const;

  const finish = async (withExample: boolean) => {
    setBusy(true);
    if (withExample) {
      await saveChild({ name: 'Juniper', dob: dobFromMonths(7) });
      await loadExample();
    } else {
      await saveChild({ name: name.trim(), dob });
    }
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <View style={{ gap: space.s, marginTop: space.xxl }}>
          <Label>Morsel</Label>
          <H1>Track first foods and the top 9 allergens</H1>
          <Body muted>Say or type what your baby ate. Morsel keeps a dated record of each allergen and builds a summary for your allergist.</Body>
        </View>

        <Card>
          <Label>Child&apos;s first name</Label>
          <TextInput value={name} onChangeText={setName} placeholder="e.g. Juniper" placeholderTextColor={c.muted} style={input} autoCapitalize="words" returnKeyType="next" />
          <Label style={{ marginTop: space.s }}>Date of birth</Label>
          <TextInput
            value={dob}
            onChangeText={(t) => setDob(autoDash(t))}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={c.muted}
            style={input}
            keyboardType="number-pad"
            maxLength={10}
          />
          {dob.length === 10 && !dobOk ? <Body style={{ color: c.bad }}>Enter a real date that is not in the future, like 2026-04-22.</Body> : null}
          <Button title="Start tracking" onPress={() => finish(false)} disabled={!ok || busy} style={{ marginTop: space.s }} />
        </Card>

        <Button kind="ghost" title="Explore with example data" onPress={() => finish(true)} disabled={busy} />
        <Body muted style={{ fontSize: 13 }}>
          Everything stays on this phone. Morsel records what you enter. It does not diagnose allergies or replace your allergist&apos;s advice.
        </Body>
      </Screen>
    </KeyboardAvoidingView>
  );
}

function autoDash(t: string) {
  const d = t.replace(/\D/g, '').slice(0, 8);
  if (d.length > 6) return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
  if (d.length > 4) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return d;
}

function dobFromMonths(m: number) {
  const d = new Date();
  d.setMonth(d.getMonth() - m);
  return localISO(d);
}

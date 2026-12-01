import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Share, TextInput } from 'react-native';

import { ageLabel, isValidISO, localISO } from '@/lib/dates';
import { entriesCSV } from '@/lib/report';
import { useStore } from '@/lib/store';
import { Body, Button, Card, H2, Label, Screen } from '@/ui/kit';
import { radius, space, useColors } from '@/ui/theme';

export default function Settings() {
  const c = useColors();
  const store = useStore();
  const { child, entries, emergencyNumber } = store;
  const [name, setName] = useState(child?.name ?? '');
  const [dob, setDob] = useState(child?.dob ?? '');
  const [num, setNum] = useState(emergencyNumber);

  const input = { borderColor: c.line, borderWidth: 1.5, borderRadius: radius.s, padding: space.m, fontSize: 16, color: c.ink } as const;
  const childChanged = child && (name.trim() !== child.name || dob !== child.dob);
  const childOk = name.trim().length > 0 && isValidISO(dob) && dob <= localISO();

  const exportCSV = () => Share.share({ message: entriesCSV(entries), title: 'morsel-entries.csv' });

  const confirmWipe = () =>
    Alert.alert('Delete all data?', `This removes ${child?.name ?? 'your child'}'s profile and all ${entries.length} entries from this phone. It cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete everything',
        style: 'destructive',
        onPress: async () => {
          await store.wipe();
          router.replace('/onboarding');
        },
      },
    ]);

  return (
    <Screen title="Settings">
      <Card style={{ gap: space.s }}>
        <H2>Child</H2>
        <Label>First name</Label>
        <TextInput value={name} onChangeText={setName} style={input} />
        <Label>Date of birth (YYYY-MM-DD)</Label>
        <TextInput value={dob} onChangeText={setDob} style={input} keyboardType="numbers-and-punctuation" maxLength={10} />
        {child ? <Body muted style={{ fontSize: 13 }}>{ageLabel(child.dob)} today</Body> : null}
        {childChanged ? <Button title="Save" onPress={() => store.saveChild({ name: name.trim(), dob })} disabled={!childOk} /> : null}
      </Card>

      <Card style={{ gap: space.s }}>
        <H2>Emergency number</H2>
        <Body muted style={{ fontSize: 14 }}>Shown when you describe a serious reaction. Use your local number, such as 911, 999, 112 or 000.</Body>
        <TextInput value={num} onChangeText={setNum} style={input} keyboardType="phone-pad" maxLength={6} />
        {num !== emergencyNumber && num.trim() ? <Button title="Save" onPress={() => store.setEmergencyNumber(num.trim())} /> : null}
      </Card>

      <Card style={{ gap: space.s }}>
        <H2>Your data</H2>
        <Body muted style={{ fontSize: 14 }}>Everything is stored only on this phone. Nothing is sent anywhere unless you share it.</Body>
        <Button title={`Export ${entries.length} entries as CSV`} kind="ghost" onPress={exportCSV} disabled={!entries.length} />
        <Button title="Delete all data" kind="danger" onPress={confirmWipe} />
      </Card>

      <Card style={{ backgroundColor: c.badSoft, borderColor: c.badSoft }}>
        <H2 style={{ color: c.bad }}>Signs of a serious reaction</H2>
        <Body>
          Swelling of the lips, tongue or face, trouble breathing or wheezing, repeated vomiting, or sudden paleness or floppiness. Call emergency
          services right away and follow your child&apos;s action plan.
        </Body>
      </Card>

      <Body muted style={{ fontSize: 12 }}>
        Morsel 1.0 · Morsel records what you enter. It does not diagnose, treat or prevent any condition, and it does not replace advice from your
        pediatrician or allergist.
      </Body>
    </Screen>
  );
}

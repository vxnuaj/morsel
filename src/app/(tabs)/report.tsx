import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useMemo, useState } from 'react';
import { Alert, Share, Text, View } from 'react-native';

import { nameOf } from '@/lib/allergens';
import { ageLabel } from '@/lib/dates';
import { reportHTML, reportText } from '@/lib/report';
import { allStats } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { Body, Button, Card, Divider, Label, Row, Screen } from '@/ui/kit';
import { fonts, space, useColors } from '@/ui/theme';

export default function Report() {
  const c = useColors();
  const { child, entries, plan } = useStore();
  const stats = useMemo(() => allStats(entries, plan), [entries, plan]);
  const [busy, setBusy] = useState(false);

  if (!child) return null;

  const sharePDF = async () => {
    setBusy(true);
    try {
      const { uri } = await Print.printToFileAsync({ html: reportHTML(child, entries, plan) });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Allergen summary' });
      } else {
        Alert.alert('Sharing is not available on this device');
      }
    } catch (e) {
      Alert.alert('Could not create the PDF', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const shareText = () => Share.share({ message: reportText(child, entries, plan) });

  return (
    <Screen title="Allergist report" subtitle={`${child.name} · ${ageLabel(child.dob)}`}>
      <Body muted>First and latest dates, how often, and every reaction you logged. Share it before an appointment or show this screen.</Body>

      <Card style={{ paddingVertical: space.s, gap: 0 }}>
        <Row style={{ paddingVertical: space.s, flexWrap: 'nowrap' }}>
          <Label style={{ flex: 1.3 }}>Allergen</Label>
          <Label style={{ flex: 1.2 }}>First</Label>
          <Label style={{ flex: 1.2 }}>Latest</Label>
          <Label style={{ flex: 0.7, textAlign: 'right' }}>Times</Label>
        </Row>
        {stats.map((s) => (
          <View key={s.key}>
            <Divider />
            <View style={{ paddingVertical: space.s + 2, gap: 4 }}>
              <Row style={{ flexWrap: 'nowrap' }}>
                <Text style={{ flex: 1.3, fontWeight: '700', color: c.ink }}>{nameOf(s.key)}</Text>
                <Mono style={{ flex: 1.2 }}>{s.first ? s.first.slice(5) : '—'}</Mono>
                <Mono style={{ flex: 1.2 }}>{s.last ? s.last.slice(5) : '—'}</Mono>
                <Mono style={{ flex: 0.7, textAlign: 'right' }}>{s.entries.length || '—'}</Mono>
              </Row>
              {s.reactions.map((r) => (
                <Text key={r.id} style={{ color: r.reaction === 'severe' ? c.bad : c.warn, fontSize: 13 }}>
                  {r.date.slice(5)} · {r.reaction === 'severe' ? 'serious' : 'mild'}: {r.text}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </Card>

      <Button title={busy ? 'Making PDF…' : 'Share as PDF'} onPress={sharePDF} disabled={busy} />
      <Button title="Share as text" kind="ghost" onPress={shareText} />
      <Body muted style={{ fontSize: 12 }}>Built from what you entered. Morsel does not diagnose allergies or say what caused a reaction.</Body>
    </Screen>
  );
}

function Mono({ children, style }: { children: React.ReactNode; style?: object }) {
  const c = useColors();
  return <Text style={[{ fontFamily: fonts.mono, fontSize: 13, color: c.ink, fontVariant: ['tabular-nums'] }, style]}>{children}</Text>;
}

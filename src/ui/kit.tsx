import { ReactNode } from 'react';
import { Linking, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Reaction } from '@/lib/parse';
import type { Day, Status } from '@/lib/stats';
import { STATUS_LABEL } from '@/lib/stats';

import { fonts, Palette, radius, space, useColors } from './theme';

export function Screen({ title, subtitle, children, tabbed = true }: { title?: string; subtitle?: string; children: ReactNode; tabbed?: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{
        paddingTop: tabbed ? insets.top + space.l : space.l,
        paddingBottom: insets.bottom + 96,
        paddingHorizontal: space.l,
        gap: space.l,
      }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive">
      {title ? (
        <View style={{ gap: 2 }}>
          {subtitle ? <Label>{subtitle}</Label> : null}
          <H1>{title}</H1>
        </View>
      ) : null}
      {children}
    </ScrollView>
  );
}

export function H1({ children }: { children: ReactNode }) {
  const c = useColors();
  return <Text style={{ fontFamily: fonts.display, fontSize: 32, fontWeight: '800', color: c.ink, letterSpacing: -0.5 }}>{children}</Text>;
}

export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: c.ink }, style]}>{children}</Text>;
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ fontSize: 15, lineHeight: 21, color: muted ? c.muted : c.ink }, style]}>{children}</Text>;
}

export function Label({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return (
    <Text style={[{ fontFamily: fonts.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: c.muted }, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const c = useColors();
  const base: ViewStyle = { backgroundColor: c.surface, borderRadius: radius.m, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, padding: space.l, gap: space.s };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [base, style, pressed && { opacity: 0.7 }]} accessibilityRole="button">
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const bg = kind === 'primary' ? c.accent : kind === 'danger' ? c.bad : 'transparent';
  const fg = kind === 'primary' ? c.accentInk : kind === 'danger' ? '#fff' : c.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius.pill,
          paddingVertical: 13,
          paddingHorizontal: space.l,
          alignItems: 'center',
          borderWidth: kind === 'ghost' ? 1.5 : 0,
          borderColor: c.line,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
        style,
      ]}>
      <Text style={{ color: fg, fontWeight: '600', fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, tone }: { label: string; selected?: boolean; onPress?: () => void; tone?: keyof Palette }) {
  const c = useColors();
  const color = tone ? c[tone] : c.accent;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        paddingVertical: 7,
        paddingHorizontal: 12,
        borderRadius: radius.pill,
        borderWidth: 1.5,
        borderColor: selected ? color : c.line,
        backgroundColor: selected ? color : 'transparent',
        opacity: pressed ? 0.7 : 1,
      })}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: selected ? (tone ? c.surface : c.accentInk) : c.muted }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s, alignItems: 'center' }, style]}>{children}</View>;
}

export function ReactionPill({ r }: { r: Reaction }) {
  const c = useColors();
  const [bg, fg, t] = r === 'none' ? [c.okSoft, c.ok, 'No reaction'] : r === 'mild' ? [c.warnSoft, c.warn, 'Mild'] : [c.badSoft, c.bad, 'Serious'];
  return <Pill bg={bg} fg={fg} text={t} />;
}

export function StatusPill({ s, due }: { s: Status; due?: boolean }) {
  const c = useColors();
  if (due) return <Pill bg={c.warnSoft} fg={c.warn} text="Due" />;
  const [bg, fg] = s === 'not' ? [c.sunk, c.muted] : s === 'intro' ? [c.accentSoft, c.accent] : s === 'regular' ? [c.okSoft, c.ok] : [c.warnSoft, c.warn];
  return <Pill bg={bg} fg={fg} text={STATUS_LABEL[s]} />;
}

export function Pill({ bg, fg, text }: { bg: string; fg: string; text: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{text}</Text>
    </View>
  );
}

export function Ticks({ days, height = 16 }: { days: Day[]; height?: number }) {
  const c = useColors();
  const color = (d: Day) => (d === 'on' ? c.accent : d === 'mild' ? c.warn : d === 'severe' ? c.bad : c.sunk);
  return (
    <View style={{ flexDirection: 'row', gap: 3 }} accessibilityLabel={`${days.filter(Boolean).length} of the last 14 days`}>
      {days.map((d, i) => (
        <View key={i} style={{ flex: 1, height, borderRadius: 3, backgroundColor: color(d) }} />
      ))}
    </View>
  );
}

export function EmergencyBanner({ number }: { number: string }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.badSoft, borderRadius: radius.m, padding: space.l, gap: space.m }} accessibilityRole="alert">
      <Text style={{ color: c.bad, fontWeight: '700', fontSize: 16 }}>This may be a serious reaction</Text>
      <Text style={{ color: c.ink, fontSize: 15, lineHeight: 21 }}>
        Swelling, breathing trouble, repeated vomiting or floppiness can be anaphylaxis. Use epinephrine if prescribed, follow your
        child&apos;s action plan and call emergency services now. You can log it afterwards.
      </Text>
      <Button kind="danger" title={`Call ${number}`} onPress={() => Linking.openURL(`tel:${number}`)} />
    </View>
  );
}

export function Divider() {
  const c = useColors();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.line }} />;
}

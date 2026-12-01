import { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatMessage, mockReply, SUGGESTIONS } from '@/lib/mockChat';
import { useStore } from '@/lib/store';
import { Body, Chip, EmergencyBanner, H1, Label, Row } from '@/ui/kit';
import { radius, space, useColors } from '@/ui/theme';

// Height of the floating native tab bar the input has to clear when the keyboard is down.
const TAB_BAR = Platform.select({ ios: 64, default: 80 });

let nextId = 0;
const newId = () => String(++nextId);

export default function Chat() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { child, entries, plan, emergencyNumber } = useStore();
  const name = child?.name ?? 'your child';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKbOpen(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKbOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || thinking) return;
    setMessages((m) => [...m, { id: newId(), role: 'user', text: t }]);
    setDraft('');
    setThinking(true);
    setTimeout(() => {
      setMessages((m) => [...m, { id: newId(), ...mockReply(t, name, entries, plan) }]);
      setThinking(false);
    }, 700);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + space.l, paddingHorizontal: space.l, paddingBottom: space.s, gap: 2 }}>
        <Label>Preview · not connected to AI yet</Label>
        <H1>Ask Morsel</H1>
      </View>

      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: space.l, gap: space.m, flexGrow: 1 }}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        {messages.length === 0 ? (
          <View style={{ gap: space.m, flex: 1, justifyContent: 'flex-end' }}>
            <Body muted>
              Ask about {name}&apos;s log, what&apos;s due, or ideas for the next allergen. Answers come from what you&apos;ve logged.
            </Body>
            <Row>
              {SUGGESTIONS.map((s) => (
                <Chip key={s} label={s} onPress={() => send(s)} />
              ))}
            </Row>
          </View>
        ) : (
          messages.map((m) => <Bubble key={m.id} m={m} emergencyNumber={emergencyNumber} />)
        )}
        {thinking ? <Typing /> : null}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: space.s,
          paddingHorizontal: space.l,
          paddingTop: space.s,
          paddingBottom: kbOpen ? space.s : insets.bottom + TAB_BAR,
          backgroundColor: c.bg,
        }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={`Ask about ${name}…`}
          placeholderTextColor={c.muted}
          multiline
          style={{
            flex: 1,
            maxHeight: 120,
            backgroundColor: c.surface,
            borderColor: c.line,
            borderWidth: 1.5,
            borderRadius: radius.l,
            paddingHorizontal: space.l,
            paddingTop: 11,
            paddingBottom: 11,
            fontSize: 16,
            color: c.ink,
          }}
          accessibilityLabel="Message"
        />
        <Pressable
          onPress={() => send(draft)}
          disabled={!draft.trim() || thinking}
          accessibilityRole="button"
          accessibilityLabel="Send"
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: c.accent,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: !draft.trim() || thinking ? 0.35 : pressed ? 0.7 : 1,
          })}>
          <Text style={{ color: c.accentInk, fontSize: 20, fontWeight: '700', marginTop: -2 }}>↑</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ m, emergencyNumber }: { m: ChatMessage; emergencyNumber: string }) {
  const c = useColors();
  const mine = m.role === 'user';
  return (
    <View style={{ alignItems: mine ? 'flex-end' : 'flex-start', gap: space.s }}>
      <View
        style={{
          maxWidth: '85%',
          backgroundColor: mine ? c.accent : c.surface,
          borderColor: c.line,
          borderWidth: mine ? 0 : 1,
          borderRadius: radius.l,
          borderBottomRightRadius: mine ? 6 : radius.l,
          borderBottomLeftRadius: mine ? radius.l : 6,
          paddingHorizontal: space.l,
          paddingVertical: space.m,
        }}>
        <Text style={{ color: mine ? c.accentInk : c.ink, fontSize: 16, lineHeight: 22 }}>{m.text}</Text>
      </View>
      {m.urgent ? (
        <View style={{ alignSelf: 'stretch' }}>
          <EmergencyBanner number={emergencyNumber} />
        </View>
      ) : null}
    </View>
  );
}

function Typing() {
  const c = useColors();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        gap: 5,
        backgroundColor: c.surface,
        borderColor: c.line,
        borderWidth: 1,
        borderRadius: radius.l,
        borderBottomLeftRadius: 6,
        paddingHorizontal: space.l,
        paddingVertical: 15,
      }}
      accessibilityLabel="Morsel is typing">
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.muted, opacity: 0.4 + i * 0.2 }} />
      ))}
    </View>
  );
}

import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { analyze, MAX_LENGTH, type Result } from '../engine/analyze';
import { Button } from './Button';
import { ResultView } from './ResultView';
import { space, type, useTheme } from './theme';

const LOOKS_FOR = [
  'Requests for codes, passwords or card details',
  'Pressure, threats and prizes you never entered',
  'Fake links that imitate real companies',
];

export function ScamCheckScreen() {
  const t = useTheme();
  const scheme = useColorScheme();
  const [text, setText] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [focused, setFocused] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  const check = (value = text) => {
    if (!value.trim()) return;
    Keyboard.dismiss();
    setResult(analyze(value));
    setNote(value.length > MAX_LENGTH ? 'The message was very long, so only the first part was checked.' : null);
    requestAnimationFrame(() => scroll.current?.scrollTo({ y: 0, animated: !reduceMotion }));
  };

  const paste = async () => {
    try {
      const value = await Clipboard.getStringAsync();
      if (!value.trim()) {
        setNote('There is nothing to paste. Copy the message first, then tap Paste.');
        return;
      }
      setText(value);
      check(value);
    } catch {
      setNote('Your phone did not allow pasting. Long-press the box and choose Paste instead.');
    }
  };

  const clear = () => {
    setText('');
    setResult(null);
    setNote(null);
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
        >
          <Text style={[type.label, { color: t.accent }]}>SCAM CHECK</Text>
          <Text style={[type.display, { color: t.text, marginTop: space.s }]} accessibilityRole="header">
            Is this message a scam?
          </Text>
          <Text style={[type.body, { color: t.textDim, marginTop: space.s }]}>
            Paste a text, email or link. It is checked on your phone and never sent anywhere.
          </Text>

          <View
            style={[
              styles.inputCard,
              { backgroundColor: t.surface, borderColor: focused ? t.accent : t.border },
            ]}
          >
            <TextInput
              value={text}
              onChangeText={(v) => {
                setText(v);
                if (note) setNote(null);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Paste the message here"
              placeholderTextColor={t.textDim}
              multiline
              textAlignVertical="top"
              autoCorrect={false}
              autoCapitalize="none"
              accessibilityLabel="Message to check"
              selectionColor={t.accent}
              style={[type.body, styles.input, { color: t.text }]}
            />
            <View style={styles.actions}>
              <Button label="Paste" icon="clipboard-outline" onPress={paste} hint="Pastes and checks the copied message" reduceMotion={reduceMotion} />
              {text.length > 0 && (
                <Button label="Clear" kind="quiet" onPress={clear} reduceMotion={reduceMotion} />
              )}
              <View style={styles.flex} />
              <Button
                label="Check"
                kind="primary"
                icon="shield-checkmark-outline"
                onPress={() => check()}
                disabled={!text.trim()}
                reduceMotion={reduceMotion}
              />
            </View>
          </View>

          {note ? (
            <Text style={[type.footnote, { color: t.risk.medium, marginTop: space.s }]} accessibilityLiveRegion="polite">
              {note}
            </Text>
          ) : null}

          <View style={{ marginTop: space.l }}>
            {result ? (
              <ResultView result={result} reduceMotion={reduceMotion} />
            ) : (
              <View style={[styles.empty, { borderColor: t.border }]}>
                <Text style={[type.label, { color: t.textDim }]}>WHAT IT LOOKS FOR</Text>
                {LOOKS_FOR.map((l) => (
                  <Text key={l} style={[type.callout, { color: t.text, marginTop: space.s }]}>
                    • {l}
                  </Text>
                ))}
              </View>
            )}
          </View>

          <Text style={[type.footnote, { color: t.textDim, marginTop: space.xxl, textAlign: 'center' }]}>
            Works offline. Free and open source.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: space.xl, paddingBottom: space.xxxl },
  inputCard: { marginTop: space.xl, borderRadius: 20, borderWidth: 1, padding: space.m },
  input: { minHeight: 144, maxHeight: 280, padding: space.s },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.s },
  empty: { borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', padding: space.l },
});

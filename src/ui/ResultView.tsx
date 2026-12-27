import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from 'react-native';
import type { Level, Result } from '../engine/analyze';
import { space, type, useTheme } from './theme';

const ICONS: Record<Level, keyof typeof Ionicons.glyphMap> = {
  high: 'alert-circle-outline',
  medium: 'warning-outline',
  low: 'information-circle-outline',
  none: 'checkmark-circle-outline',
};

interface Props {
  result: Result;
  reduceMotion: boolean;
}

/** The verdict, the warning signs, the links and what to do. */
export function ResultView({ result, reduceMotion }: Props) {
  const t = useTheme();
  const appear = useRef(new Animated.Value(0)).current;
  const color = t.risk[result.level];

  useEffect(() => {
    appear.setValue(0);
    const anim = reduceMotion
      ? Animated.timing(appear, { toValue: 1, duration: 150, useNativeDriver: true })
      : Animated.spring(appear, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 0 });
    anim.start();
    const count = result.signs.length;
    AccessibilityInfo.announceForAccessibility(
      `${result.headline}. ${count === 0 ? 'No warning signs.' : `${count} warning ${count === 1 ? 'sign' : 'signs'}.`}`,
    );
    return () => anim.stop();
  }, [result, reduceMotion, appear]);

  const translateY = reduceMotion ? 0 : appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
  const odd = result.links.filter((l) => l.notes.length > 0);

  return (
    <Animated.View style={{ opacity: appear, transform: [{ translateY }] }} accessibilityLiveRegion="polite">
      <View style={[styles.verdict, { backgroundColor: t.riskTint[result.level], borderColor: color }]}>
        <Ionicons name={ICONS[result.level]} size={32} color={color} />
        <View style={styles.flex}>
          <Text style={[type.title, { color: t.text }]} accessibilityRole="header">
            {result.headline}
          </Text>
          <Text style={[type.footnote, { color: t.textDim, marginTop: space.xs }]}>
            {result.signs.length === 0
              ? 'That does not prove it is safe.'
              : `${result.signs.length} warning ${result.signs.length === 1 ? 'sign' : 'signs'} found`}
          </Text>
        </View>
      </View>

      {result.signs.length > 0 && (
        <Section title="Warning signs">
          {result.signs.map((s) => (
            <View key={s.id} style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
              <View style={styles.row}>
                <View style={[styles.dot, { backgroundColor: s.weight >= 4 ? t.risk.high : s.weight >= 2 ? t.risk.medium : t.risk.low }]} />
                <Text style={[type.headline, styles.flex, { color: t.text }]}>{s.title}</Text>
              </View>
              <Text style={[type.callout, { color: t.textDim, marginTop: space.s }]}>{s.why}</Text>
              {s.evidence ? (
                <View style={[styles.quote, { borderLeftColor: t.accent, backgroundColor: t.surface2 }]}>
                  <Text style={[type.footnote, { color: t.text }]} accessibilityLabel={`From the message: ${s.evidence}`}>
                    “{s.evidence}”
                  </Text>
                </View>
              ) : null}
            </View>
          ))}
        </Section>
      )}

      {odd.length > 0 && (
        <Section title="Links in the message">
          {odd.map((l) => (
            <View key={l.raw} style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
              <View style={styles.row}>
                <Ionicons name="link-outline" size={18} color={t.textDim} />
                <Text style={[type.headline, styles.flex, { color: t.text }]} selectable numberOfLines={2}>
                  {l.host}
                </Text>
              </View>
              {l.notes.map((n) => (
                <Text key={n} style={[type.callout, { color: t.textDim, marginTop: space.s }]}>
                  • {n}
                </Text>
              ))}
            </View>
          ))}
        </Section>
      )}

      <Section title="What to do">
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
          {result.advice.map((a, i) => (
            <View key={a} style={[styles.row, i > 0 && { marginTop: space.m }]}>
              <Text style={[type.headline, styles.num, { color: t.accent }]}>{i + 1}</Text>
              <Text style={[type.callout, styles.flex, { color: t.text }]}>{a}</Text>
            </View>
          ))}
        </View>
      </Section>
    </Animated.View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: space.xl }}>
      <Text style={[type.label, { color: t.textDim, marginBottom: space.s }]} accessibilityRole="header">
        {title.toUpperCase()}
      </Text>
      <View style={{ gap: space.s }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.s },
  verdict: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    padding: space.l,
    borderRadius: 20,
    borderWidth: 1,
  },
  card: { padding: space.l, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 7 },
  quote: { marginTop: space.m, paddingVertical: space.s, paddingHorizontal: space.m, borderLeftWidth: 2, borderRadius: 8 },
  num: { width: 20 },
});

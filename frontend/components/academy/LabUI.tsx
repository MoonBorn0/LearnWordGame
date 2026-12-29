import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { typography as t, palette as p } from '@/constants/theme';

export type LabProps = { onScore: (percent: number) => void };

export function Button({ title, action, active, primary, disabled }: {
  title: string; action: () => void; active?: boolean; primary?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" disabled={disabled}
    accessibilityState={{ disabled, selected: active }} onPress={action}
    style={({ pressed }) => [s.button, active && s.selected, primary && { backgroundColor: p.accent },
      (disabled || pressed) && { opacity: 0.55 }]}>
    <Text style={[s.text, primary && { ...t.button, color: p.background, textAlign: 'center' }]}>
      {active ? '✓  ' : ''}{title}
    </Text>
  </Pressable>;
}

export function Checklist({ labels, values, toggle }: {
  labels: string[]; values: boolean[]; toggle: (index: number) => void;
}) {
  return <View style={s.stack}>
    {labels.map((label, i) => <Button key={label} title={label} active={!!values[i]} action={() => toggle(i)} />)}
  </View>;
}

export const s = StyleSheet.create({
  stack: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  panel: { backgroundColor: p.surface, borderRadius: 18, padding: 16, gap: 12 },
  button: { padding: 13, minHeight: 46, justifyContent: 'center', backgroundColor: p.cardMuted, borderRadius: 14, borderWidth: 1, borderColor: p.border },
  selected: { borderColor: p.accent, backgroundColor: p.accentSoft },
  input: { ...t.body, color: p.text, backgroundColor: p.background, padding: 14, minHeight: 124, borderRadius: 12, borderColor: p.border, borderWidth: 1, textAlignVertical: 'top' },
  text: { ...t.body, color: p.text },
  muted: { ...t.body, color: p.textMuted },
  title: { ...t.title, color: p.text },
  heading: { ...t.cardTitle, color: p.text },
  label: { ...t.label, color: p.accent },
  alert: { ...t.label, color: p.secondary },
});

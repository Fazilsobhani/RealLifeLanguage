import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/ui';
import { textDirection } from '../../i18n/useI18n';
import { colors, radius } from '../../theme';
import type { QuizOption } from '../quiz/buildQuiz';

/** Answer options; once answered, the right one turns green and a wrong pick turns orange. */
export function ChoiceList({ options, correctId, picked, onPick, rtl }: {
  options: QuizOption[]; correctId: string; picked: string | null; onPick: (id: string) => void; rtl: boolean;
}) {
  const answered = picked !== null;
  return (
    <View style={{ gap: 10, marginTop: 14 }}>
      {options.map(o => {
        const isRight = answered && o.id === correctId;
        const isWrong = answered && o.id === picked && o.id !== correctId;
        return (
          <Pressable
            key={o.id} disabled={answered} onPress={() => onPick(o.id)}
            style={({ pressed }) => [st.option, isRight && st.right, isWrong && st.wrong, pressed && { opacity: 0.85 }]}
            accessibilityRole="button" accessibilityState={{ disabled: answered, selected: picked === o.id }}
          >
            <View style={{ flex: 1 }}>
              <Text style={[st.text, textDirection(rtl)]}>{o.label}</Text>
              {o.transliteration ? <Text style={st.translit}>{o.transliteration}</Text> : null}
            </View>
            {isRight ? <Icon name="checkmark-circle" size={24} color={colors.success} /> : null}
            {isWrong ? <Icon name="close-circle" size={24} color={colors.warning} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 15, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface,
  },
  right: { borderColor: colors.success, backgroundColor: colors.successWash },
  wrong: { borderColor: colors.warning, backgroundColor: colors.warningWash },
  text: { fontSize: 16, lineHeight: 23, color: colors.ink, fontWeight: '600' },
  translit: { fontSize: 12, fontStyle: 'italic', color: colors.muted, marginTop: 2 },
});

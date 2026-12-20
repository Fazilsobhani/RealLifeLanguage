import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ListenButton, RegisterBadge } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import type { Expression } from '../../content/types';
import { meaningLanguageFor } from '../../i18n/strings';
import { textDirection, useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { colors, radius } from '../../theme';

/** Full card for one expression: text, pronunciation, meaning, usage and culture notes. */
export function ExpressionCard({ expression, compact = false }: { expression: Expression; compact?: boolean }) {
  const { state, dispatch } = useAppState();
  const { t, ui, align } = useI18n();
  const language = getLanguage(expression.languageId);
  const isSaved = state.saved.includes(expression.key);
  const hear = expression.concept.role === 'hear';
  const meaningLanguage = meaningLanguageFor(ui, expression.languageId);

  return (
    <View style={[st.card, compact && st.cardCompact]}>
      <View style={st.top}>
        <View style={[st.roleTag, hear && st.roleTagHear]}>
          <Text style={[st.roleText, hear && st.roleTextHear]}>{hear ? t.youHear : t.youSay}</Text>
        </View>
        <RegisterBadge register={expression.register} />
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={() => dispatch({ type: 'toggleSaved', key: expression.key })}
          style={st.save} accessibilityRole="button" accessibilityState={{ selected: isSaved }}
          accessibilityLabel={isSaved ? t.savedDone : t.save}
        >
          <Text style={st.saveText}>{isSaved ? '★' : '☆'} {isSaved ? t.savedDone : t.save}</Text>
        </Pressable>
      </View>

      <Text style={[st.target, compact && st.targetCompact, textDirection(language.rtl)]}>{expression.text}</Text>
      {expression.transliteration ? (
        <Text style={st.translit}>{expression.transliteration}</Text>
      ) : null}
      <View style={{ marginTop: 12 }}>
        <ListenButton text={expression.text} languageTag={language.speechTag} />
      </View>

      <View style={st.divider} />
      <Text style={[st.label, align]}>{t.meaning}</Text>
      <Text style={[st.meaning, textDirection(meaningLanguage === 'fa')]}>{expression.concept.meaning[meaningLanguage]}</Text>

      {!compact && (
        <View style={st.note}>
          <Text style={[st.noteTitle, align]}>✦ {hear ? t.hearUsage : t.usage}</Text>
          <Text style={[st.noteText, align]}>{expression.concept.usage[ui]}</Text>
        </View>
      )}
      {expression.culture ? (
        <View style={[st.note, st.culture]}>
          <Text style={[st.noteTitle, st.cultureTitle, align]}>◉ {t.culture}</Text>
          <Text style={[st.noteText, align]}>{expression.culture[ui]}</Text>
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  card: {
    backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 20, marginTop: 16,
    shadowColor: colors.ink, shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  cardCompact: { padding: 16, marginTop: 12, shadowOpacity: 0, elevation: 0 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  roleTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, backgroundColor: colors.goldWash },
  roleTagHear: { backgroundColor: colors.surfaceCool },
  roleText: { fontSize: 10, fontWeight: '900', color: colors.goldDark, letterSpacing: 0.6 },
  roleTextHear: { color: '#3D6A8A' },
  save: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: colors.surfaceMuted },
  saveText: { fontSize: 11, color: '#947032', fontWeight: '800' },
  target: { fontSize: 25, lineHeight: 36, fontWeight: '800', color: colors.ink, marginTop: 20 },
  targetCompact: { fontSize: 19, lineHeight: 28, marginTop: 14 },
  translit: { fontSize: 13, color: colors.goldDark, marginTop: 6, fontStyle: 'italic' },
  divider: { height: 1, backgroundColor: '#EEEAE2', marginVertical: 18 },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 1.4, color: '#9B9B95', textTransform: 'uppercase' },
  meaning: { fontSize: 16, lineHeight: 26, color: colors.inkSoft, marginTop: 6 },
  note: { backgroundColor: '#F8F5EE', borderRadius: 12, padding: 14, marginTop: 16 },
  culture: { backgroundColor: colors.surfaceCool },
  noteTitle: { fontSize: 11, fontWeight: '900', color: colors.goldDark },
  cultureTitle: { color: '#3D6A8A' },
  noteText: { fontSize: 13, lineHeight: 20, color: '#5F6A75', marginTop: 5 },
});

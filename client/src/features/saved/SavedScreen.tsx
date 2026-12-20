import React from 'react';
import { Text, View } from 'react-native';
import { CountryFlag } from '../../components/CountryFlag';
import { Screen, SectionHeader, shared } from '../../components/ui';
import { getLanguage } from '../../content/languages';
import { getExpressionByKey } from '../../content/repository';
import type { Expression, LanguageId } from '../../content/types';
import { useI18n } from '../../i18n/useI18n';
import { useAppState } from '../../state/AppState';
import { ExpressionCard } from '../lesson/ExpressionCard';

export function SavedScreen() {
  const { state } = useAppState();
  const { t, num, align } = useI18n();

  const expressions = state.saved.map(getExpressionByKey).filter((e): e is Expression => e !== null);
  const byLanguage = new Map<LanguageId, Expression[]>();
  for (const e of expressions) byLanguage.set(e.languageId, [...(byLanguage.get(e.languageId) ?? []), e]);

  return (
    <Screen>
      <SectionHeader title={`${t.saved} (${num(expressions.length)})`} />
      {expressions.length === 0 ? <Text style={[shared.muted, align]}>{t.savedEmpty}</Text> : null}
      {[...byLanguage.entries()].map(([lang, list]) => (
        <View key={lang} style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CountryFlag id={lang} width={30} />
            <Text style={shared.smallGold}>{getLanguage(lang).name.toUpperCase()} · {num(list.length)}</Text>
          </View>
          {list.map(e => <ExpressionCard key={e.key} expression={e} compact />)}
        </View>
      ))}
    </Screen>
  );
}

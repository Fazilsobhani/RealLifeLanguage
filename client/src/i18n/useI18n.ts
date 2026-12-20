import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useAppState } from '../state/AppState';
import { STRINGS, formatNumber, meaningLanguageFor } from './strings';

const dir = StyleSheet.create({
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  ltr: { textAlign: 'left', writingDirection: 'ltr' },
});

/** Text direction for content written in a given language. */
export const textDirection = (rtl: boolean) => (rtl ? dir.rtl : dir.ltr);

export function useI18n() {
  const { state } = useAppState();
  const ui = state.interfaceLanguage;
  return useMemo(() => {
    const rtl = ui === 'fa';
    return {
      t: STRINGS[ui],
      ui,
      rtl,
      align: textDirection(rtl),
      num: (n: number | string) => formatNumber(n, ui),
      meaningLang: meaningLanguageFor(ui, state.learningLanguage),
    };
  }, [ui, state.learningLanguage]);
}

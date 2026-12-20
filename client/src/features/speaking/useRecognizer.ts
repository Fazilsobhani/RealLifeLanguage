import { useCallback, useEffect, useRef, useState } from 'react';
import { getRecognizer, isRecognitionAvailable } from '../../services/recognition';

export type RecognizerStatus = 'idle' | 'listening' | 'done' | 'error' | 'unavailable' | 'denied';

/**
 * Listens once in the given language and returns every alternative transcript.
 */
export function useRecognizer(languageTag: string) {
  const [status, setStatus] = useState<RecognizerStatus>(() => (isRecognitionAvailable() ? 'idle' : 'unavailable'));
  const [partial, setPartial] = useState('');
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const finalReceived = useRef(false);

  useEffect(() => {
    const recognizer = getRecognizer();
    if (!recognizer) return;
    const subs = [
      recognizer.addListener('result', event => {
        const texts = event.results.map(r => r.transcript).filter(Boolean);
        if (!texts.length) return;
        if (event.isFinal) {
          finalReceived.current = true;
          setAlternatives(texts);
          setPartial(texts[0]);
          setStatus('done');
        } else {
          setPartial(texts[0]);
        }
      }),
      recognizer.addListener('error', event => {
        if (event.error === 'aborted') return;
        setError(event.error === 'no-speech' ? 'no-speech' : event.message || event.error);
        setStatus(event.error === 'not-allowed' ? 'denied' : 'error');
      }),
      recognizer.addListener('end', () => {
        setStatus(s => (s === 'listening' ? (finalReceived.current ? 'done' : 'error') : s));
        setError(e => e ?? (finalReceived.current ? null : 'no-speech'));
      }),
    ];
    return () => subs.forEach(s => s.remove());
  }, []);

  useEffect(() => () => { try { getRecognizer()?.abort(); } catch { /* already stopped */ } }, []);

  const start = useCallback(async () => {
    const recognizer = getRecognizer();
    if (!recognizer || !isRecognitionAvailable()) { setStatus('unavailable'); return; }
    const permission = await recognizer.requestPermissionsAsync();
    if (!permission.granted) { setStatus('denied'); return; }
    finalReceived.current = false;
    setPartial('');
    setAlternatives([]);
    setError(null);
    setStatus('listening');
    recognizer.start({ lang: languageTag, interimResults: true, maxAlternatives: 5, continuous: false });
  }, [languageTag]);

  const stop = useCallback(() => {
    try { getRecognizer()?.stop(); } catch { /* not running */ }
  }, []);

  const reset = useCallback(() => {
    setPartial('');
    setAlternatives([]);
    setError(null);
    setStatus(isRecognitionAvailable() ? 'idle' : 'unavailable');
  }, []);

  return { status, partial, alternatives, error, start, stop, reset };
}

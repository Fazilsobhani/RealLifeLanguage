import assert from 'node:assert/strict';
import { LANGUAGE_IDS } from '../src/content/languages';
import { getExpressionByKey, getLesson } from '../src/content/repository';
import { SITUATION_IDS } from '../src/content/situations';
import { buildListening, buildQuiz, hasPassed } from '../src/features/quiz/buildQuiz';
import { ScriptedPartner } from '../src/features/roleplay/partner';
import { bestScore, gradeFor, similarity } from '../src/features/speaking/score';
import { dayKey, initialState, levelFor, migrateState, reducer, streak } from '../src/state/model';

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

async function main() {
  await test('every lesson resolves in every language', () => {
    for (const lang of LANGUAGE_IDS) {
      for (const s of SITUATION_IDS) {
        const lesson = getLesson(s, lang);
        assert.equal(lesson.expressions.length, lesson.situation.concepts.length, `${lang}/${s}`);
        assert.equal(lesson.dialogue.length, lesson.situation.dialogue.length, `${lang}/${s} dialogue`);
      }
    }
  });

  await test('quiz: one question per phrase, 4 unique options including the answer', () => {
    const lesson = getLesson('restaurant', 'it');
    const quiz = buildQuiz(lesson.expressions, 'fa', 42);
    assert.equal(quiz.length, lesson.expressions.length);
    for (const q of quiz) {
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options.map(o => o.id)).size, 4);
      assert.ok(q.options.some(o => o.id === q.correctOptionId));
    }
  });

  await test('quiz: hear → comprehension, say → production', () => {
    for (const q of buildQuiz(getLesson('travel', 'de').expressions, 'en', 7)) {
      assert.equal(q.kind, q.expression.concept.role === 'hear' ? 'understand' : 'produce');
    }
  });

  await test('listening questions are audio-only with meaning options', () => {
    const qs = buildListening(getLesson('health', 'zh').expressions, 'en', 3);
    for (const q of qs) {
      assert.equal(q.kind, 'listen');
      assert.ok(q.options.some(o => o.label === q.expression.concept.meaning.en));
    }
  });

  await test('quiz is deterministic for a seed; pass mark is 70%', () => {
    const lesson = getLesson('health', 'zh');
    assert.deepEqual(buildQuiz(lesson.expressions, 'en', 99), buildQuiz(lesson.expressions, 'en', 99));
    assert.equal(hasPassed(5, 7), true);
    assert.equal(hasPassed(4, 7), false);
    assert.equal(hasPassed(0, 0), false);
  });

  await test('speech scoring ignores case, punctuation and accents', () => {
    assert.equal(similarity('Il conto, per favore.', 'il conto per favore'), 100);
    assert.equal(similarity('¿Qué me recomienda?', 'que me recomienda'), 100);
    assert.equal(similarity('میشه منو رو ببینم؟', 'ميشه منو رو ببينم'), 100);
    assert.equal(similarity('我头疼。', '我头疼'), 100);
    assert.ok(similarity('Il conto, per favore.', 'il cono per favore') >= 85);
    assert.ok(similarity('Il conto, per favore.', 'buongiorno a tutti') < 60);
    assert.equal(gradeFor(90), 'great');
    assert.equal(gradeFor(70), 'close');
    assert.equal(gradeFor(30), 'retry');
    assert.equal(bestScore('Ho mal di testa.', ['o mal di festa', 'ho mal di testa']).score, 100);
  });

  await test('scripted role-play walks the whole dialogue', async () => {
    for (const lang of LANGUAGE_IDS) {
      for (const s of SITUATION_IDS) {
        const lesson = getLesson(s, lang);
        const partner = new ScriptedPartner(lesson, 5);
        let said = 0;
        let heard = 0;
        for (let guard = 0; guard < 50; guard++) {
          const step = await partner.next();
          heard += step.partnerLines.length;
          if (!step.prompt) break;
          assert.ok(step.prompt.options.some(o => o.key === step.prompt!.expected.key));
          assert.equal(new Set(step.prompt.options.map(o => o.key)).size, step.prompt.options.length);
          const wrong = step.prompt.options.find(o => o.key !== step.prompt!.expected.key)!;
          assert.equal((await partner.answer([wrong.text])).accepted, false, `${lang}/${s} wrong accepted`);
          assert.equal((await partner.answer([step.prompt.expected.text])).accepted, true, `${lang}/${s}`);
          said++;
        }
        assert.equal(said + heard, lesson.dialogue.length, `${lang}/${s}`);
      }
    }
  });

  await test('review quiz asks only about mistakes, with options from a wider pool', () => {
    const pool = getLesson('restaurant', 'es').expressions;
    const mistakes = [pool[2]];
    const qs = buildQuiz(mistakes, 'en', 11, 4, pool);
    assert.equal(qs.length, 1);
    assert.equal(qs[0].options.length, 4);
    assert.equal(qs[0].correctOptionId, mistakes[0].key);
  });

  await test('saved keys resolve back to expressions', () => {
    const e = getExpressionByKey('fa:r_bill');
    assert.ok(e);
    assert.equal(e.situationId, 'restaurant');
    assert.equal(getExpressionByKey('xx:nothing'), null);
  });

  await test('state migration: corrupt data, v1 quiz results, v2 round trip', () => {
    assert.deepEqual(migrateState(null), initialState);
    assert.deepEqual(migrateState({ version: 99 }), initialState);
    const v1 = migrateState({
      version: 1, learningLanguage: 'it', interfaceLanguage: 'fa', saved: ['it:r_bill', 7],
      results: { 'it:restaurant': { bestCorrect: 6, total: 7, passed: true, completedAt: 'x' } },
    });
    assert.equal(v1.version, 2);
    assert.equal(v1.learningLanguage, 'it');
    assert.deepEqual(v1.saved, ['it:r_bill']);
    assert.equal(v1.progress['it:restaurant:quiz'].passed, true);
    assert.deepEqual(migrateState(JSON.parse(JSON.stringify(v1))), v1);
  });

  await test('XP, daily totals, streak and levels', () => {
    let s = reducer(initialState, { type: 'earnXp', amount: 30, day: '2026-12-20' });
    s = reducer(s, { type: 'earnXp', amount: 20, day: '2026-12-20' });
    assert.equal(s.xp, 50);
    assert.equal(s.daily['2026-12-20'], 50);
    const today = new Date(2026, 11, 20);
    assert.equal(streak({ '2026-12-18': 5, '2026-12-19': 5, '2026-12-20': 5 }, today), 3);
    assert.equal(streak({ '2026-12-18': 5, '2026-12-19': 5 }, today), 2, 'streak survives until today ends');
    assert.equal(streak({ '2026-12-17': 5 }, today), 0);
    assert.equal(dayKey(today), '2026-12-20');
    assert.deepEqual(levelFor(0), { level: 1, current: 0, next: 100 });
    assert.equal(levelFor(100).level, 2);
    assert.equal(levelFor(250).level, 3);
  });

  console.log(`\n${passed} tests passed.`);
}

main().catch(err => { console.error(err); process.exit(1); });

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEMO_QUESTION_IDS,
  demoChatContent,
} from '../../artifacts/nextsphere-site/src/components/demo-chat/demoChatContent.ts';
import { trackConversionEvent } from '../../artifacts/nextsphere-site/src/lib/conversionEvents.ts';

test('guided demo has exactly the five approved topics in both languages', () => {
  assert.deepEqual([...DEMO_QUESTION_IDS], ['wifi', 'checkout', 'parking', 'luggage', 'host']);
  assert.equal(new Set(DEMO_QUESTION_IDS).size, 5);
  assert.deepEqual(Object.keys(demoChatContent).sort(), ['en', 'it']);
  for (const locale of ['it', 'en']) {
    assert.deepEqual(Object.keys(demoChatContent[locale].questions).sort(),
      [...DEMO_QUESTION_IDS].sort());
    for (const id of DEMO_QUESTION_IDS) {
      const entry = demoChatContent[locale].questions[id];
      assert.equal(typeof entry.question, 'string');
      assert.equal(typeof entry.answer, 'string');
      assert.ok(entry.question.trim().length > 5, `${locale}/${id} has a question`);
      assert.ok(entry.answer.trim().length > 15, `${locale}/${id} has a real example answer`);
      assert.doesNotMatch(entry.answer, /<[^>]+>|(?:https?:\/\/|mailto:|tel:)/);
    }
  }
});

test('switching languages preserves topic identity but localizes questions and answers', () => {
  for (const id of DEMO_QUESTION_IDS) {
    assert.notEqual(demoChatContent.it.questions[id].question, demoChatContent.en.questions[id].question);
    assert.notEqual(demoChatContent.it.questions[id].answer, demoChatContent.en.questions[id].answer);
  }
});

test('a demo question never enters dataLayer without statistics consent or replays later', () => {
  globalThis.window = { Cookiebot: { consent: { statistics: false } }, dataLayer: [] };
  globalThis.document = { getElementById: () => ({}) };
  const question = demoChatContent.it.questions.wifi.question;
  assert.equal(trackConversionEvent('demo_chat_question', { question }), false);
  assert.deepEqual(window.dataLayer, []);
  window.Cookiebot.consent.statistics = true;
  assert.deepEqual(window.dataLayer, []);
  assert.equal(trackConversionEvent('demo_chat_question', {
    question,
    contact: 'should-not-be-collected@example.com',
    visitor_id: 'must-not-be-collected',
  }), true);
  assert.deepEqual(window.dataLayer, [{ event: 'demo_chat_question', question }]);
  window.Cookiebot.consent.statistics = false;
  assert.equal(trackConversionEvent('demo_chat_question', {
    question: demoChatContent.it.questions.host.question,
  }), false);
  assert.equal(window.dataLayer.length, 1);
});

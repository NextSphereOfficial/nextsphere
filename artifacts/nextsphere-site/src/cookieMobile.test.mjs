import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('./cookie-mobile.css', import.meta.url), 'utf8');
const intro = ':has(#CybotCookiebotDialogNavDeclaration.CybotCookiebotDialogActive)';
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, declarations]) => ({ selector: selector.trim(), declarations }));

test('all mobile banner states neutralize native centering without forcing visibility', () => {
  const root = rules.find((rule) => rule.selector === '#CybotCookiebotDialog');
  assert.ok(root);
  assert.match(root.declarations, /transform:\s*none\s*!important/);
  assert.match(root.declarations, /max-height:\s*calc\(100dvh - 16px\)/);
  assert.doesNotMatch(root.declarations, /(?:^|[;\n])\s*(?:display|visibility):/);
  assert.ok(rules.every((rule) =>
    rule.selector !== '#CybotCookiebotDialog' || !/display:/.test(rule.declarations)));
});

test('compact controls and text rules never apply to expanded preferences', () => {
  const compact = rules.filter((rule) =>
    /DialogFooter|DialogBodyButtons|DialogBodyLevelButton|DialogBodyContentText/.test(rule.selector));
  assert.ok(compact.length > 5);
  for (const rule of compact) {
    for (const selector of rule.selector.split(',')) {
      assert.ok(selector.includes(intro), `Unscoped compact selector: ${selector}`);
    }
  }
  assert.doesNotMatch(css, /DialogBodyButtons(?:Wrapper)?\s*>\s*\*/);
});

test('intro footer and its native scrollbar wrappers reserve the button row', () => {
  const footer = rules.find((rule) => rule.selector.endsWith('#CybotCookiebotDialogFooter'));
  assert.match(footer?.declarations ?? '', /min-height:\s*48px\s*!important/);
  const wrappers = rules.find((rule) =>
    rule.selector.includes('#CybotCookiebotDialogFooter .CybotCookiebotScrollArea'));
  assert.match(wrappers?.declarations ?? '', /min-height:\s*38px\s*!important/);
  assert.match(wrappers?.declarations ?? '', /flex:\s*0 0 auto\s*!important/);
});

test('decline and accept buttons share equal prominence styling', () => {
  const equalRule = rules.find((rule) =>
    rule.selector.includes('#CybotCookiebotDialogBodyButtonDecline')
    && rule.selector.includes('#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll'));
  assert.ok(equalRule);
  assert.match(equalRule.declarations, /font-weight:\s*600\s*!important/);
  assert.match(equalRule.declarations, /opacity:\s*1\s*!important/);
});

test('the complete notice remains readable through the introductory scroller', () => {
  assert.doesNotMatch(css, /line-clamp|overflow:\s*hidden/);
  const content = rules.find((rule) => rule.selector.endsWith('#CybotCookiebotDialogTabContent'));
  assert.match(content?.declarations ?? '', /overflow:\s*auto\s*!important/);
  assert.match(content?.declarations ?? '', /min-height:\s*0\s*!important/);
});

test('intro uses native Customize rather than submitting an unseen selection', () => {
  const customize = rules.find((rule) =>
    rule.selector.endsWith('#CybotCookiebotDialogBodyLevelButtonCustomize'));
  const selection = rules.find((rule) =>
    rule.selector.endsWith('#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowallSelection'));
  assert.match(customize?.declarations ?? '', /display:\s*flex\s*!important/);
  assert.match(selection?.declarations ?? '', /display:\s*none\s*!important/);
  assert.ok(customize?.selector.includes(intro));
  assert.ok(selection?.selector.includes(intro));
});

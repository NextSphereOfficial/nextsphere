import assert from 'node:assert/strict';
import test from 'node:test';
import { platformUrlWithUtms } from '../../artifacts/nextsphere-site/src/lib/platformAttribution.ts';
import { trackConversionEvent, ctaPosition } from '../../artifacts/nextsphere-site/src/lib/conversionEvents.ts';
import { isValidSetupContact, setupIdempotencyKey, setupMail } from '../../artifacts/api-server/src/lib/setupLead.ts';
import { SubmitSetupLeadBody } from '../../lib/api-zod/src/generated/api.ts';

test('all conversion events require statistics consent; rejected events are not replayed', () => {
  globalThis.window = { Cookiebot: { consent: { statistics: false } }, dataLayer: [] };
  globalThis.document = { getElementById: () => ({}) };
  assert.equal(trackConversionEvent('generate_lead', { lead_type: 'form' }), false);
  assert.equal(window.dataLayer.length, 0);
  window.Cookiebot.consent.statistics = true;
  assert.equal(window.dataLayer.length, 0);
  assert.equal(trackConversionEvent('generate_lead', { lead_type: 'form', contact: 'private@example.com' }), true);
  assert.deepEqual(window.dataLayer, [{ event: 'generate_lead', lead_type: 'form' }]);
  window.Cookiebot.consent.statistics = false;
  assert.equal(trackConversionEvent('trial_click', { cta_position: 'hero' }), false);
  assert.equal(window.dataLayer.length, 1);
});

test('loading Cookiebot never falls back to stale legacy consent', () => {
  globalThis.window = { localStorage: { getItem: () => 'accepted' }, dataLayer: [] };
  globalThis.document = { getElementById: () => ({}) };
  assert.equal(trackConversionEvent('cta_click', { cta_id: 'free_trial', cta_position: 'nav' }), false);
});

test('every CTA location maps to the agreed four positions', () => {
  for (const [location, position] of [
    ['hero_primary', 'hero'], ['navbar_desktop', 'nav'], ['navbar_mobile', 'nav'],
    ['pricing', 'pricing'], ['demo', 'demo_end'],
  ]) assert.equal(ctaPosition(location), position);
});

test('platform links retain UTM fields without leaking arbitrary query parameters', () => {
  const result = new URL(platformUrlWithUtms(
    'https://app.nextsphere.it/?existing=1',
    '?utm_source=instagram&utm_campaign=Ospiti%20felici&utm_medium=paid_social&utm_content=video&email=private@example.com&fbclid=123',
  ));
  assert.equal(result.searchParams.get('utm_source'), 'instagram');
  assert.equal(result.searchParams.get('utm_campaign'), 'Ospiti felici');
  assert.equal(result.searchParams.get('existing'), '1');
  assert.equal(result.searchParams.has('email'), false);
  assert.equal(result.searchParams.has('fbclid'), false);
  assert.equal(platformUrlWithUtms('https://www.nextsphere.it/privacy-policy', '?utm_source=instagram'),
    'https://www.nextsphere.it/privacy-policy');
});

const lead = {
  propertyName: 'Struttura di test', contact: 'info@nextsphere.it', privacyConsent: true,
  locale: 'it', requestId: '12345678-1234-4234-a234-123456789012', website: '',
};

test('request contract requires explicit privacy consent and rejects a filled honeypot', () => {
  assert.equal(SubmitSetupLeadBody.safeParse(lead).success, true);
  for (const change of [{ privacyConsent: false }, { website: 'spam' }, { units: '50' }, { requestId: 'visitor-id' }]) {
    assert.equal(SubmitSetupLeadBody.safeParse({ ...lead, ...change }).success, false);
  }
});

test('contact is email OR phone, with matching safe validation', () => {
  for (const contact of ['info@nextsphere.it', '+39 333 1234567', '041-123456']) {
    assert.equal(isValidSetupContact(contact), true);
  }
  for (const contact of ['not an email', '12345', '<script>', '1'.repeat(21)]) {
    assert.equal(isValidSetupContact(contact), false);
  }
});

test('email safely escapes contents and does not place phone in reply-to', () => {
  const result = setupMail({ ...lead, propertyName: '<b>Casa</b>\nInjected: header' }, 'NextSphere <info@nextsphere.it>');
  assert.equal(result.to[0], 'info@nextsphere.it');
  assert.equal(result.reply_to, 'info@nextsphere.it');
  assert.ok(result.html.includes('&lt;b&gt;Casa&lt;/b&gt;'));
  assert.ok(!result.subject.includes('\n'));
  assert.equal(setupMail({ ...lead, contact: '+39 3331234567' }, 'sender@example.com').reply_to, undefined);
});

test('identical retries deduplicate, edited submission content does not collide', () => {
  const key = setupIdempotencyKey(lead.requestId, lead);
  assert.equal(setupIdempotencyKey(lead.requestId, lead), key);
  assert.notEqual(setupIdempotencyKey(lead.requestId, { ...lead, propertyName: 'Different' }), key);
});

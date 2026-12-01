# Assisted setup conversion journey

## What is available here

- Italian and English assisted-setup requests in the hero, navigation, pricing,
  demo end and pilot invitation.
- `POST /api/setup-leads` validates the form, privacy consent and honeypot,
  rate-limits requests and sends via the existing Resend connection.
- Destination: `info@nextsphere.it`; sender: existing `CONTACT_FROM_EMAIL`.
  Credentials remain managed by the connector, never in browser code.
- Fields remain in component memory on timeout, provider failure and modal
  close/reopen. They are not saved in analytics, cookies or local storage.
- A per-submission UUID and provider idempotency key avoid duplicated emails on
  transient retries. No persistent visitor identifier is created.

The browser reports success only after Resend accepts the email. This is not a
guarantee of inbox placement. Deployment must include the updated API server as
well as the static frontend; a Vercel frontend-only push does not update the
separate API service.

## Guided example chat

The `#demo` section now offers five fixed guest questions for the explicitly
fictional Casa Rossa, with equivalent Italian/English content and no AI or
network requests. The video remains available as a secondary option.
Each accepted question emits `demo_chat_question` through the consent-gated
helper. After two answers, the setup CTA opens the existing form; selecting a
question is not a lead. Restart and language changes clear pending responses.

## Excluded and external integrations

- The user chose not to add calendar booking because the contact form already
  covers this path. Do not add a booking option or embedded scheduler.
- `app.nextsphere.it` is a separate product/codebase. This workspace contains no
  completed-registration handler. Do not simulate `sign_up` on the website or
  when a user clicks a trial CTA.

## Analytics and platform integration

Requested conversion events are pushed to `dataLayer` only, after Cookiebot
Statistics consent (the legacy fallback is ignored while Cookiebot is loading).
Nothing is queued for retroactive replay before consent. GTM tag configuration
must still enforce Marketing consent for any forwarding to Meta; the existing
GTM, GA and Pixel bootstrap/gates were not replaced.

Events:

| Event | Parameters | Meaning |
| --- | --- | --- |
| `cta_click` | `cta_id`, `cta_position` | Intent, not a registration |
| `demo_open` | `source` | Video overlay opened, not video played |
| `contact_modal_open` | `cta_position` | Assisted setup opened |
| `generate_lead` | `lead_type: form` | Email provider accepted the request |
| `trial_click` | `cta_position` | Navigation intent to platform |
| `scroll_50` | none | Passed half the scrollable distance, once per document |

Positions are `hero`, `pricing`, `nav`, `demo_end`. No contact details enter these
events. Existing video playback metrics remain separately consent-gated; CTA
events are no longer sent directly to Vercel or the old CTA aggregation endpoint.
External GTM tags are not configured automatically by this code change.

Only `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` and
`utm_id` from the initial landing URL are copied to platform links, without new
storage. The platform must read and retain them according to its consent policy.

On the platform, emit the following **only after actual successful registration**
and after its Statistics consent check, deduplicated for that registration:

```js
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ event: 'sign_up' });
```

Do not put email, phone, name or other user-provided data in this payload.

## Verification

```sh
pnpm --filter @workspace/api-spec run codegen
pnpm --filter @workspace/scripts exec tsx --test tests/conversion.test.mjs
pnpm --filter @workspace/api-server run typecheck
pnpm --filter @workspace/nextsphere-site run typecheck
pnpm --filter @workspace/nextsphere-site run build
pnpm --filter @workspace/nextsphere-site run test:bundle
```

Cookiebot is configured for the public website. It may reject development
origins; that restriction must not be bypassed by disabling consent protection.
Mobile styling is limited to the first prompt, leaving expanded preferences
unconstrained.

# privacy-safe-analytics

Two small pieces I use to make a marketing site's analytics both **compliant** and **trustworthy**, without paying for a consent platform:

1. **`demo/consent.js`**: a dependency-free cookie banner that only *reports* the visitor's choice to the `dataLayer`. It never calls `gtag('consent', …)` itself, so all consent logic lives in Google Tag Manager, where it can be audited.
2. **`redact-url.js` / `gtm-variable.js`**: strip emails, tokens and access codes from URLs before they reach analytics, while keeping `utm_*`, `gclid` and your own parameters untouched.

## 1. Consent: the order that matters

```
Consent Initialization (fires before every other tag)
  └─ consent template tag: setDefaultConsentState
       - per region (e.g. EEA/UK/CH: everything "denied"; elsewhere: your choice)
       - wait_for_update: 500 ms
Banner (consent.js) reads the stored choice, or asks
  └─ dataLayer.push({ event: "consent_choice", analytics_storage, ad_storage, ad_user_data, ad_personalization, … })
Custom Event trigger "consent_choice"
  └─ consent template tag: updateConsentState with those four values
Google tag + GA4 events      → built-in consent checks
Meta / LinkedIn / other tags  → "Require additional consent" (e.g. ad_storage)
```

Use a consent-mode **template** tag (one that uses GTM's consent APIs; the Community Template Gallery has free ones) for the default and update steps. Don't use a Custom HTML tag that calls `gtag('consent', …)`. Google's own consent-debugging guide warns against that pattern.

**Sharing the choice across subdomains:** set `window.CONSENT_COOKIE_DOMAIN = ".example.com"` before loading `consent.js`, so a choice made on `www` also applies on `app`.

**Try the demo:** serve `demo/` over HTTP (cookies don't work on `file://`), for example `npx serve demo`, then click the banner and watch the `dataLayer` push. Reload, and the stored choice is pushed again without showing the banner.

What to test before publishing: for each region × choice (no interaction, accept, reject, analytics only), check the `gcs`/`gcd` values on Google hits, which tags fired or were held, and which cookies exist before and after the choice.

> Which regions need opt-in, and basic vs advanced consent mode, are business and legal decisions. This repo gives you the wiring, not legal advice.

## 2. URL redaction

```js
const { redactUrl } = require('./redact-url.js');
redactUrl('https://app.example.com/invite?utm_source=email&access_code=SYNTH-CODE-0002');
// → 'https://app.example.com/invite?utm_source=email&access_code=(redacted)'
```

- Keys on the deny-list are redacted, case-insensitive (`email`, `token`, `access_code`, `code`, `otp`, `password`, `session`, `reset`, …). You can pass your own list.
- Values that look like an email are redacted under any key, even URL-encoded (`ref=jane%40example.com`).
- Everything else is kept byte-for-byte, so campaign attribution survives.

In GTM, paste `gtm-variable.js` into a Custom JavaScript variable and use it as `page_location` in the Google tag's configuration. That's a configuration setting, not an extra event parameter. If you only use GA4, its built-in **Redact data → URL query parameters** setting does the same for GA4 alone. Other pixels (ads, visitor-ID tools) read the address bar themselves. The real fix for those is to keep secrets out of URLs in the first place.

## Tests

```bash
npm test
```

MIT licensed.

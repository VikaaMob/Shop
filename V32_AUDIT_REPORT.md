# VIKAA DUKAN PRO V32 — audit and repair report

## Repairs applied

1. **Manual stock save now uses the shared catalogue/wallet flow.** The old manual `saveStock` action wrote directly to Firestore and skipped the VIKAA master-record validation, plan listing checks, free-upload accounting and ₹5 first-listing wallet debit. It now calls `saveMobile()` like the shared import flow.
2. **Stock form validation improved.** Shop price must be a positive finite number; quantity must be a whole number at least zero; purchase cost cannot be negative. Zero purchase cost is accepted.
3. **Legacy shop compatibility.** Missing `team` arrays are handled as empty arrays in shop and admin dashboards instead of throwing when reading `.length` / `.includes()`.
4. **Accessibility and touch polish.** Added visible keyboard focus, disabled-button feedback, tap-highlight cleanup and reduced-motion handling.
5. **Cache versions bumped.** Updated shared stylesheet references to `style.css?v=39` and the shared dashboard script to `pro.js?v=24` so browsers fetch the repaired assets.

## Checks performed

- `node --check` passed for every standalone JavaScript file.
- `node --check` passed for every inline script extracted from all HTML pages.
- Reviewed page asset references, key shop/admin actions, plan/wallet save paths and Firestore rules relevant to stock, team and costs.

## Important production verification still required

This is a static/source audit. Firebase Authentication, Firestore transactions/rules, payment flows, live subscriptions, real device layouts and external CDN loading cannot be fully integration-tested without access to the live Firebase project and test accounts. In particular, listing-limit enforcement is currently client-side; Firestore rules cannot count existing stock documents in a normal rules expression. For tamper-resistant listing limits, move the create/debit operation to a trusted Cloud Function or other Admin SDK backend before treating the plan cap as a security boundary.

Deploy the updated HTML, JS and CSS together. No Firestore rules were changed in this repair package.

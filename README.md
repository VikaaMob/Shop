# V42 - zaroori
Extra salesman ID ₹5/din. Wallet rates Admin > Settings me badlein. Rules dobara Publish karein.

Purana phone ₹10/phone/din (bina plan, kam se kam 5). Plan limit ke upar naya phone ₹10. Rules dobara Publish karein.

`firestore.rules` ko Firebase Console me dobara Publish karein, tabhi dukan wala naya phone jod payega. Dukan naya phone jodti hai (duplicate check ke saath); admin > All phones me online rate aur photo dalta hai.
Plan: 299/449/849/1449, upload fee 0. Rules Publish karein, phir Admin > Settings > Plans & pricing me rate check karke Save plans dabayein.

# Mobile Dukan - setup (project: mobilemarket-e8122)
1. Firebase > Authentication > Sign-in method: "Email/Password" aur "Google" dono ON karo.
2. Firestore Database banao (production mode). `firestore.rules` ka poora text Rules me paste karke Publish karo.
3. Super admin: Authentication me apna user (email + password) banao. Firestore me collection `users`, document ID = aapka UID: role="super" (string), name (string), active=true (boolean).
4. `config.js` me apna WhatsApp number daalo (ADMIN_WA).
5. index.html, admin.html, shops.html, register.html, shop.html, style.css, config.js, qr.js https hosting par daalo.
6. Authentication > Settings > Authorized domains me apna domain jodo (warna Google login nahi chalega).

Grahak page hi home hai: index.html (purana shops.html link yahin bhejta hai). Dukan login aur naya registration: shop.html. Super admin: admin.html.
Check: grahak login -> mobile bharo -> super admin me "Grahak" list me dikhe.
Note: mobile number OTP se verify nahi hota.

## Delivery
Home delivery sirf request par, VikaaTech karta hai. Charge: 5 km ₹50, 10 km ₹100, 20 km ₹150, 30 km ₹200, 40 km ₹250; aage admin tay kare. Admin > Orders me rate badlein, har request par "Change charge".

## Language
Default is English; the button at the top switches to Hindi. Hindi text lives in lang.js: add new screen text there too.

## Ads
Ad ya to jode hue phone ka ho, ya usme https link ho. Bina dono wale purane ad grahak ko nahi dikhte.

## Update
`?v=` wali file (lang.js, pro.js, style.css...) badlo to uska number HTML me badha do.

## V19 update — VIKAA TEAM mobile master catalogue
- Only Super Admin (VIKAA TEAM) can create, edit or delete global mobile master records in `models`.
- Shop owners can select an active mobile with a VIKAA online reference price, then enter only their own shop price, private purchase cost and stock quantity.
- Shop listings continue to publish through the existing public shop sync. Shop owners cannot edit master mobile names, photos or online reference prices.
- Admin's existing shop management controls (create, edit/rename, block/unblock, plan controls and delete) are retained.
- Existing Firestore project and collections are retained; deploy the updated `firestore.rules` with Firebase CLI before publishing this version.


## V21 update — customer shopping + live salesman stock
- Customer home now has quick budget chips (under ₹10,000, ₹10,000–₹12,000, ₹12,000–₹15,000, ₹15,000–₹20,000) alongside detailed min/max, RAM, storage and sort filters.
- Shop and salesman dashboard has live shared shop inventory with model search, min/max budget, RAM and storage filters, model count and total matching units. Sales remain recorded against the signed-in salesman's UID.
- Super Admin > Settings can globally enable/disable shop purchase-cost entry and visibility. When disabled, the shop owner UI hides purchase-cost/profit and Firestore rules deny owner reads/writes to cost records. Existing records are retained.
- Deploy the updated `firestore.rules` to Firebase before publishing the updated site. Upload all changed files, including `admin.html`, `index.html`, `shop.html`, `pro.js`, `style.css`, `sw.js`, and `README.md`.

## V22 additions
- Super Admin: Shop activity dashboard with shop-wise views, call clicks, WhatsApp clicks, reserve/delivery clicks, searches, date filters, and CSV export.
- Customer page: records privacy-conscious engagement events without storing customer phone/email in analytics events.
- Shop owner and sales staff: stock summary now shows matching model count, total available units, and RAM/ROM-wise quantity breakdown; RAM/ROM filters compare numeric values reliably.
- Firestore rules: authenticated customer event creation is allowed with a strict field allowlist; only Super Admin can read/update/delete analytics events.

Analytics are engagement indicators, not proof of a completed sale. Existing historical actions are not backfilled; tracking begins after V22 is deployed and the updated Firestore rules are published.


## V23 – VIKAA Super Admin controls
- Admin Settings now includes platform feature switches, editable plan names/monthly prices/free salesman seats/descriptions, and shop-owner promotional offers.
- Plan catalogue is stored in `config/app.planCatalog` and synced into shop/registration pages on load. Firestore purchase flow reads the configured plan price with legacy fallback.
- Shop owners can see active VIKAA TEAM offers targeted to all shops or a specific plan.
- Admin can publish, turn off, and delete offers.
- `shopOffers` is readable by authenticated shop accounts only when active and targeted to their plan; writes are super-admin only.
- Feature switch values are stored in `config/app.features`. Pages can consume these flags for enforcement; existing purchase-cost toggle remains separately wired. Do not assume every switch hides/disables every UI until that page's feature gate is connected.

## V24 update — premium customer and salesman experience
- Removed the unrequested “free salesman seats” item from plan configuration and all plan descriptions/editors.
- Salesman login charging remains separate from the shop subscription: ₹10 per salesman login day, deducted once per salesman per local day from the shop wallet. Firestore rules now require the daily charge record for every salesman login; no plan includes free seats.
- Salesman dashboard now has a dedicated welcome/live-stock header, prominent model and unit totals, RAM/storage stock group pills, and improved inventory cards while retaining search, min/max budget, RAM and storage filters.
- Customer storefront now has a more polished shopping hero, local shop discovery heading, clearer budget filters, result count and premium product-card styling.
- Bumped CSS and dashboard script cache versions.

## Important deployment note
Publish the V24 `firestore.rules` with the updated files. Existing planCatalog entries may still contain legacy `freeSeats` fields in Firestore; V24 ignores them. Existing sales login charge records and wallet data are retained. Verify the live Firebase rules and login flow in the project before production use.


## V25 — Admin login diagnosis and recovery
- Admin login now distinguishes a missing Super Admin profile from a wrong role and Firestore permission/network errors.
- If Firebase Authentication accepts the login but `users/{uid}` is missing, the page displays the signed-in UID and the exact Firestore profile fields required.
- To authorize the VIKAA TEAM account, create `users/{AUTH_UID}` manually in Firebase Console with `role` string `super`, `name` string `VIKAA TEAM`, and `active` boolean `true`. Never expose a public self-service admin bootstrap.
- If the document exists with role `owner` or `sales`, use the correct admin Firebase account; do not promote an arbitrary account.
- Keep the existing Firestore rules. The Super Admin role is checked by rules using the `users/{uid}` profile.


## V26 — restore existing VIKAA TEAM admin login
- Preserves the existing Firebase Authentication admin account by allowlisting its exact UID in `admin.html` and `firestore.rules`.
- Fixes the case where Firebase Authentication succeeds but the legacy `users/{uid}` profile document is absent.
- No new admin account or changed UID is required. Deploy the V26 `firestore.rules` in Firebase Console before uploading the site files.
- The allowlisted account must still authenticate through Firebase Email/Password. Do not share its credentials.


## V27 Wallet + Monthly Plan update
- Monthly plan duration: 30 days.
- Website ₹299: 20 listing capacity, 0 salesman seats.
- Starter ₹450: 30 listing capacity, 2 salesman seats, 30 free uploads.
- Growth ₹850: 60 listing capacity, 5 salesman seats, 30 free upload credits.
- Business ₹1,450: 100 listing capacity, 8 salesman seats, 60 free upload credits.
- Registration offer ₹450 is credited to the approved shop wallet.
- First-time new mobile listing deducts ₹5 once; editing the same listing is free.
- Used mobile package purchase is ₹10 per slot once; legacy slots remain for 10 years.
- Removed ₹10 per-salesman-per-login-day charging. Salesman seats are included in the active plan.
- Admin can change plan price, mobile limit, seats and free upload credits from Plan Settings.
- Amazon/Flipkart automated live price refresh requires an authorized price feed/API; no unsupported scraping is claimed in this build.

- Growth/Business free upload credits are tracked per shop in `uploadUsed` and reset on paid plan renewal.
- Salesman access is limited by the active plan seat count; the former daily ₹10 login debit has been removed.


## V28 — shop-owner managed salesman accounts
- Shop owners can create salesman Firebase Authentication accounts from Shop Dashboard → Salesman Accounts.
- Each account is linked to the owner's shop in `users/{uid}` and appended to the shop `team` array in one Firestore batch.
- Salesman account capacity is checked against the active 30-day plan; Firestore rules independently enforce the seat limit and shop membership.
- The owner's primary Firebase session remains active because account creation uses a secondary Firebase app.
- Salesman login can be disabled/re-enabled by the owner through the team membership control.
- If Firestore profile/team creation fails after Firebase Auth account creation, the client attempts to delete the incomplete Auth account and shows the error.
- Salesman email is stored in the profile for display. Password reset by the owner is not included because it requires a secure backend / Admin SDK or a reset-email flow.

## V43 update
- Registration ₹990; first 20 shops ₹299 with ₹100 wallet credit. Free trial 15 days. All editable in Admin > Settings.
- Without plan (wallet): new phone ₹3/day, used phone ₹5/day, salesman ID ₹5/day. Owner login free.
- Deploy: publish firestore.rules, upload all files, then Admin > Save wallet rates and Save registration & trial once.
- Older README prices above are outdated.


## V50 — VIKKA TECH Local Market polish and fixes
- Fixed customer search analytics runtime error: matching rows are now computed before analytics reads them.
- Fixed nearby-shop sorting so shops without GPS coordinates are never incorrectly treated as zero-distance shops.
- Customer product-list cache reduced from 15 minutes to 30 seconds to make stock changes visible sooner.
- Fixed compare-table price rendering so it does not rely on an undefined `rs()` helper.
- Refreshed VIKKA TECH logo, PWA icons, brand palette and responsive shared UI styling.
- Customer storefront remains the only installable PWA. Shop and admin pages do not show or register an install prompt.
- Existing Firebase project, collections, account roles and Firestore rules are retained.

Deploy all files together. Publish the existing `firestore.rules` only if it has been reviewed against your live Firebase data and current rules; this UI refresh does not require replacing production rules.

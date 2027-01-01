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

# Mobile Dukan - setup (project: mobilemarket-e8122)
1. Firebase > Authentication > Sign-in method: "Email/Password" aur "Google" dono ON karo.
2. Firestore Database banao (production mode). `firestore.rules` ka poora text Rules me paste karke Publish karo.
3. Super admin: Authentication me apna user (email + password) banao. Firestore me collection `users`, document ID = aapka UID: role="super" (string), name (string), active=true (boolean).
4. `config.js` me apna WhatsApp number daalo (ADMIN_WA).
5. index.html, admin.html, shops.html, register.html, shop.html, style.css, config.js, qr.js https hosting par daalo.
6. Authentication > Settings > Authorized domains me apna domain jodo (warna Google login nahi chalega).

Grahak link: shops.html. Home: index.html. Dukan malik aur salesman: shop.html. Super admin: admin.html.
Check: grahak login -> mobile bharo -> super admin me "Grahak" list me dikhe.
Note: mobile number OTP se verify nahi hota.

## Delivery
Super admin > Order: ek button se sabhi delivery band/chalu; har dukan ke liye "VikaaTech kare / Dukan khud kare / Band".
`firestore.rules` badli hai: naya text Firebase me Publish karna zaroori hai, warna order nahi jayega.

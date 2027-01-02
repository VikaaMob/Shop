# V34
- Public site: compare 2 or 3 new phones (differences highlighted, call/WhatsApp/directions).
- Admin: edit VIKAA TEAM offers.
- Shop: expired offers hidden; empty offer box removed.
- Admin feature on/off now actually applies (old global switches were saved but never read); per-shop on/off added.
- Feature on/off hides screens; it is not a Firestore rules restriction.
- Owner ERP tab: suppliers, expenses, purchase, monthly P&L, invoice print, SKU/barcode, stock history (sales and purchases only), coupons. Off by default.
- Publish firestore.rules.
# Testing
- JavaScript syntax check and a small compare-table test in Node.
- Not tested: browser layout, Firebase login, rules, live reads/writes.
# Not done from the V34 prompt
- Admin form builder / custom mobile fields and compare-field control.
- GST invoice; history of manual stock edits.
- Full line-by-line audit and workflow testing of all panels.

# Launch checklist (verified against public sources in Oct 2026; re-check before you act)

## A. Razorpay (payments)
- [ ] Create account, finish KYC. PAN name must match the bank account name (the most common cause of delay). Usually 2 to 5 working days.
- [ ] Test with TEST keys end to end: pay, kill the app mid-payment, pay again the same day, check `paidOn` only changes after the server verifies.
- [ ] Switch to LIVE keys: `firebase functions:secrets:set RZP_KEY_ID` and `RZP_KEY_SECRET`, redeploy functions.
- [ ] Know the cost: Razorpay publishes UPI at 0% bank MDR but a platform fee of about 2% + 18% GST on that fee. On Rs 10 that is roughly 24 paise. Refunds do not return the fee.
- [ ] Check Razorpay's current new-merchant offer on its terms page (a zero-fee credit was listed for accounts activated from 1 June 2026).
- [ ] Decide refund rule (for example: no refund once the list is viewed) and write it in the app and policy.
- [ ] Ask a CA about GST registration and invoicing for the daily fee.

## B. Google Play
- [ ] Developer account (one-time US$25). Choose personal vs organisation carefully: personal accounts created after 13 Nov 2023 must run a closed test with 12 testers for 14 continuous days before production.
- [ ] Build an Android App Bundle (.aab) targeting Android 16 (API 36). Already set in app.json via expo-build-properties. Also needs 16 KB page-size support (use a current Expo SDK).
- [ ] Upload to Internal testing first (fast, no review), then Closed testing for the 12-tester rule.
- [ ] Store listing: name, short and full description, 512px icon, feature graphic, 2+ phone screenshots (screenshots in Tamil and Kannada help).
- [ ] Content rating questionnaire, target audience (18+ is simplest), Data safety form.
- [ ] Privacy policy URL. You collect phone number, name, precise location and payment status: say so, say why, say how a user deletes their account and data.
- [x] In-app "Delete my account" is built (Settings, payment screen). [ ] Deploy `web/` and paste the privacy and delete-account URLs into Play Console.
- [ ] Not verified here: whether Play Billing is required for the Rs 10 daily fee. Read Play's Payments policy and ask Play support before submitting; if unsure, ask in writing.

## C. Safety and trust (do before real users)
- [ ] Set up an admin account and test Suspend and Dismiss.
- [ ] Add a "report price change" reason in the report flow.
- [ ] Terms: the app only introduces people; it does not guarantee work, pay or safety.
- [ ] Pilot in one neighbourhood (for example Whitefield) with 20 to 30 real workers first.

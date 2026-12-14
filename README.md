# NearbyWork – Android app (React Native + Firebase + Razorpay)

## One-time setup
1. Firebase console: create project, upgrade to Blaze (Cloud Functions need it), enable **Authentication > Phone**, create **Firestore**.
2. Add an Android app with package `com.nearbywork.app`. Download `google-services.json` into the project root. Add your debug and release **SHA-1 and SHA-256** (phone OTP fails without them).
3. Razorpay dashboard: get **test** Key ID and Secret first.

## Create the project and add these files
```
npx create-expo-app@latest nearbywork && cd nearbywork
npx expo install react-native-maps expo-build-properties expo-dev-client expo-location @react-native-picker/picker @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore @react-native-firebase/functions
npm install react-native-razorpay
```
Copy `App.js`, `app.json`, `src/`, `functions/`, `firestore.rules`, `firebase.json` over the generated ones.

## Backend
```
npm i -g firebase-tools && firebase login
firebase functions:secrets:set RZP_KEY_ID
firebase functions:secrets:set RZP_KEY_SECRET
(cd functions && npm install)
firebase deploy --only functions,firestore:rules
```

## Maps and policy pages
- Google Cloud console: enable **Maps SDK for Android**, create an API key, restrict it to your package name and SHA-1, put it in `app.json` (`YOUR_GOOGLE_MAPS_API_KEY`).
- Edit `web/privacy.html` and `web/delete-account.html` (fill the [BRACKETED] items, get a lawyer to review), run `firebase deploy --only hosting`, then set `PRIVACY_URL` in `src/util.js`. Use the same two URLs in Play Console (privacy policy, and the account-deletion link in the Data safety form).

## Make yourself an admin (for the Reports screen)
Log in once in the app, copy your uid from Firebase console > Authentication, download a service-account key, then:
```
cd functions && GOOGLE_APPLICATION_CREDENTIALS=../serviceAccount.json node setAdmin.js YOUR_UID
```
Log out and in again. An admin account sees only the Reports screen (use a separate phone number from your worker/provider test accounts).

## Run on a phone (Expo Go will NOT work: native Firebase and Razorpay modules)
```
npx expo prebuild --platform android
npx expo run:android          # USB-connected phone
# or: eas build -p android --profile development
```

## How it works
- Login by phone OTP, then profile (worker or provider, job, own price per day).
- Pay screen: `createOrder` makes a Razorpay order on the server; the app opens checkout; `verifyPayment` checks the signature on the server and sets `paidOn` to today (IST). The app cannot set `paidOn` itself (see rules).
- Home lists only people who paid today (that is "online"), nearest first, filtered by the job dropdown.
- Accept price writes a deal. Rules let the phone number be read only after that deal is accepted. Then Call and Directions appear.

## What is in this version
- Phone OTP login, profile for workers and for people who need workers (job dropdown with Other, price or budget, short note), 4 languages saved to the profile.
- Daily Razorpay fee verified on the server; list shows only people who paid today; price accept or decline first; phone number readable only after accept; Call and Directions; a green banner shows who accepted YOUR price.
- List and Map view, job filter, ratings with server-side averages, report and admin Suspend or Dismiss, suspended-user screen.
- Settings: edit profile, update location, language, privacy policy link, logout, **Delete my account** (also on the payment and suspended screens). The `deleteAccount` function removes profile, phone, deals, reports they filed, and the login.
- Locations are rounded to about 100 m before saving, so exact home addresses are never shared.

## Before real users (hardening)
- Turn on **Firebase App Check** (Play Integrity) so only your real app can call your backend.
- Add push notifications (FCM) so a worker hears when someone accepts their price; today they only see the in-app banner.
- Firebase Auth phone sign-in can be abused: set an SMS region policy (India only) and budget alerts in Google Cloud.
- Add Crashlytics. Test on a cheap Android phone with slow data.
- `deleteAccount` uses a bulk writer and is fine for a pilot; review it if one person has thousands of deals.
- Nearby query loads everyone who paid today: add geohash queries after a few thousand users.
- See LAUNCH_CHECKLIST.md for Razorpay and Play Store steps.

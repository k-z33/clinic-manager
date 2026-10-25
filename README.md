# Clinic Manager — Delivery Package (Android + PWA)

Is folder mein app ka poora code hai. App Firebase Firestore par chalti hai (live sync, internet na ho to bhi khulti hai).
**Har client ke liye alag Firebase project banayein** — is tarah uska data sirf uske paas rahe ga.

## Folder ka naqsha
| Cheez | Kaam |
|---|---|
| `www/` | Poori app (index.html, Firebase files, icons, offline cache) |
| `www/firebase-config.js` | **Yahan Firebase ki details paste karni hain** |
| `android/` | Tayyar Android project (Capacitor) |
| `firestore.rules` | Database ki security rules |
| `.github/workflows/build-apk.yml` | GitHub par APK khud banane ka script |

## Step 1 — Firebase project (10 minute, free plan kaafi hai)
1. https://console.firebase.google.com → **Add project** (naam: client ke clinic ka).
2. **Build → Firestore Database → Create database** → *Production mode*, region apne qareeb (jaise `asia-south1`).
3. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
   (App ye khud-ba-khud use karti hai, staff ko koi account nahi banana.)
4. **Firestore → Rules** tab mein `firestore.rules` ka poora text paste karke **Publish** karein.

## Step 2 — Config paste karein
Project settings (gear) → *Your apps* → **Web app (`</>`)** register karein → `firebaseConfig` mil jaye ga.
Usay `www/firebase-config.js` mein paste karein (sirf 6 values badalni hain).

## Step 3 — Client tak pohanchane ke 3 raaste

### A) APK GitHub se (laptop par Android Studio nahi chahiye) — **sab se asaan**
1. GitHub par naya (private) repo banayein, ye poora folder upload/push karein.
2. Repo → **Actions → Build Android APK → Run workflow**.
3. 5–8 minute baad run khol kar neeche **Artifacts → clinic-manager-apk** download karein.
4. `app-debug.apk` client ke phone par bhej dein (WhatsApp/Drive/USB). Phone mein *Install unknown apps* allow karna hoga.

### B) Android Studio se (apne laptop par)
```
npm install
npx cap sync android
npx cap open android      # Build → Build APK(s)
```

### C) PWA (bina APK ke, sirf link)
`www/` folder ko Firebase Hosting / Netlify / Vercel par daal dein. Phone mein Chrome se link kholein →
⋮ → **Add to Home screen**. Update karna sab se asaan (sirf dobara upload).

## Step 4 — Client ko handover (ye zaroor karein)
1. Phone par app kholein → **Register new clinic** → clinic ka naam, password, teeno PIN.
2. **Recovery code** client ko likh kar ya save kar ke dein. Ye password reset ka wahid zariya hai.
3. Owner → Settings mein services, timings, weekly off set karein. Demo data dekhna ho to Load demo data, phir **Remove demo data** karna na bhoolein.
4. Aik se zyada phone par chalane ke liye sab par wahi clinic name + password se Log in karein.

## Test checklist (phone par ek baar zaroor)
- [ ] Register → recovery code → Owner PIN → Settings save
- [ ] Do phones par login: aik par patient add, doosre par foran nazar aaye
- [ ] Doctor ki services vs receptionist bill mismatch → red alert
- [ ] Airplane mode mein app khule, wapas internet aane par data sync ho
- [ ] Forgot password / Forgot PIN

## Honest limits (client ko batayein)
- **Security:** Login clinic-level password + PIN par hai, Firebase ke andar sab clinics ek jaisi rules ke neeche hain. Ek client = ek Firebase project rakhne se ye masla nahi rahta. Bohat sensitive mareezon ke records ke liye asli server-side accounts (Firebase Auth email login) baad mein lagane chahiye.
- **Email se reset nahi:** Reset recovery code se hota hai. Code aur password dono kho jayein to data wapas nahi aata.
- **APK:** Ye debug-signed APK hai — direct install ke liye theek hai. Play Store ke liye release keystore se sign karna hoga.
- **Free plan hadein:** Firebase Spark plan (50k reads/din) ek clinic ke liye aam tor par kaafi hai; zyada use par Blaze (pay-as-you-go) lagana pare ga.
- Ye package mock database ke saath browser mein test hua hai. Asli Firebase aur asli phone par pehli dafa aap ko test karna hai (upar checklist).

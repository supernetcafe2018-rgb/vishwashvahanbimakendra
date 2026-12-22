# Vishwash Vahan Bima Kendra & PUC Center

## GitHub Pages par website live kaise karein
1. github.com par login karein aur **New repository** banayein (Public).
2. **Add file > Upload files** se ZIP ki saari files aur `images` folder upload karein, phir **Commit changes** dabayein.
3. **Settings > Pages** kholein. Source: **Deploy from a branch**, Branch: **main**, folder: **/(root)**, phir **Save**.
4. Kuch minute baad link milega: `https://<username>.github.io/<repository-name>/`

## Login / Register chalu karna (Firebase)
1. console.firebase.google.com par **Create project** karein (free Spark plan).
2. **Authentication > Sign-in method** mein **Email/Password** chalu karein.
3. **Firestore Database > Create database** (production mode).
4. Firestore ke **Rules** tab mein `firestore.rules` ka poora text paste karke **Publish** karein. Yeh zaroori hai.
5. **Project settings > Your apps > Web** se config copy karke `firebase-config.js` mein bharein.
6. **Authentication > Settings > Authorized domains** mein `<username>.github.io` jodein.
7. Saari files dobara GitHub par upload karein.

## Admin aur Backup
- `account.html` par admin email se register karein, email ka link kholein, phir **Email verify kar liya** dabayein. Admin Backup dikhega.
- JSON = restore ke liye, CSV = Excel ke liye. Har hafte backup download karke surakshit rakhein.
- Backup mein password nahi hote. Restore sirf customer details wapas laata hai, login account nahi.
- Backup files GitHub par upload na karein (unmein customers ka data hota hai).

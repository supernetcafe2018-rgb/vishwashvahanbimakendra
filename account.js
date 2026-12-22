import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, sendEmailVerification, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const say = text => { $('msg').textContent = text; window.scrollTo(0, 0); };
const FIELDS = ['fullName', 'mobile', 'vehicle'];

if (firebaseConfig.apiKey.startsWith('YOUR')) {
  say('Login abhi chalu nahi hai: firebase-config.js mein Firebase ki details bharein.');
  document.querySelectorAll('button, input').forEach(el => el.disabled = true);
  throw new Error('Firebase config missing');
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let registering = null;

const ERRORS = {
  'auth/email-already-in-use': 'Is email se account pehle se bana hai.',
  'auth/invalid-credential': 'Email ya password galat hai.',
  'auth/weak-password': 'Password kam se kam 6 akshar ka rakhein.',
  'auth/too-many-requests': 'Bahut baar koshish hui. Thodi der baad try karein.',
  'auth/network-request-failed': 'Internet connection check karein.',
  'permission-denied': 'Is kaam ki permission nahi hai.'
};
// Har action ke errors screen par dikhayein
const run = fn => async e => {
  e.preventDefault();
  try { await fn(e); }
  catch (err) { say(ERRORS[err.code] || 'Kuch galat hua: ' + err.message); }
};

const profileFrom = (form, email) => ({
  ...Object.fromEntries(FIELDS.map(f => [f, form.elements[f].value.trim()])),
  email, updatedAt: new Date().toISOString()
});

$('registerForm').addEventListener('submit', run(async () => {
  const f = $('registerForm');
  const email = f.elements.email.value.trim();
  const data = profileFrom(f, email);
  registering = (async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email, f.elements.password.value);
    await setDoc(doc(db, 'users', user.uid), data);
    await sendEmailVerification(user);
  })();
  try { await registering; } finally { registering = null; }
  await show(auth.currentUser);
  f.reset();
  say('Account ban gaya. Email par aaya verification link kholein.');
}));

$('loginForm').addEventListener('submit', run(async () => {
  const f = $('loginForm');
  await signInWithEmailAndPassword(auth, f.elements.email.value.trim(), f.elements.password.value);
  f.reset();
  say('Login ho gaya.');
}));

$('forgot').addEventListener('click', run(async () => {
  const email = $('loginForm').elements.email.value.trim();
  if (!email) return say('Pehle Login mein apna email likhein.');
  await sendPasswordResetEmail(auth, email);
  say('Agar account hai, to password reset link email par bhej diya gaya hai.');
}));

async function show(user) {
  $('guest').hidden = !!user;
  $('member').hidden = !user;
  $('admin').hidden = !(user && user.emailVerified && user.email === ADMIN_EMAIL);
  $('profileForm').reset();
  if (!user) return;
  $('who').textContent = user.email + (user.emailVerified ? ' ✔ verified' : ' (verify nahi hua)');
  const data = (await getDoc(doc(db, 'users', user.uid))).data() || {};
  FIELDS.forEach(f => $('profileForm').elements[f].value = data[f] || '');
}

onAuthStateChanged(auth, async user => {
  if (registering) return;
  try { await show(user); } catch (err) { say(ERRORS[err.code] || err.message); }
});

$('profileForm').addEventListener('submit', run(async () => {
  const user = auth.currentUser;
  await setDoc(doc(db, 'users', user.uid), profileFrom($('profileForm'), user.email));
  say('Profile save ho gayi.');
}));

$('verified').addEventListener('click', run(async () => {
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  await show(auth.currentUser);
  say(auth.currentUser.emailVerified ? 'Email verify ho gaya.' : 'Abhi verify nahi hua.');
}));

$('logout').addEventListener('click', run(async () => { await signOut(auth); say('Logout ho gaya.'); }));

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
const today = () => new Date().toLocaleDateString('en-CA');
const allUsers = async () => (await getDocs(collection(db, 'users'))).docs.map(d => ({ id: d.id, ...d.data() }));

$('myBackup').addEventListener('click', run(async () => {
  const data = (await getDoc(doc(db, 'users', auth.currentUser.uid))).data() || {};
  download(`mera-backup-${today()}.json`, JSON.stringify(data, null, 2), 'application/json');
}));

$('allJson').addEventListener('click', run(async () => {
  download(`customers-backup-${today()}.json`, JSON.stringify(await allUsers(), null, 2), 'application/json');
}));

$('allCsv').addEventListener('click', run(async () => {
  const cols = [...FIELDS, 'email', 'updatedAt'];
  // = + - @ se shuru hone wala text Excel mein formula na bane
  const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const rows = (await allUsers()).map(u => cols.map(c => cell(u[c])).join(','));
  download(`customers-${today()}.csv`, '\ufeff' + [cols.join(','), ...rows].join('\r\n'), 'text/csv');
}));

$('restore').addEventListener('change', run(async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let list;
  try { list = JSON.parse(await file.text()); } catch { return say('Yeh sahi JSON backup file nahi hai.'); }
  if (!Array.isArray(list) || !list.every(u => u && typeof u.id === 'string' && u.id && !u.id.includes('/')))
    return say('Yeh sahi customers backup file nahi hai.');
  if (!confirm(`${list.length} customers ka data restore hoga. Purana data badal jayega. Aage badhein?`)) return;
  for (const { id, ...data } of list) await setDoc(doc(db, 'users', id), data);
  say(`${list.length} records restore ho gaye.`);
}));

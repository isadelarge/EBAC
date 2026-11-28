// Firebase: o teste grava as respostas e o painel lê (só com login da dona do projeto).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, collection, addDoc, getDocs, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const app = initializeApp({
  apiKey: 'AIzaSyCpxJicrW7hMaWlYL1ptkJXQDIIEVRHKyM',
  authDomain: 'teste-usabilidade.firebaseapp.com',
  projectId: 'teste-usabilidade',
  storageBucket: 'teste-usabilidade.firebasestorage.app',
  messagingSenderId: '1022665876067',
  appId: '1:1022665876067:web:0c7401c04787960793ce56',
});
const db = getFirestore(app);
const auth = getAuth(app);

export async function salvar(r) {
  await addDoc(collection(db, 'respostas'), {
    nome: String(r.nome || '').slice(0, 80),
    susScore: r.susScore ?? null,
    criadoEm: serverTimestamp(),
    dados: JSON.stringify(r),
  });
}

export const entrar = () => signInWithPopup(auth, new GoogleAuthProvider());
export const sair = () => signOut(auth);
export const aoMudarLogin = (fn) => onAuthStateChanged(auth, fn);

export async function listar() {
  const snap = await getDocs(collection(db, 'respostas'));
  const out = [];
  snap.forEach((d) => { try { out.push(JSON.parse(d.data().dados)); } catch (_) {} });
  return out;
}

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  serverTimestamp,
  collection,
  query,
  orderBy,
  getDocs,
  doc,
  setDoc,
  getDoc,
  Timestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBUzO90MhDWaRn_3kkWB1aJOYai7aeKE-8",
  authDomain: "vocabulary-academy.firebaseapp.com",
  projectId: "vocabulary-academy",
  storageBucket: "vocabulary-academy.firebasestorage.app",
  messagingSenderId: "507242998830",
  appId: "1:507242998830:web:53820d4213de0ea54943bf"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export { serverTimestamp, collection, query, orderBy, getDocs, doc, setDoc, getDoc, Timestamp };

/**
 * Save a new user profile. Document ID = Auth UID.
 * createdAt uses serverTimestamp() so orderBy works reliably.
 */
export async function createUserDocument(uid, { name, email, whatsapp = "", language = "" }) {
  if (typeof location !== "undefined" && location.protocol === "file:") {
    throw new Error(
      "Cannot write to Firestore from a local file (file://). Host on https or use a local server."
    );
  }
  await setDoc(doc(db, "users", uid), {
    uid,
    name,
    email,
    whatsapp,
    language,
    status: "pending",
    createdAt: serverTimestamp()
  });
}

/**
 * Fetch users newest-first. Requires createdAt on each document.
 */
export async function fetchUsersLatestFirst() {
  const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      docId: docSnap.id,
      uid: data.uid || docSnap.id,
      name: data.name || "—",
      email: data.email || "—",
      status: data.status || "pending",
      language: data.language || "—",
      createdAt: data.createdAt || null
    };
  });
}

export function formatFirestoreDate(value) {
  if (!value) return "—";
  const date = value.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
}
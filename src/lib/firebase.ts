import { getApp, getApps, initializeApp } from 'firebase/app'

// Firebase's web config only identifies the project; access is decided by the
// security rules (firestore.rules, storage.rules). It's inlined into the
// browser bundle for the editor, and read at build time for the pages
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_APIKEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTHDOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECTID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGEBUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGINGSENDERID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APPID
}

// One app per process or tab, however many modules ask for it
export const getFirebaseApp = () => (getApps().length ? getApp() : initializeApp(config))

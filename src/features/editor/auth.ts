import { getFirebaseApp } from 'lib/firebase'
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User
} from 'firebase/auth'
import { doc, getDoc, getFirestore } from 'firebase/firestore'
import { setEditorFlag } from './session'

export interface EditorSession {
  user: User | null
  // Listed in Firestore's /admins, so the security rules let them write
  isEditor: boolean
}

const auth = () => getAuth(getFirebaseApp())

// The rules let a signed-in person read only their own /admins entry
const checkEditor = async (user: User) => {
  try {
    const entry = await getDoc(doc(getFirestore(getFirebaseApp()), 'admins', user.uid))
    return entry.exists()
  } catch {
    return false
  }
}

export const signIn = async () => {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  await signInWithPopup(auth(), provider)
}

export const signOut = async () => {
  setEditorFlag(false)
  await firebaseSignOut(auth())
}

// Calls back with who's signed in and whether they can edit, now and on every change
export const watchSession = (callback: (session: EditorSession) => void) =>
  onAuthStateChanged(auth(), async user => {
    const isEditor = user ? await checkEditor(user) : false
    setEditorFlag(isEditor)
    callback({ user, isEditor })
  })

import { getApp, getApps, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

const useFirebaseEmulators = process.env.NODE_ENV === 'development'

const firebaseConfig = {
  apiKey: 'AIzaSyD8kT7SvFHLilvEmwwUFKLx_eBzDJI6y0c',
  authDomain: 'onthego-64748.firebaseapp.com',
  projectId: useFirebaseEmulators ? 'demo-onthego' : 'onthego-64748',
  storageBucket: 'onthego-64748.firebasestorage.app',
  messagingSenderId: '771769851410',
  appId: '1:771769851410:web:4b160d2fb02cccf44e02cb',
}

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)

// Local development always uses isolated emulators, so it cannot write to the
// production Firebase project by mistake.
if (useFirebaseEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

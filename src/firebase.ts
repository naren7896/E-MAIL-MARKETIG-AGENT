import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "ferrous-element-sdzmz",
  appId: "1:758910623389:web:a16fc5921e6a1958adfe74",
  apiKey: "AIzaSyDYnaP2Vgx_fSYhIhIlkQUzg368FpcS6s8",
  authDomain: "ferrous-element-sdzmz.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-2c7db519-0313-4b79-bede-ac6432a95562",
  storageBucket: "ferrous-element-sdzmz.firebasestorage.app",
  messagingSenderId: "758910623389",
  measurementId: ""
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export default app;

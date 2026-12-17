import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAI, GoogleAIBackend } from "firebase/ai";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCVJwYCywCnYSihYklFm9jvBWVAftxqMyQ",
  authDomain: "library-friend-yash-raval.firebaseapp.com",
  projectId: "library-friend-yash-raval",
  storageBucket: "library-friend-yash-raval.firebasestorage.app",
  messagingSenderId: "269088568499",
  appId: "1:269088568499:web:c2752453a2ecf95e6a2cc6",
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

const db = getFirestore(app);

const ai = getAI(app, { backend: new GoogleAIBackend() });

const GEMINI_MODEL = "gemini-3.8-flash";

export { app, auth, db, ai, GEMINI_MODEL };

import {Platform} from 'react-native';
import {initializeApp, getApps, getApp} from 'firebase/app';
import {
    initializeAuth,
    getAuth,
    browserLocalPersistence,
    type Auth,
} from 'firebase/auth';
// getReactNativePersistence existiert nur im React-Native-Build von
// firebase/auth und fehlt in den Standard-Typdeklarationen (firebase 12).
// Zur Laufzeit löst Metro den RN-Build auf -> daher hier bewusst ignoriert.
// @ts-ignore
import {getReactNativePersistence} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {getStorage} from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Web-Config aus der Firebase Console. Die EXPO_PUBLIC_-Werte werden von Expo
// in den Client-Bundle inlined. Das ist hier ok: Der Firebase-Web-API-Key ist
// kein Geheimnis – die Absicherung passiert über die Security Rules.
const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Bei Fast Refresh nicht erneut initialisieren.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Auth mit Persistenz: auf Web localStorage, auf iOS/Android AsyncStorage.
// initializeAuth wirft, wenn es ein zweites Mal aufgerufen wird (Fast Refresh)
// -> dann auf getAuth zurückfallen.
let auth: Auth;
try {
    auth = initializeAuth(app, {
        persistence:
            Platform.OS === 'web'
                ? browserLocalPersistence
                : getReactNativePersistence(AsyncStorage),
    });
} catch {
    auth = getAuth(app);
}

export const firebaseApp = app;
export {auth};
export const db = getFirestore(app);
export const storage = getStorage(app);

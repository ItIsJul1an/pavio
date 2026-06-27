/**
 * @fileoverview Firebase-Initialisierung und Service-Exports.
 *
 * Konfiguriert die Firebase-App mit Umgebungsvariablen und
 * exportiert Instanzen für Authentication, Firestore und Storage.
 *
 * Umgebungsvariablen (in .env):
 * - VITE_FIREBASE_API_KEY
 * - VITE_FIREBASE_AUTH_DOMAIN
 * - VITE_FIREBASE_PROJECT_ID
 * - VITE_FIREBASE_STORAGE_BUCKET
 * - VITE_FIREBASE_MESSAGING_SENDER_ID
 * - VITE_FIREBASE_APP_ID
 *
 * @module firebase/firebase
 */

import {initializeApp} from 'firebase/app'
import {getAuth} from 'firebase/auth'
import {getFirestore} from 'firebase/firestore'
import {getStorage} from 'firebase/storage'

/**
 * Firebase-Konfigurationsobjekt.
 * Werte werden aus Vite-Umgebungsvariablen geladen.
 */
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
}

/**
 * Initialisierte Firebase-App-Instanz.
 */
const app = initializeApp(firebaseConfig)

/**
 * Firebase Authentication Service.
 * Wird für Benutzeranmeldung und -verwaltung verwendet.
 */
export const auth = getAuth(app)

/**
 * Cloud Firestore Datenbank-Instanz.
 * Speichert Sperren, Gemeinden und weitere Dokumente.
 */
export const db = getFirestore(app)

/**
 * Firebase Cloud Storage Instanz.
 * Wird für das Hochladen von Sperrfotos verwendet.
 */
export const storage = getStorage(app)
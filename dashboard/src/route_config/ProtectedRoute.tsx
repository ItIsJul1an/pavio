/**
 * @fileoverview Geschützte Route für authentifizierte Benutzer.
 *
 * Wrapper-Komponente, die den Authentifizierungsstatus prüft und
 * nicht angemeldete Benutzer zur Login-Seite weiterleitet.
 *
 * @module route_config/ProtectedRoute
 */

import {onAuthStateChanged, type User} from 'firebase/auth'
import {type ReactNode, useEffect, useState} from 'react'
import {Navigate} from 'react-router-dom'
import {auth} from '../firebase/firebase'

/**
 * Props für die ProtectedRoute-Komponente.
 */
interface ProtectedRouteProps {
    /** Kind-Elemente, die bei erfolgreicher Authentifizierung gerendert werden */
    children: ReactNode
}

/**
 * Route-Guard-Komponente für geschützte Bereiche.
 *
 * Überwacht den Firebase-Authentifizierungsstatus und zeigt:
 * - Ladeindikator während der Prüfung
 * - Redirect zur Login-Seite wenn nicht authentifiziert
 * - Kind-Komponenten wenn authentifiziert
 *
 * @param props - Komponenten-Props
 * @param props.children - Geschützte Inhalte
 * @returns Ladeindikator, Redirect oder Kind-Elemente
 *
 * @example
 * <ProtectedRoute>
 *   <DashboardLayout />
 * </ProtectedRoute>
 */
const ProtectedRoute = ({children}: ProtectedRouteProps) => {

    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Firebase Auth Listener einrichten und bei Unmount aufräumen
        return onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser)
            setIsLoading(false)
        })
    }, [])

    // Ladebildschirm während Authentifizierungsprüfung
    if (isLoading) {
        return (
            <main className='grid min-h-screen place-items-center bg-pavio-bg'>
                <p className='rounded-2xl bg-white px-6 py-4 font-semibold text-pavio-muted shadow-[0_14px_30px_rgba(35,27,50,0.08)]'>
                    Lade Gemeinde-Dashboard...
                </p>
            </main>
        )
    }

    // Nicht authentifiziert -> Redirect zur Login-Seite
    if (!user) return <Navigate to='/login' replace/>

    // Authentifiziert -> Geschützte Inhalte anzeigen
    return children
}

export default ProtectedRoute
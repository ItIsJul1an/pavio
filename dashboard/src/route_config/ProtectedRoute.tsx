import {onAuthStateChanged, type User} from 'firebase/auth'
import {type ReactNode, useEffect, useState} from 'react'
import {Navigate} from 'react-router-dom'
import {auth} from '../firebase/firebase'

interface ProtectedRouteProps {
    children: ReactNode
}

const ProtectedRoute = ({children}: ProtectedRouteProps) => {

    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        return onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser)
            setIsLoading(false)
        })
    }, [])

    if (isLoading) {
        return (
            <main className='grid min-h-screen place-items-center bg-pavio-bg'>
                <p className='rounded-2xl bg-white px-6 py-4 font-semibold text-pavio-muted shadow-[0_14px_30px_rgba(35,27,50,0.08)]'>
                    Lade Gemeinde-Dashboard...
                </p>
            </main>
        )
    }

    if (!user) {
        return <Navigate to='/login' replace/>
    }

    return children
}

export default ProtectedRoute
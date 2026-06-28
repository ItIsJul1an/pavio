/**
 * @fileoverview Login-Seite für die Gemeinde-Dashboard-Authentifizierung.
 *
 * Stellt ein Anmeldeformular mit E-Mail und Passwort bereit.
 * Verwendet Firebase Authentication und Zod für clientseitige Validierung.
 *
 * @module pages/LoginPage
 */

import {signInWithEmailAndPassword} from 'firebase/auth'
import {type FormEvent, useState} from 'react'
import {Navigate, useNavigate} from 'react-router-dom'
import {z} from 'zod'
import {auth} from '../firebase/firebase'

/**
 * Login-Seite mit Formularvalidierung und Firebase-Authentifizierung.
 *
 * Features:
 * - E-Mail und Passwort Eingabefelder
 * - Clientseitige Validierung mit Zod
 * - Feldspezifische Fehlermeldungen
 * - Automatischer Redirect wenn bereits eingeloggt
 * - Loading-State während der Anmeldung
 * - Link zur Passwort-Vergessen-Seite
 *
 * @returns Die Login-Seite oder Redirect zum Dashboard
 *
 * @example
 * // Routing-Konfiguration
 * <Route path='/login' element={<LoginPage />} />
 */
const LoginPage = () => {

    const navigate = useNavigate()

    /**
     * Zod-Validierungsschema für Login-Formulardaten.
     * Prüft E-Mail-Format und Mindestlänge des Passworts.
     */
    const loginSchema = z.object({
        email: z
            .string()
            .trim()
            .min(1, 'Bitte geben Sie eine E-Mail-Adresse ein.')
            .email('Bitte geben Sie eine gültige E-Mail-Adresse ein.'),
        password: z
            .string()
            .min(1, 'Bitte geben Sie ein Passwort ein.')
            .min(6, 'Das Passwort muss mindestens 6 Zeichen lang sein.'),
    })

    /** Typ der validierten Formulardaten */
    type LoginFormData = z.infer<typeof loginSchema>

    // Formular-State
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({})
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

    /**
     * Verarbeitet die Formularübermittlung.
     * Validiert die Eingaben und authentifiziert den Benutzer bei Firebase.
     *
     * @param event - Das Submit-Event des Formulars
     */
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setErrorMessage('')
        setFieldErrors({})

        // Clientseitige Validierung
        const validationResult = loginSchema.safeParse({
            email,
            password,
        })

        if (!validationResult.success) {
            const formattedErrors = validationResult.error.flatten().fieldErrors

            setFieldErrors({
                email: formattedErrors.email?.[0],
                password: formattedErrors.password?.[0],
            })

            return
        }

        setIsSubmitting(true)

        try {
            // Firebase Authentication
            await signInWithEmailAndPassword(
                auth,
                validationResult.data.email,
                validationResult.data.password,
            )
            navigate('/')
        } catch {
            setErrorMessage('E-Mail-Adresse oder Passwort ist falsch.')
        } finally {
            setIsSubmitting(false)
        }
    }

    // Bereits eingeloggt → Redirect zum Dashboard
    if (auth.currentUser) {
        return <Navigate to='/' replace/>
    }

    return (
        <main className='grid min-h-screen place-items-center bg-pavio-bg px-6 py-10'>
            <section
                className='w-full max-w-105 rounded-[22px] bg-white px-8 py-9 shadow-[0_24px_60px_rgba(20,14,35,0.18)]'>
                {/* Header mit Branding */}
                <div className='mb-7 text-center'>
                    <h1 className='mb-4 text-3xl font-black tracking-[-0.04em] text-[#130b2f]'>
                        PAVIO
                    </h1>
                    <h2 className='mb-2 text-lg font-bold text-pavio-text'>
                        Gemeinde-Dashboard
                    </h2>
                    <p className='text-sm leading-6 text-pavio-muted'>
                        Sperren, Events und Umleitungen für Ihre Gemeinde verwalten.
                    </p>
                </div>

                {/* Login-Formular */}
                <form className='grid gap-5' onSubmit={handleSubmit}>
                    {/* E-Mail Eingabefeld */}
                    <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                        E-Mail Adresse
                        <input
                            className={[
                                'w-full rounded-xl border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:ring-4 focus:ring-pavio-primary/10',
                                fieldErrors.email
                                    ? 'border-red-400 focus:border-red-500'
                                    : 'border-pavio-border focus:border-pavio-primary',
                            ].join(' ')}
                            type='email'
                            autoComplete='email'
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        {fieldErrors.email && (
                            <span className='text-sm font-medium text-red-600'>
                                {fieldErrors.email}
                            </span>
                        )}
                    </label>

                    {/* Passwort Eingabefeld */}
                    <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                        Passwort
                        <input
                            className={[
                                'w-full rounded-xl border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:ring-4 focus:ring-pavio-primary/10',
                                fieldErrors.password
                                    ? 'border-red-400 focus:border-red-500'
                                    : 'border-pavio-border focus:border-pavio-primary',
                            ].join(' ')}
                            type='password'
                            autoComplete='current-password'
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        {fieldErrors.password && (
                            <span className='text-sm font-medium text-red-600'>
                                {fieldErrors.password}
                            </span>
                        )}
                    </label>

                    {/* Allgemeine Fehlermeldung (z.B. falsche Zugangsdaten) */}
                    {errorMessage && (
                        <p className='text-sm font-medium text-red-600'>
                            {errorMessage}
                        </p>
                    )}

                    {/* Submit-Button */}
                    <button
                        className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
                        type='submit'
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Einloggen...' : 'Einloggen'}
                    </button>

                    {/* Passwort-Vergessen Link */}
                    <a className='text-sm font-medium text-[#4d42b7] no-underline hover:underline'
                       href='/passwort-vergessen'>
                        Passwort vergessen?
                    </a>
                </form>
            </section>
        </main>
    )
}

export default LoginPage
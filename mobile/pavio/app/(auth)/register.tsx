/**
 * @fileoverview Registrierungs-Screen für neue Benutzer
 *
 * Ermöglicht die Erstellung eines neuen Accounts mit E-Mail und Passwort.
 * Enthält Client-seitige Validierung für:
 * - Alle Felder ausgefüllt
 * - Passwörter stimmen überein
 * - Mindestlänge des Passworts (6 Zeichen)
 *
 * Nach erfolgreicher Registrierung:
 * - Setzt `hasOnboarded` auf 'false' (Onboarding wird angezeigt)
 * - Navigiert zum Entry Point (der das Onboarding zeigt)
 *
 * @module RegisterScreen
 */

import {useState} from 'react'
import {
    View,
    TextInput,
    Pressable,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native'
import {Link, useRouter} from 'expo-router'
import {createUserWithEmailAndPassword} from 'firebase/auth'
import {auth} from '../../lib/firebase'
import {useTheme} from "../../shared/theme/themeProvider"
import {AppText} from "../../components/form/appText"
import PrimaryButton from "../../components/form/buttons/solid_filled/defaultButton"
import AsyncStorage from "@react-native-async-storage/async-storage";

const RegisterScreen = () => {
    const router = useRouter()
    const theme = useTheme()

    // Formular-State
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    /**
     * Registrierungs-Handler mit mehrstufiger Validierung.
     *
     * Validierungsreihenfolge:
     * 1. Alle Felder ausgefüllt?
     * 2. Passwörter identisch?
     * 3. Passwort mindestens 6 Zeichen?
     * 4. Firebase-Registrierung
     */
    const handleRegister = async () => {
        // Validierung: Alle Felder
        if (!email || !password || !confirmPassword) {
            setError('Bitte fülle alle Felder aus.')
            return
        }

        // Validierung: Passwörter gleich
        if (password !== confirmPassword) {
            setError('Passwörter stimmen nicht überein.')
            return
        }

        // Validierung: Mindestlänge
        if (password.length < 6) {
            setError('Das Passwort muss mindestens 6 Zeichen lang sein.')
            return
        }

        setLoading(true)
        setError(null)

        try {
            await createUserWithEmailAndPassword(auth, email, password)
            // Onboarding für neue User aktivieren
            await AsyncStorage.setItem('hasOnboarded', 'false');
            router.replace('/')
        } catch (e: any) {
            // Firebase Error Codes übersetzen
            switch (e.code) {
                case 'auth/invalid-email':
                    setError('Ungültige E-Mail-Adresse.')
                    break
                case 'auth/email-already-in-use':
                    setError('Diese E-Mail-Adresse wird bereits verwendet.')
                    break
                case 'auth/weak-password':
                    setError('Das Passwort ist zu schwach.')
                    break
                default:
                    setError('Registrierung fehlgeschlagen. Bitte versuche es erneut.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <KeyboardAvoidingView
            style={[styles.container, {backgroundColor: theme.colors.background}]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.content}>
                {/* Header */}
                <AppText variant="heading">Registrieren</AppText>
                <AppText variant="body" color={theme.colors.textSecondary} style={{marginBottom: theme.spacing.xl}}>
                    Erstelle dein Pavio-Konto
                </AppText>

                {/* Fehlermeldung */}
                {error && (
                    <View style={[styles.errorContainer, {
                        backgroundColor: theme.colors.errorSoftBg,
                        borderRadius: theme.radius.sm,
                        padding: theme.spacing.md
                    }]}>
                        <AppText variant="caption" color={theme.colors.error}>{error}</AppText>
                    </View>
                )}

                {/* E-Mail */}
                <TextInput
                    style={[styles.input, {
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.md,
                        color: theme.colors.text,
                    }]}
                    placeholder="E-Mail"
                    placeholderTextColor={theme.colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={setEmail}
                />

                {/* Passwort */}
                <TextInput
                    style={[styles.input, {
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.md,
                        color: theme.colors.text,
                    }]}
                    placeholder="Passwort"
                    placeholderTextColor={theme.colors.textSecondary}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                {/* Passwort bestätigen */}
                <TextInput
                    style={[styles.input, {
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.md,
                        color: theme.colors.text,
                    }]}
                    placeholder="Passwort bestätigen"
                    placeholderTextColor={theme.colors.textSecondary}
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                />

                {/* Registrieren Button */}
                <PrimaryButton label="Registrieren" onPress={handleRegister} loading={loading}/>

                {/* Link zum Login */}
                <View style={styles.linkContainer}>
                    <AppText variant="label" color={theme.colors.textSecondary}>Bereits ein Konto? </AppText>
                    <Link href="/(auth)/login" asChild>
                        <Pressable>
                            <AppText variant="label" color={theme.colors.primary}>Anmelden</AppText>
                        </Pressable>
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}

export default RegisterScreen

const styles = StyleSheet.create({
    container: {flex: 1},
    content: {flex: 1, justifyContent: 'center', paddingHorizontal: 24},
    input: {height: 56, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginBottom: 16},
    errorContainer: {marginBottom: 16},
    linkContainer: {flexDirection: 'row', justifyContent: 'center', marginTop: 24},
})
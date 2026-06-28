/**
 * @fileoverview Login-Screen für bestehende Benutzer
 *
 * Ermöglicht die Anmeldung mit E-Mail und Passwort via Firebase Auth.
 * Zeigt lokalisierte Fehlermeldungen für verschiedene Auth-Fehler an.
 *
 * Nach erfolgreichem Login:
 * - Setzt `hasOnboarded` in AsyncStorage auf 'true'
 * - Navigiert zur Hauptapp
 *
 * @module LoginScreen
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
import {signInWithEmailAndPassword} from 'firebase/auth'
import {auth} from '../../lib/firebase'
import {useTheme} from "../../shared/theme/themeProvider";
import {AppText} from "../../components/form/appText";
import PrimaryButton from "../../components/form/buttons/solid_filled/defaultButton";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LoginScreen = () => {
    const router = useRouter()
    const theme = useTheme()

    // Formular-State
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    /**
     * Login-Handler: Validiert Eingaben und versucht Firebase-Login.
     *
     * Firebase Auth Error Codes werden in benutzerfreundliche
     * deutsche Fehlermeldungen übersetzt.
     */
    const handleLogin = async () => {
        // Einfache Validierung
        if (!email || !password) {
            setError('Bitte fülle alle Felder aus.')
            return
        }

        setLoading(true)
        setError(null)

        try {
            await signInWithEmailAndPassword(auth, email, password)
            // Onboarding als abgeschlossen markieren (bestehender User)
            await AsyncStorage.setItem('hasOnboarded', 'true')
            router.replace('/')
        } catch (e: any) {
            // Firebase Error Codes in deutsche Meldungen übersetzen
            switch (e.code) {
                case 'auth/invalid-email':
                    setError('Ungültige E-Mail-Adresse.')
                    break
                case 'auth/user-not-found':
                    setError('Benutzer nicht gefunden.')
                    break
                case 'auth/wrong-password':
                    setError('Falsches Passwort.')
                    break
                case 'auth/invalid-credential':
                    setError('Ungültige Anmeldedaten.')
                    break
                default:
                    setError('Anmeldung fehlgeschlagen. Bitte versuche es erneut.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        // KeyboardAvoidingView verhindert, dass Tastatur Inputs verdeckt
        <KeyboardAvoidingView
            style={[styles.container, {backgroundColor: theme.colors.background}]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.content}>
                {/* Header */}
                <AppText variant="heading">Anmelden</AppText>
                <AppText variant="body" color={theme.colors.textSecondary} style={{marginBottom: theme.spacing.xl}}>
                    Willkommen zurück bei Pavio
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

                {/* E-Mail Eingabe */}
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

                {/* Passwort Eingabe */}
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

                {/* Login Button */}
                <PrimaryButton label="Anmelden" onPress={handleLogin} loading={loading}/>

                {/* Link zur Registrierung */}
                <View style={styles.linkContainer}>
                    <AppText variant="label" color={theme.colors.textSecondary}>Noch kein Konto? </AppText>
                    <Link href="/(auth)/register" asChild>
                        <Pressable>
                            <AppText variant="label" color={theme.colors.primary}>Registrieren</AppText>
                        </Pressable>
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}

export default LoginScreen

const styles = StyleSheet.create({
    container: {flex: 1},
    content: {flex: 1, justifyContent: 'center', paddingHorizontal: 24},
    input: {height: 56, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginBottom: 16},
    errorContainer: {marginBottom: 16},
    linkContainer: {flexDirection: 'row', justifyContent: 'center', marginTop: 24},
})
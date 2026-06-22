import { useState } from 'react'
import {
    View,
    TextInput,
    Pressable,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native'
import { Link, useRouter } from 'expo-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import {useTheme} from "../../shared/theme/themeProvider";
import {AppText} from "../../components/form/appText";
import PrimaryButton from "../../components/form/buttons/solid_filled/defaultButton";
import AsyncStorage from "@react-native-async-storage/async-storage";


const LoginScreen = () => {
    const router = useRouter()
    const theme = useTheme()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Bitte fülle alle Felder aus.')
            return
        }
        setLoading(true)
        setError(null)
        try {
            await signInWithEmailAndPassword(auth, email, password)
            await AsyncStorage.setItem('hasOnboarded', 'true')
            router.replace('/')
        } catch (e: any) {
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
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.content}>
                <AppText variant="heading">Anmelden</AppText>
                <AppText variant="body" color={theme.colors.textSecondary} style={{ marginBottom: theme.spacing.xl }}>
                    Willkommen zurück bei Pavio
                </AppText>

                {error && (
                    <View style={[styles.errorContainer, { backgroundColor: theme.colors.errorSoftBg, borderRadius: theme.radius.sm, padding: theme.spacing.md }]}>
                        <AppText variant="caption" color={theme.colors.error}>{error}</AppText>
                    </View>
                )}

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

                <PrimaryButton label="Anmelden" onPress={handleLogin} loading={loading} />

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
    container: { flex: 1 },
    content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
    input: { height: 56, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginBottom: 16 },
    errorContainer: { marginBottom: 16 },
    linkContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
})
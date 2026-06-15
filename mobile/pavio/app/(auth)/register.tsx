import {useState} from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import {Link, useRouter} from 'expo-router';
import {createUserWithEmailAndPassword} from 'firebase/auth';
import {auth} from '../../lib/firebase';

const RegisterScreen = () => {

    const router = useRouter();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRegister = async () => {
        if (!email || !password || !confirmPassword) {
            setError('Bitte fülle alle Felder aus.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwörter stimmen nicht überein.');
            return;
        }

        if (password.length < 6) {
            setError('Das Passwort muss mindestens 6 Zeichen lang sein.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            router.replace('/');
        } catch (e: any) {
            console.error('Registrierung Fehler:', e);
            switch (e.code) {
                case 'auth/invalid-email':
                    setError('Ungültige E-Mail-Adresse.');
                    break;
                case 'auth/email-already-in-use':
                    setError('Diese E-Mail-Adresse wird bereits verwendet.');
                    break;
                case 'auth/weak-password':
                    setError('Das Passwort ist zu schwach.');
                    break;
                default:
                    setError('Registrierung fehlgeschlagen. Bitte versuche es erneut.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={styles.container}
                              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={styles.content}>
                <Text style={styles.title}>Registrieren</Text>
                <Text style={styles.subtitle}>Erstelle dein Pavio-Konto</Text>

                {
                    error && (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )
                }

                <TextInput style={styles.input}
                           placeholder="E-Mail"
                           placeholderTextColor="#A3A3A3"
                           keyboardType="email-address"
                           autoCapitalize="none"
                           autoCorrect={false}
                           value={email}
                           onChangeText={setEmail}/>

                <TextInput style={styles.input}
                           placeholder="Passwort"
                           placeholderTextColor="#A3A3A3"
                           secureTextEntry
                           value={password}
                           onChangeText={setPassword}/>

                <TextInput style={styles.input}
                           placeholder="Passwort bestätigen"
                           placeholderTextColor="#A3A3A3"
                           secureTextEntry
                           value={confirmPassword}
                           onChangeText={setConfirmPassword}/>

                <Pressable style={[styles.button, loading && styles.buttonDisabled]}
                           onPress={handleRegister}
                           disabled={loading}>
                    {
                        loading ? (
                            <ActivityIndicator color="#fffffff"/>
                        ) : (
                            <Text style={styles.buttonText}>Registrieren</Text>
                        )
                    }
                </Pressable>

                <View style={styles.linkContainer}>
                    <Text style={styles.linkText}>Bereits ein Konto? </Text>
                    <Link href="/(auth)/login" asChild>
                        <Pressable>
                            <Text style={styles.link}>Anmelden</Text>
                        </Pressable>
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

export default RegisterScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#0D0221',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#A3A3A3',
        marginBottom: 32,
    },
    input: {
        height: 56,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        marginBottom: 16,
        color: '#0D0221',
    },
    button: {
        height: 56,
        backgroundColor: '#0D0221',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    errorContainer: {
        backgroundColor: '#FDECEA',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    errorText: {
        color: '#D32F2F',
        fontSize: 14,
    },
    linkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
    },
    linkText: {
        color: '#A3A3A3',
        fontSize: 14,
    },
    link: {
        color: '#0D0221',
        fontSize: 14,
        fontWeight: '600',
    },
});
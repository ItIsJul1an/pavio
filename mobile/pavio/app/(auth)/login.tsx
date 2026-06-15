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
import {signInWithEmailAndPassword} from 'firebase/auth';
import {auth} from '../../lib/firebase';

const LoginScreen = () => {

    const router = useRouter();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Bitte fülle alle Felder aus.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.replace('/');
        } catch (e: any) {
            console.error('Login Fehler:', e);
            switch (e.code) {
                case 'auth/invalid-email':
                    setError('Ungültige E-Mail-Adresse.');
                    break;
                case 'auth/user-not-found':
                    setError('Benutzer nicht gefunden.');
                    break;
                case 'auth/wrong-password':
                    setError('Falsches Passwort.');
                    break;
                case 'auth/invalid-credential':
                    setError('Ungültige Anmeldedaten.');
                    break;
                default:
                    setError('Anmeldung fehlgeschlagen. Bitte versuche es erneut.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={styles.container}
                              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={styles.content}>
                <Text style={styles.title}>Anmelden</Text>
                <Text style={styles.subtitle}>Willkommen zurück bei Pavio</Text>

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

                <Pressable style={[styles.button, loading && styles.buttonDisabled]}
                           onPress={handleLogin}
                           disabled={loading}>

                    {
                        loading ? (
                            <ActivityIndicator color="#fffffff"/>
                        ) : (
                            <Text style={styles.buttonText}>Anmelden</Text>
                        )
                    }
                </Pressable>

                <View style={styles.linkContainer}>
                    <Text style={styles.linkText}>Noch kein Konto? </Text>
                    <Link href="/(auth)/register" asChild>
                        <Pressable>
                            <Text style={styles.link}>Registrieren</Text>
                        </Pressable>
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

export default LoginScreen;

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
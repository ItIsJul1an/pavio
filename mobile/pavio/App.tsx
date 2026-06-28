import {useEffect, useRef, useState} from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    Image,
    StyleSheet,
    Animated,
    ActivityIndicator,
    SafeAreaView,
} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    type User,
} from 'firebase/auth';
import {auth} from './lib/firebase';
import MapScreen from "./app/(tabs)/map";
import {useTheme, useThemedStyles} from "./shared/theme/themeProvider";
import {Theme} from "./shared/theme/types";

type AuthScreen = 'login' | 'register';

function useToast() {
    const opacity = useRef(new Animated.Value(0)).current;
    const [msg, setMsg] = useState('');
    const [ok, setOk] = useState(true);

    const show = (text: string, success: boolean) => {
        setMsg(text);
        setOk(success);
        Animated.sequence([
            Animated.timing(opacity, {toValue: 1, duration: 200, useNativeDriver: true}),
            Animated.delay(2200),
            Animated.timing(opacity, {toValue: 0, duration: 300, useNativeDriver: true}),
        ]).start();
    };

    // theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const Toast = () => (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.toast,
                {opacity, backgroundColor: ok ? theme.colors.success : theme.colors.error},
            ]}
        >
            <Text style={styles.toastText}>{msg}</Text>
        </Animated.View>
    );

    return {show, Toast};
}

export default function App() {
    const {show, Toast} = useToast();
    const [user, setUser] = useState<User | null>(null);
    const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [photoUrl, setPhotoUrl] = useState<string | null>(null);

    useEffect(() => onAuthStateChanged(auth, setUser), []);

    async function register() {
        setBusy(true);
        try {
            await createUserWithEmailAndPassword(auth, email.trim(), password);
            show('Registriert & angemeldet', true);
        } catch (e: any) {
            show(`${e?.code ?? 'Fehler'}`, false);
        } finally {
            setBusy(false);
        }
    }

    async function login() {
        setBusy(true);
        try {
            await signInWithEmailAndPassword(auth, email.trim(), password);
            show('Erfolgreich angemeldet', true);
        } catch (e: any) {
            show(`${e?.code ?? 'Fehler'}`, false);
        } finally {
            setBusy(false);
        }
    }

    if (!user && authScreen === 'login') {

        // theme
        const theme = useTheme()
        const styles = useThemedStyles(createStyles)

        return (


            <SafeAreaView style={styles.authContainer}>
                <StatusBar style="dark"/>

                <View style={styles.logoCard}>
                    <View style={styles.logoIcon}>
                        <Text style={styles.logoIconText}>P</Text>
                    </View>
                    <Text style={styles.logoTitle}>PAVIO</Text>
                    <Text style={styles.logoSubtitle}>Weg frei? Pavio weiß es.</Text>
                </View>

                <View style={styles.authCard}>
                    <Text style={styles.authEyebrow}>Willkommen zurück</Text>
                    <Text style={styles.authTitle}>Einloggen</Text>
                    <Text style={styles.authText}>
                        Melde dich an und prüfe deine Routen, Baustellen und Sperren in deiner Nähe.
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="E-Mail"
                        placeholderTextColor="#9ca3af"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Passwort"
                        placeholderTextColor="#9ca3af"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                    <Pressable style={styles.primaryButton} onPress={login} disabled={busy}>
                        <Text style={styles.primaryButtonText}>Einloggen</Text>
                    </Pressable>

                    <Pressable onPress={() => setAuthScreen('register')} disabled={busy}>
                        <Text style={styles.linkText}>
                            Noch kein Konto? <Text style={styles.linkTextStrong}>Registrieren</Text>
                        </Text>
                    </Pressable>
                </View>

                {busy && <ActivityIndicator style={styles.loader}/>}
                <Toast/>
            </SafeAreaView>
        );
    }

    if (!user && authScreen === 'register') {
        // theme
        const theme = useTheme()
        const styles = useThemedStyles(createStyles)

        return (
            <SafeAreaView style={styles.authContainer}>
                <StatusBar style="dark"/>

                <View style={styles.logoCard}>
                    <View style={styles.logoIcon}>
                        <Text style={styles.logoIconText}>P</Text>
                    </View>
                    <Text style={styles.logoTitle}>PAVIO</Text>
                    <Text style={styles.logoSubtitle}>Dein smarter Routenbegleiter.</Text>
                </View>

                <View style={styles.authCard}>
                    <Text style={styles.authEyebrow}>Neu bei Pavio?</Text>
                    <Text style={styles.authTitle}>Konto erstellen</Text>
                    <Text style={styles.authText}>
                        Erstelle dein Konto und speichere wichtige Wege wie Arbeitsweg, Schulweg oder Einkauf.
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="E-Mail"
                        placeholderTextColor="#9ca3af"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Passwort min. 6 Zeichen"
                        placeholderTextColor="#9ca3af"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                    <Pressable style={styles.primaryButton} onPress={register} disabled={busy}>
                        <Text style={styles.primaryButtonText}>Registrieren</Text>
                    </Pressable>

                    <Pressable onPress={() => setAuthScreen('login')} disabled={busy}>
                        <Text style={styles.linkText}>
                            Schon registriert? <Text style={styles.linkTextStrong}>Einloggen</Text>
                        </Text>
                    </Pressable>
                </View>

                {busy && <ActivityIndicator style={styles.loader}/>}
                <Toast/>
            </SafeAreaView>
        );
    }

    // theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <SafeAreaView style={styles.homeContainer}>
            <StatusBar style="dark"/>

            <MapScreen/>

            {busy && <ActivityIndicator style={styles.loader}/>}
            <Toast/>
        </SafeAreaView>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        authContainer: {
            flex: 1,
            backgroundColor: theme.colors.background,
            paddingHorizontal: 22,
            justifyContent: 'center',
        },
        logoCard: { alignItems: 'center', marginBottom: 34 },
        logoIcon: {
            width: 74, height: 74, borderRadius: 22,
            backgroundColor: theme.colors.background,
            alignItems: 'center', justifyContent: 'center',
            shadowColor: '#000000', shadowOpacity: 0.16, shadowRadius: 18,
            shadowOffset: { width: 0, height: 8 }, elevation: 6,
            borderWidth: 1, borderColor: theme.colors.border,
        },
        logoIconText: {
            ...theme.typography.display,
            color: theme.colors.text,
        },
        logoTitle: {
            ...theme.typography.heading,
            marginTop: 18,
            letterSpacing: 4,
            color: theme.colors.text,
        },
        logoSubtitle: {
            ...theme.typography.caption,
            marginTop: 7,
            color: theme.colors.text,
        },
        authCard: {
            backgroundColor: theme.colors.background,
            borderRadius: 28,
            padding: 22,
            shadowColor: '#000000', shadowOpacity: 0.08, shadowRadius: 20,
            shadowOffset: { width: 0, height: 10 }, elevation: 4,
        },
        authEyebrow: {
            ...theme.typography.label,
            color: theme.colors.error,
            marginBottom: 8,
        },
        authTitle: {
            ...theme.typography.heading,
            color: theme.colors.text,
            marginBottom: 8,
        },
        authText: {
            ...theme.typography.body,
            lineHeight: 20,
            color: theme.colors.text,
            marginBottom: 22,
        },
        input: {
            height: 52,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: 14,
            paddingHorizontal: 16,
            ...theme.typography.body,
            color: theme.colors.text,
            backgroundColor: theme.colors.background,
            marginBottom: 12,
        },
        primaryButton: {
            height: 54,
            borderRadius: 16,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 8,
        },
        primaryButtonText: {
            ...theme.typography.button,
            color: theme.colors.onPrimary, // war vorher theme.colors.text – Bug, siehe unten
            fontSize: 15,
        },
        linkText: {
            ...theme.typography.body,
            textAlign: 'center',
            marginTop: 18,
            color: theme.colors.accentSoftText,
        },
        linkTextStrong: {
            color: theme.colors.text,
            fontWeight: '800',
        },
        homeContainer: { flex: 1, backgroundColor: theme.colors.background },
        homeHeader: {
            paddingHorizontal: 22, paddingTop: 18, paddingBottom: 16,
            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        },
        homeEyebrow: {
            ...theme.typography.label,
            letterSpacing: 3,
            color: theme.colors.primary,
        },
        homeTitle: {
            ...theme.typography.heading,
            color: theme.colors.text,
            marginTop: 4,
        },
        avatar: {
            width: 44, height: 44, borderRadius: 22,
            backgroundColor: theme.colors.primary,
            alignItems: 'center', justifyContent: 'center',
            shadowColor: '#000000', shadowOpacity: 0.18, shadowRadius: 10,
            shadowOffset: { width: 0, height: 5 }, elevation: 4,
        },
        avatarText: {
            ...theme.typography.title,
            color: theme.colors.onPrimary,
        },
        mapCard: {
            marginHorizontal: 18, borderRadius: 30,
            backgroundColor: theme.colors.background,
            overflow: 'hidden', height: 390,
            borderWidth: 1, borderColor: theme.colors.border,
        },
        searchPill: {
            position: 'absolute', zIndex: 2, top: 18, left: 18, right: 18,
            height: 44, borderRadius: 14,
            backgroundColor: theme.colors.surface,
            justifyContent: 'center', paddingHorizontal: 16,
            shadowColor: '#000000', shadowOpacity: 0.08, shadowRadius: 10,
            shadowOffset: { width: 0, height: 5 }, elevation: 3,
        },
        searchText: {
            ...theme.typography.caption,
            color: theme.colors.textSecondary,
        },
        fakeMap: { flex: 1, backgroundColor: theme.colors.background },
        roadOne: {
            position: 'absolute', width: 260, height: 12,
            backgroundColor: theme.colors.surface,
            top: 160, left: -20, transform: [{ rotate: '-28deg' }], borderRadius: 8,
        },
        roadTwo: {
            position: 'absolute', width: 260, height: 12,
            backgroundColor: theme.colors.surface,
            top: 230, right: -30, transform: [{ rotate: '42deg' }], borderRadius: 8,
        },
        roadThree: {
            position: 'absolute', width: 190, height: 10,
            backgroundColor: theme.colors.success,
            top: 210, left: 90, transform: [{ rotate: '-54deg' }], borderRadius: 8,
        },
        userDot: {
            position: 'absolute', width: 28, height: 28, borderRadius: 14,
            backgroundColor: theme.colors.primary,
            borderWidth: 5, borderColor: theme.colors.accentSoftBg,
            top: 230, left: 120,
        },
        blockDot: {
            position: 'absolute', width: 34, height: 34, borderRadius: 17,
            backgroundColor: theme.colors.error,
            alignItems: 'center', justifyContent: 'center',
            top: 145, right: 110,
            borderWidth: 4, borderColor: theme.colors.errorSoftBg,
        },
        blockDotText: {
            ...theme.typography.label,
            color: theme.colors.onStatus,
        },
        bottomSheet: {
            position: 'absolute', left: 0, right: 0, bottom: 0,
            backgroundColor: theme.colors.surface,
            borderTopLeftRadius: 32, borderTopRightRadius: 32,
            paddingHorizontal: 22, paddingTop: 14, paddingBottom: 28,
            shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 18,
            shadowOffset: { width: 0, height: -8 }, elevation: 10,
        },
        sheetHandle: {
            alignSelf: 'center', width: 44, height: 4, borderRadius: 2,
            backgroundColor: theme.colors.border, marginBottom: 18,
        },
        sheetLabel: {
            ...theme.typography.label,
            alignSelf: 'flex-start',
            backgroundColor: theme.colors.errorSoftBg,
            color: theme.colors.error,
            paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10,
            marginBottom: 10,
        },
        sheetTitle: {
            ...theme.typography.heading,
            fontSize: 22,
            color: theme.colors.text,
            marginBottom: 8,
        },
        sheetText: {
            ...theme.typography.caption,
            fontSize: 13,
            lineHeight: 19,
            color: theme.colors.textSecondary,
            marginBottom: 12,
        },
        logoutButton: {
            height: 50, borderRadius: 16,
            backgroundColor: theme.colors.background,
            alignItems: 'center', justifyContent: 'center',
            marginTop: 12,
        },
        logoutButtonText: {
            ...theme.typography.button,
            fontSize: 15,
            color: theme.colors.text,
        },
        preview: {
            width: '100%', height: 150, borderRadius: 16,
            marginTop: 14, backgroundColor: theme.colors.border,
        },
        loader: { marginTop: 14 },
        toast: {
            position: 'absolute', bottom: 50, left: 24, right: 24,
            padding: 14, borderRadius: 16, alignItems: 'center',
        },
        toastText: {
            ...theme.typography.bodyMedium,
            color: theme.colors.onStatus,
        },
    })
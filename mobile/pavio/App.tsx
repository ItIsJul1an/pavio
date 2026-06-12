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
import * as ImagePicker from 'expo-image-picker';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    type User,
} from 'firebase/auth';
import {auth} from './lib/firebase';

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

    const Toast = () => (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.toast,
                {opacity, backgroundColor: ok ? '#16a34a' : '#dc2626'},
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

    return (
        <SafeAreaView style={styles.homeContainer}>
            <StatusBar style="dark"/>

            <View style={styles.homeHeader}>
                <View>
                    <Text style={styles.homeEyebrow}>PAVIO</Text>
                    <Text style={styles.homeTitle}>Home</Text>
                </View>

                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {(user?.email?.[0] ?? 'P').toUpperCase()}
                    </Text>
                </View>
            </View>

            <View style={styles.mapCard}>
                <View style={styles.searchPill}>
                    <Text style={styles.searchText}>Ort, Straße oder Route prüfen</Text>
                </View>

                <View style={styles.fakeMap}>
                    <View style={styles.roadOne}/>
                    <View style={styles.roadTwo}/>
                    <View style={styles.roadThree}/>
                    <View style={styles.userDot}/>
                    <View style={styles.blockDot}>
                        <Text style={styles.blockDotText}>!</Text>
                    </View>
                </View>
            </View>

            <View style={styles.bottomSheet}>
                <View style={styles.sheetHandle}/>
                <Text style={styles.sheetLabel}>Aktuell</Text>
                <Text style={styles.sheetTitle}>Keine kritischen Sperren auf deiner Route</Text>
                <Text style={styles.sheetText}>
                    Angemeldet als {user?.email ?? user?.uid}
                </Text>

                {photoUrl && (
                    <Image source={{uri: photoUrl}} style={styles.preview}/>
                )}

                <Pressable
                    style={styles.logoutButton}
                    onPress={() => signOut(auth)}
                    disabled={busy}
                >
                    <Text style={styles.logoutButtonText}>Abmelden</Text>
                </Pressable>
            </View>

            {busy && <ActivityIndicator style={styles.loader}/>}
            <Toast/>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    authContainer: {
        flex: 1,
        backgroundColor: '#f7f6f2',
        paddingHorizontal: 22,
        justifyContent: 'center',
    },
    logoCard: {
        alignItems: 'center',
        marginBottom: 34,
    },
    logoIcon: {
        width: 74,
        height: 74,
        borderRadius: 22,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000000',
        shadowOpacity: 0.16,
        shadowRadius: 18,
        shadowOffset: {width: 0, height: 8},
        elevation: 6,
        borderWidth: 1,
        borderColor: '#ebe7dd',
    },
    logoIconText: {
        fontSize: 34,
        fontWeight: '900',
        color: '#171717',
    },
    logoTitle: {
        marginTop: 18,
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: 4,
        color: '#111111',
    },
    logoSubtitle: {
        marginTop: 7,
        fontSize: 12,
        color: '#8b857b',
    },
    authCard: {
        backgroundColor: '#ffffff',
        borderRadius: 28,
        padding: 22,
        shadowColor: '#000000',
        shadowOpacity: 0.08,
        shadowRadius: 20,
        shadowOffset: {width: 0, height: 10},
        elevation: 4,
    },
    authEyebrow: {
        fontSize: 12,
        fontWeight: '700',
        color: '#ef4444',
        marginBottom: 8,
    },
    authTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: '#111111',
        marginBottom: 8,
    },
    authText: {
        fontSize: 14,
        lineHeight: 20,
        color: '#77736b',
        marginBottom: 22,
    },
    input: {
        height: 52,
        borderWidth: 1,
        borderColor: '#ece9e1',
        borderRadius: 14,
        paddingHorizontal: 16,
        fontSize: 15,
        color: '#111111',
        backgroundColor: '#fbfaf7',
        marginBottom: 12,
    },
    primaryButton: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#111111',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '800',
    },
    linkText: {
        textAlign: 'center',
        marginTop: 18,
        fontSize: 14,
        color: '#7c776f',
    },
    linkTextStrong: {
        color: '#111111',
        fontWeight: '800',
    },
    homeContainer: {
        flex: 1,
        backgroundColor: '#f7f6f2',
    },
    homeHeader: {
        paddingHorizontal: 22,
        paddingTop: 18,
        paddingBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    homeEyebrow: {
        fontSize: 11,
        fontWeight: '900',
        letterSpacing: 3,
        color: '#8b857b',
    },
    homeTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: '#111111',
        marginTop: 4,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#1677ff',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000000',
        shadowOpacity: 0.18,
        shadowRadius: 10,
        shadowOffset: {width: 0, height: 5},
        elevation: 4,
    },
    avatarText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '900',
    },
    mapCard: {
        marginHorizontal: 18,
        borderRadius: 30,
        backgroundColor: '#e8e5dc',
        overflow: 'hidden',
        height: 390,
        borderWidth: 1,
        borderColor: '#ece8df',
    },
    searchPill: {
        position: 'absolute',
        zIndex: 2,
        top: 18,
        left: 18,
        right: 18,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        paddingHorizontal: 16,
        shadowColor: '#000000',
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: {width: 0, height: 5},
        elevation: 3,
    },
    searchText: {
        color: '#9b958b',
        fontSize: 13,
    },
    fakeMap: {
        flex: 1,
        backgroundColor: '#ebe8df',
    },
    roadOne: {
        position: 'absolute',
        width: 260,
        height: 12,
        backgroundColor: '#ffffff',
        top: 160,
        left: -20,
        transform: [{rotate: '-28deg'}],
        borderRadius: 8,
    },
    roadTwo: {
        position: 'absolute',
        width: 260,
        height: 12,
        backgroundColor: '#ffffff',
        top: 230,
        right: -30,
        transform: [{rotate: '42deg'}],
        borderRadius: 8,
    },
    roadThree: {
        position: 'absolute',
        width: 190,
        height: 10,
        backgroundColor: '#34c77b',
        top: 210,
        left: 90,
        transform: [{rotate: '-54deg'}],
        borderRadius: 8,
    },
    userDot: {
        position: 'absolute',
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#3b82f6',
        borderWidth: 5,
        borderColor: '#cfe0ff',
        top: 230,
        left: 120,
    },
    blockDot: {
        position: 'absolute',
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#ef4444',
        alignItems: 'center',
        justifyContent: 'center',
        top: 145,
        right: 110,
        borderWidth: 4,
        borderColor: '#ffd2d2',
    },
    blockDotText: {
        color: '#ffffff',
        fontWeight: '900',
    },
    bottomSheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 22,
        paddingTop: 14,
        paddingBottom: 28,
        shadowColor: '#000000',
        shadowOpacity: 0.12,
        shadowRadius: 18,
        shadowOffset: {width: 0, height: -8},
        elevation: 10,
    },
    sheetHandle: {
        alignSelf: 'center',
        width: 44,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#ddd8cf',
        marginBottom: 18,
    },
    sheetLabel: {
        alignSelf: 'flex-start',
        backgroundColor: '#fff0f0',
        color: '#ef4444',
        fontSize: 11,
        fontWeight: '800',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
        marginBottom: 10,
    },
    sheetTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: '#111111',
        marginBottom: 8,
    },
    sheetText: {
        fontSize: 13,
        lineHeight: 19,
        color: '#77736b',
        marginBottom: 12,
    },
    logoutButton: {
        height: 50,
        borderRadius: 16,
        backgroundColor: '#f4f2ed',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
    },
    logoutButtonText: {
        color: '#111111',
        fontSize: 15,
        fontWeight: '800',
    },
    preview: {
        width: '100%',
        height: 150,
        borderRadius: 16,
        marginTop: 14,
        backgroundColor: '#eee',
    },
    loader: {
        marginTop: 14,
    },
    toast: {
        position: 'absolute',
        bottom: 50,
        left: 24,
        right: 24,
        padding: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    toastText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 15,
    },
});
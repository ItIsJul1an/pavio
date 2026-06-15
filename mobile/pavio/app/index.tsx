import {useEffect, useState} from 'react';
import {View, Text, Pressable, StyleSheet, ActivityIndicator} from 'react-native';
import {useRouter} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {onAuthStateChanged} from 'firebase/auth';
import {auth} from '../lib/firebase';

export default function HomePage() {

    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Benutzer ist angemeldet
                const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');
                if (hasOnboarded === 'true') {
                    router.replace('/(tabs)/map');
                } else {
                    setLoading(false); // Onboarding anzeigen
                }
            } else {
                // Benutzer ist nicht angemeldet -> Login
                router.replace('/(auth)/login');
            }
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#0D0221"/>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Pavio</Text>
            <Text style={styles.subtitle}>Entdecke neue Wege</Text>

            <Pressable
                style={styles.button}
                onPress={async () => {
                    await AsyncStorage.setItem('hasOnboarded', 'true');
                    router.replace('/(tabs)/map');
                }}
            >
                <Text style={styles.buttonText}>Loslegen</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#0D0221',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 18,
        color: '#A3A3A3',
        marginBottom: 48,
    },
    button: {
        width: '100%',
        height: 56,
        backgroundColor: '#0D0221',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
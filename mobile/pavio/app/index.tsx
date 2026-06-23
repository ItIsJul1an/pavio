import {useEffect, useRef, useState} from 'react';
import {View, Text, Pressable, StyleSheet, Dimensions, FlatList, ActivityIndicator} from 'react-native';
import {useRouter} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {onAuthStateChanged} from 'firebase/auth';
import {auth, db} from '../lib/firebase';
import LottieView from "lottie-react-native";
import * as ExpoLocation from 'expo-location'
import { Linking } from 'react-native'
import {Theme} from "../shared/theme/types";
import {useTheme, useThemedStyles} from "../shared/theme/themeProvider";
import {collection, getDocs, query, where} from 'firebase/firestore';
import {ClosureDoc, isRouteAffectedByClosure, UserRouteDoc} from "../shared/utils/routeClosureCheck";

const { width } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        title: 'Weg frei?\nPavio weiß es.',
        description: 'Sieh Baustellen, Events und Sperren in deiner Nähe — live und im Voraus.',
        animation: require('../assets/animations/carDrivingOnboarding.json'),
    },
    {
        id: '2',
        title: 'Damit Pavio funktioniert',
        description: 'Pavio benutzt Standortdaten um dir Sperren und Baustellen in deiner Nähe zu zeigen.',
        animation: require('../assets/animations/mapMarker.json'),
    },
    {
        id: '3',
        title: 'Route anlegen',
        description: 'Leg deine Routen an und bekomm automatisch Bescheid wenn sich was ändert.',
        animation: require('../assets/animations/pathLoop.json'),
    },
];

export default function HomePage() {
    const router = useRouter();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const flatListRef = useRef<FlatList>(null);

    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');
                if (hasOnboarded === 'true') {
                    router.replace('/(tabs)/map');
                } else {
                    setLoading(false); // Onboarding anzeigen
                }
            } else {
                router.replace('/(auth)/login');
            }
        });

        return () => unsubscribe();
    }, []);



    const finish = async () => {
        await AsyncStorage.setItem('hasOnboarded', 'true');
        router.replace('/(tabs)/map');
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0D0221"/>
            </View>
        );
    }



    return (
        <View style={styles.container}>
            <FlatList
                ref={flatListRef}
                data={SLIDES}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                onScroll={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / width);
                    setCurrentIndex(index);
                }}
                scrollEventThrottle={16}
                renderItem={({ item }) => (
                    <View style={styles.slide}>
                        <View style={styles.animationContainer}>
                            <LottieView
                                source={item.animation}
                                autoPlay
                                loop
                                style={{ width: 280, height: 280 }}
                            />
                        </View>
                        <Text style={styles.title}>{item.title}</Text>
                        <Text style={styles.description}>{item.description}</Text>
                    </View>
                )}
            />

            {/* Dots */}
            <View style={styles.dots}>
                {SLIDES.map((_, i) => (
                    <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
                ))}
            </View>

            <View style={styles.bottom}>
                <Pressable style={styles.buttonPrimary} onPress={finish}>
                    <Text style={styles.buttonPrimaryText}>Loslegen</Text>
                </Pressable>
            </View>
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
    loadingContainer: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center' },
    container: { flex: 1, backgroundColor: theme.colors.background },
    skip: { position: 'absolute', top: 56, right: 24, zIndex: 10 },
    skipText: { color: '#999', fontSize: 14 },
    slide: { width, flex: 1, alignItems: 'flex-start', justifyContent: 'center', padding: 32 },
    animationContainer: {
        backgroundColor: theme.colors.surface,
        borderRadius: 24,
        padding: 16,
        marginBottom: 40,
    },
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'left', marginBottom: 10, color: theme.colors.text },
    description: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'left', lineHeight: 24 },
    dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 30 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.textSecondary, marginHorizontal: 4 },
    dotActive: { backgroundColor: theme.colors.primary, width: 20 },
    bottom: { paddingHorizontal: 32, paddingBottom: 48, gap: 20 },
    buttonPrimary: {
        backgroundColor: theme.colors.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonPrimaryText: { color: theme.colors.accentSoftText, fontWeight: '600', fontSize: 16 },
});
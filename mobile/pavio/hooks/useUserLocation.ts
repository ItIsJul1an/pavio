import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEffect, useRef, useState} from 'react';
import {AppState} from 'react-native';

const LAST_LOCATION_KEY = 'pavio_last_known_location';

// Fallback region if there's no permission and no cached location yet
const DEFAULT_REGION = {
    latitude: 48.366,
    longitude: 14.515, // Hagenberg / Upper Austria area
    latitudeDelta: 1,
    longitudeDelta: 1,
};

export function useUserLocation() {
    const [region, setRegion] = useState(DEFAULT_REGION);
    const [permissionDenied, setPermissionDenied] = useState(false);
    const [loading, setLoading] = useState(true);
    const appState = useRef(AppState.currentState);

    const checkAndLoad = async () => {
        setLoading(true);

        // 1. Load cached location first so the map isn't empty while we wait
        const cached = await AsyncStorage.getItem(LAST_LOCATION_KEY);
        if (cached) setRegion(JSON.parse(cached));

        // 2. Actively request permission. If already granted/denied before,
        //    this won't show a popup again - it just returns the existing status.
        const {status} = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
            setPermissionDenied(true);
            setLoading(false);
            return;
        }

        setPermissionDenied(false);

        // 3. Get a fresh location and cache it
        const pos = await Location.getCurrentPositionAsync({});
        const newRegion = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
        };
        setRegion(newRegion);
        await AsyncStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(newRegion));
        setLoading(false);
    };

    // check permissoin
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
                checkAndLoad();
            }
            appState.current = nextAppState;
        });

        return () => subscription.remove();
    }, []);

    useEffect(() => {
        checkAndLoad();
    }, []);

    // Called from the modal when the user taps "Try again"
    const retryPermission = async () => {
        const {status} = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
            await checkAndLoad();
        }
        return status;
    };

    return {region, permissionDenied, loading, retryPermission};
}
/**
 * @fileoverview Hook zur Ermittlung und Verwaltung des Standorts des Users / der Userin.
 *
 * Dieser Hook fragt die Standort-Berechtigung an, lädt bei Bedarf einen zwischengespeicherten
 * Standort als Sofort-Anzeige und holt anschließend die aktuelle GPS-Position. Zusätzlich
 * reagiert er auf App-Statuswechsel (z.B. Rückkehr aus den Einstellungen), um die Berechtigung
 * erneut zu prüfen.
 *
 * @module hooks/useUserLocation
 */

import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEffect, useRef, useState} from 'react';
import {AppState} from 'react-native';

/** Storage-Key für die zuletzt bekannte Position in AsyncStorage */
const LAST_LOCATION_KEY = 'pavio_last_known_location';

/** Fallback-Region, falls keine Berechtigung und kein gecachter Standort vorhanden ist */
const DEFAULT_REGION = {
    latitude: 48.366,
    longitude: 14.515, // Hagenberg / Oberösterreich
    latitudeDelta: 1,
    longitudeDelta: 1,
};

/**
 * Rückgabewerte des useUserLocation Hooks.
 */
interface UseUserLocationReturn {
    /** Aktuelle Kartenregion (Standort oder Fallback) */
    region: typeof DEFAULT_REGION
    /** Ob die Standort-Berechtigung verweigert wurde */
    permissionDenied: boolean
    /** Ob der Standort aktuell geladen wird */
    loading: boolean
    /** Fragt die Berechtigung erneut an (z.B. Button im Permission-Modal) */
    retryPermission: () => Promise<Location.PermissionStatus>
}

/**
 * Ermittelt und verwaltet den aktuellen Standort des Users / der Userin für die Kartenansicht.
 *
 * Der Hook arbeitet in folgenden Schritten:
 * 1. **Cache laden**: Zuerst wird ein zwischengespeicherter Standort aus AsyncStorage geladen,
 *    damit die Karte sofort etwas anzeigt, während die echte Position geholt wird.
 * 2. **Berechtigung prüfen**: Über `requestForegroundPermissionsAsync` wird die Standort-
 *    Berechtigung angefragt. War sie bereits erteilt/verweigert, erscheint kein erneuter Dialog.
 * 3. **Position holen**: Bei erteilter Berechtigung wird die aktuelle GPS-Position abgerufen
 *    und sowohl im State als auch in AsyncStorage für den nächsten App-Start gespeichert.
 *
 * Zusätzlich reagiert der Hook auf `AppState`-Wechsel: Kehrt die App aus dem Hintergrund
 * zurück (z.B. nach Aktivieren der Berechtigung in den System-Einstellungen), wird die
 * Berechtigung automatisch erneut geprüft.
 *
 * @returns Hook-State und -Funktionen
 *
 * @example
 * ```tsx
 * const { region, permissionDenied, loading, retryPermission } = useUserLocation()
 *
 * if (permissionDenied) {
 *   return (
 *     <Modal visible>
 *       <Button title="Erneut versuchen" onPress={retryPermission} />
 *     </Modal>
 *   )
 * }
 *
 * <MapView region={region} />
 * ```
 */
export function useUserLocation(): UseUserLocationReturn {

    /** Aktuell angezeigte Kartenregion */
    const [region, setRegion] = useState(DEFAULT_REGION);

    /** Ob die Standort-Berechtigung verweigert wurde */
    const [permissionDenied, setPermissionDenied] = useState(false);

    /** Ob der Standort aktuell geladen wird */
    const [loading, setLoading] = useState(true);

    /** Ref auf den letzten bekannten AppState, um Foreground-Wechsel zu erkennen */
    const appState = useRef(AppState.currentState);

    /**
     * Lädt den Standort: zuerst Cache, dann Berechtigung prüfen, dann frische Position holen.
     *
     * Workflow:
     * 1. Gecachten Standort laden (Sofort-Anzeige)
     * 2. Berechtigung anfragen (zeigt nur Dialog, falls noch nicht entschieden)
     * 3. Bei Ablehnung: `permissionDenied` setzen und abbrechen
     * 4. Bei Zustimmung: aktuelle Position holen und cachen
     */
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

    /**
     * Beobachtet AppState-Wechsel und prüft die Berechtigung erneut,
     * sobald die App aus dem Hintergrund in den Vordergrund zurückkehrt.
     */
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
                checkAndLoad();
            }
            appState.current = nextAppState;
        });

        return () => subscription.remove();
    }, []);

    /**
     * Initialer Ladevorgang beim Mounten des Hooks.
     */
    useEffect(() => {
        checkAndLoad();
    }, []);

    /**
     * Wird vom Permission-Modal aufgerufen, wenn der User / die Userin
     * "Erneut versuchen" tippt. Fragt die Berechtigung erneut an und
     * lädt bei Erfolg den Standort.
     */
    const retryPermission = async () => {
        const {status} = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
            await checkAndLoad();
        }
        return status;
    };

    return {region, permissionDenied, loading, retryPermission};
}
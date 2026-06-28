/**
 * @fileoverview Routen-Verwaltungs-Screen
 *
 * Zeigt alle gespeicherten Benutzerrouten und ermöglicht:
 * - Übersicht aller gespeicherten Routen
 * - Navigation zur Route-Erstellung
 * - Bearbeiten bestehender Routen
 * - Löschen von Routen (mit Bestätigung)
 *
 * Die Liste wird bei jedem Focus aktualisiert, um neue
 * Routen sofort anzuzeigen.
 *
 * @module app/(tabs)/routes
 */

import {useCallback, useEffect, useState} from "react";
import {FlatList, StyleSheet, Alert} from "react-native";
import {useLocalSearchParams, useRouter} from "expo-router";
import {useFocusEffect} from "@react-navigation/native";

import {listenToRoute} from "../../lib/notifications";
import {getUserRoutes, deleteUserRoute} from "../../lib/collections/user_routes";
import {auth} from "../../lib/firebase";

import NotificationBanner from "../../components/ui/banner/notificationBanner";
import ScreenWrapper from "../../components/ui/layout/screenWrapper";
import ScreenHeader from "../../components/ui/header/screenHeader";
import RouteCard from "../../components/ui/layout/routeCard";
import {ScreenStateContainer} from "../../components/ui/state/screenStateContainer";

import type {UserRoute} from "../../shared/types/user_route";
import {NavigationIcon} from "lucide-react-native";

/**
 * State-Typ für das Notification-Banner.
 * @internal
 */
type BannerState = {
    visible: boolean
    title: string
    body: string
}

/**
 * Routen-Verwaltungs-Screen.
 *
 * Zeigt eine Liste aller gespeicherten Benutzerrouten mit
 * Möglichkeiten zum Erstellen, Bearbeiten und Löschen.
 *
 * **Features:**
 * - Pull-to-Refresh (implizit durch FlatList)
 * - Automatisches Neuladen bei Screen-Focus
 * - Empty-State mit CTA zur Erstellung
 * - Loading- und Error-States
 * - Long-Press zum Löschen
 *
 * @returns React-Komponente für den Routen-Screen
 *
 * @example
 * ```typescript
 * // Automatisch als Tab unter /routes verfügbar
 * // Navigiert zu /route-create für neue Routen
 * ```
 */
export default function Routes() {
    const router = useRouter();
    const {routeId} = useLocalSearchParams();

    /** Notification-Banner State */
    const [banner, setBanner] = useState<BannerState>({
        visible: false,
        title: '',
        body: ''
    });

    /** Liste der geladenen Routen */
    const [routes, setRoutes] = useState<UserRoute[]>([]);

    /** Lade-Zustand */
    const [loading, setLoading] = useState(true);

    /** Fehler-Nachricht */
    const [error, setError] = useState<string | null>(null);

    /**
     * Lädt Real-Time-Updates für eine spezifische Route.
     * Wird verwendet wenn eine routeId als Query-Parameter übergeben wird.
     */
    useEffect(() => {
        if (!routeId) return;

        const unsubscribe = listenToRoute(
            routeId as string,
            (title: string, body: string) => {
                setBanner({visible: true, title, body});
                setTimeout(() => setBanner(b => ({...b, visible: false})), 3500);
            }
        );

        return () => unsubscribe();
    }, [routeId]);

    /**
     * Lädt alle Routen des aktuellen Benutzers.
     */
    const loadRoutes = useCallback(async () => {
        const userId = auth.currentUser?.uid;
        if (!userId) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const fetched = await getUserRoutes(userId);
            setRoutes(fetched);
        } catch (err) {
            setError('Deine Routen konnten nicht geladen werden.');
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Lädt Routen neu, wenn der Screen in den Fokus kommt.
     * Stellt sicher, dass neue Routen sofort angezeigt werden.
     */
    useFocusEffect(
        useCallback(() => {
            loadRoutes();
        }, [loadRoutes])
    );

    /**
     * Navigiert zur Route-Erstellungs-Seite.
     */
    const handleAddRoute = () => {
        router.push('/route-create');
    };

    /**
     * Zeigt einen Bestätigungsdialog und löscht die Route.
     *
     * @param route - Die zu löschende Route
     */
    const handleDeleteRoute = (route: UserRoute) => {
        Alert.alert(
            'Route löschen?',
            `"${route.name}" wird endgültig gelöscht.`,
            [
                {text: 'Abbrechen', style: 'cancel'},
                {
                    text: 'Löschen',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteUserRoute(route.id);
                        setRoutes((prev) => prev.filter((r) => r.id !== route.id));
                    },
                },
            ]
        );
    };

    return (
        <ScreenWrapper>
            {/* Notification Banner für Echtzeit-Updates */}
            <NotificationBanner
                {...banner}
                onConfirm={() => setBanner(b => ({...b, visible: false}))}
                onDismiss={() => setBanner(b => ({...b, visible: false}))}
            />

            {/* Header mit Add-Button */}
            <ScreenHeader title="Meine Routen" onPressAction={handleAddRoute}/>

            {/* Content mit State-Handling */}
            <ScreenStateContainer loading={loading}
                                  error={error}
                                  empty={routes.length === 0}
                                  loadingTitle="Routen werden geladen"
                                  loadingDescription="Deine gespeicherten Wege werden abgerufen..."
                                  emptyTitle="Noch keine Routen angelegt"
                                  emptyDescription="Speichere deinen Arbeitsweg, Schulweg oder andere wichtige Strecken und erhalte Warnungen bei Sperren."
                                  emptyIcon={NavigationIcon}
                                  emptyAction={{
                                      label: 'Erste Route anlegen',
                                      onPress: handleAddRoute,
                                      icon: NavigationIcon,
                                  }}
                                  retryAction={{
                                      label: 'Erneut versuchen',
                                      onPress: loadRoutes,
                                  }}>

                {/* Routen-Liste */}
                <FlatList data={routes}
                          keyExtractor={(item) => item.id}
                          contentContainerStyle={styles.listContent}
                          renderItem={({item}) => (
                              <RouteCard title={item.name}
                                         origin={item.origin.label}
                                         destination={item.destination.label}
                                         onPress={() => router.push(`/route-create?routeId=${item.id}`)}
                                         onLongPress={() => handleDeleteRoute(item)}/>
                          )}/>
            </ScreenStateContainer>
        </ScreenWrapper>
    )
}

/**
 * Statische Styles für den Routen-Screen.
 */
const styles = StyleSheet.create({
    listContent: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 14
    },
})
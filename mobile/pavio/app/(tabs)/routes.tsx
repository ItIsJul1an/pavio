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
import type {UserRoute} from "../../shared/types/user_route";
import {ScreenStateContainer} from "../../components/ui/state/screenStateContainer";
import {NavigationIcon} from "lucide-react-native";

type BannerState = { visible: boolean; title: string; body: string };

export default function Routes() {
    const router = useRouter();
    const {routeId} = useLocalSearchParams();
    const [banner, setBanner] = useState<BannerState>({visible: false, title: '', body: ''});
    const [routes, setRoutes] = useState<UserRoute[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Notification banner for a single route - unrelated to the list below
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

    // Reload every time this screen comes into focus
    // (e.g. right after saving a new route on route-create.tsx)
    useFocusEffect(
        useCallback(() => {
            loadRoutes();
        }, [loadRoutes])
    );

    const handleAddRoute = () => {
        router.push('/route-create');
    };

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
            <NotificationBanner {...banner} onConfirm={() => setBanner(b => ({...b, visible: false}))}
                                onDismiss={() => setBanner(b => ({...b, visible: false}))}/>

            <ScreenHeader title="Meine Routen" onPressAction={handleAddRoute}/>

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
                <FlatList data={routes}
                          keyExtractor={(item) => item.id}
                          contentContainerStyle={styles.listContent}
                          renderItem={({item}) => (
                              <RouteCard
                                  title={item.name}
                                  origin={item.origin.label}
                                  destination={item.destination.label}
                                  onPress={() => router.push(`/route-create?routeId=${item.id}`)}
                                  onLongPress={() => handleDeleteRoute(item)}/>
                          )}/>
            </ScreenStateContainer>
        </ScreenWrapper>
    )
}

const styles = StyleSheet.create({
    loadingContainer: {flex: 1, alignItems: 'center', justifyContent: 'center'},
    emptyContainer: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24},
    emptyText: {fontSize: 15, color: '#999', textAlign: 'center'},
    listContent: {paddingHorizontal: 24, paddingBottom: 24, gap: 14},
})
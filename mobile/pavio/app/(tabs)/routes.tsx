import {useEffect, useState} from "react";
import {View, Text} from "react-native";
import {listenToRoute} from "../../lib/notifications";
import {useLocalSearchParams} from "expo-router";
import NotificationBanner from "../../components/ui/banner/notificationBanner";

type BannerState = { visible: boolean; title: string; body: string };

export default function Routes() {
    const {routeId} = useLocalSearchParams();
    const [banner, setBanner] = useState<BannerState>({visible: false, title: '', body: ''});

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

    return (
        <View style={{flex: 1}}>
            <NotificationBanner {...banner} onConfirm={() => setBanner(b => ({...b, visible: false}))}
                                onDismiss={() => setBanner(b => ({...b, visible: false}))}/>
            <Text>Route Screen</Text>
        </View>
    );
}
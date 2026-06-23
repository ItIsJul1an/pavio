import {Tabs} from "expo-router";
import {Map, Clock, Navigation, User} from 'lucide-react-native';
import {useTheme} from "../../shared/theme/themeProvider";
import {useEffect, useState} from 'react';
import { auth } from '../../lib/firebase';
import {useRouteNotifications} from "../../hooks/useRouteClosureNotification";

export default function TabLayout() {

    const theme = useTheme()

    // notification

    const [notification, setNotification] = useState<{
        title: string;
        body: string;
    } | null>(null);


    return (
        <Tabs screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.textSecondary,
            tabBarStyle: {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.border,
            },
        }}>
            <Tabs.Screen
                name="map"
                options={{title: 'Karte', tabBarIcon: ({color}) => <Map size={20} color={color}/>}}
            />
            <Tabs.Screen
                name="timeline"
                options={{ title: 'Zukunft', tabBarIcon: ({ color }) => <Clock size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="routes"
                options={{ title: 'Routen', tabBarIcon: ({ color }) => <Navigation size={20} color={color} /> }}
            />
            <Tabs.Screen
                name="profile"
                options={{ title: 'Profil', tabBarIcon: ({ color }) => <User size={20} color={color} /> }}
            />
        </Tabs>
    );
}
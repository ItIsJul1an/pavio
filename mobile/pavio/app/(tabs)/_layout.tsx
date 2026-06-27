/**
 * @fileoverview Tab-Navigation Layout der Hauptapp
 *
 * Definiert die untere Tab-Leiste mit vier Hauptbereichen:
 * - **Karte**: Interaktive Karte mit Sperren und Routenplanung
 * - **Zukunft**: Timeline kommender Sperren und Ereignisse
 * - **Routen**: Gespeicherte Benutzerrouten verwalten
 * - **Profil**: Account-Einstellungen und Logout
 *
 * Die Tab-Bar passt sich automatisch an das aktuelle Theme an.
 *
 * @module TabLayout
 */

import {Tabs} from "expo-router";
import {Map, Clock, Navigation, User} from 'lucide-react-native';
import {useTheme} from "../../shared/theme/themeProvider";
import {useEffect, useState} from 'react';
import {auth} from '../../lib/firebase';
import {useRouteNotifications} from "../../hooks/useRouteClosureNotification";

export default function TabLayout() {

    const theme = useTheme()

    // Notification State (derzeit nicht aktiv verwendet)
    const [notification, setNotification] = useState<{
        title: string;
        body: string;
    } | null>(null);

    return (
        <Tabs screenOptions={{
            headerShown: false, // Alle Screens haben eigene Header
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.textSecondary,
            tabBarStyle: {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.border,
            },
        }}>
            {/* Karten-Tab */}
            <Tabs.Screen
                name="map"
                options={{title: 'Karte', tabBarIcon: ({color}) => <Map size={20} color={color}/>}}
            />

            {/* Timeline-Tab */}
            <Tabs.Screen
                name="timeline"
                options={{title: 'Zukunft', tabBarIcon: ({color}) => <Clock size={20} color={color}/>}}
            />

            {/* Routen-Tab */}
            <Tabs.Screen
                name="routes"
                options={{title: 'Routen', tabBarIcon: ({color}) => <Navigation size={20} color={color}/>}}
            />

            {/* Profil-Tab */}
            <Tabs.Screen
                name="profile"
                options={{title: 'Profil', tabBarIcon: ({color}) => <User size={20} color={color}/>}}
            />
        </Tabs>
    );
}
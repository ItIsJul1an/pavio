/**
 * @fileoverview Root Layout der Pavio-App
 *
 * Dies ist das oberste Layout der gesamten Anwendung. Es wird von Expo Router
 * automatisch als Wrapper für alle Screens verwendet.
 *
 * Verantwortlichkeiten:
 * - Laden und Bereitstellen von Custom Fonts
 * - Splash Screen Management (bleibt sichtbar bis Fonts geladen sind)
 * - Bereitstellung des Theme-Providers für die gesamte App
 * - Definition der Screen-Stack-Struktur
 *
 * @module RootLayout
 */

import {SplashScreen, Stack} from "expo-router";
import {ThemeProvider} from "../shared/theme/themeProvider";
import {useFonts} from 'expo-font'
import {useEffect} from "react";

// Verhindert das automatische Ausblenden des Splash Screens
// Wir wollen ihn manuell ausblenden, sobald die Fonts geladen sind
SplashScreen.preventAutoHideAsync()

/**
 * Haupt-Layout-Komponente der App.
 *
 * Rendert erst, wenn alle Custom Fonts geladen wurden.
 * Stellt den ThemeProvider bereit, der Light/Dark Mode für alle
 * Kind-Komponenten verfügbar macht.
 *
 * Screen-Struktur:
 * - `index` → Onboarding / Auth-Weiterleitung
 * - `(auth)` → Login & Registrierung (eigene Stack-Gruppe)
 * - `(tabs)` → Haupt-App mit Tab-Navigation
 */
export default function RootLayout() {

    // Custom Font laden (wird für Überschriften verwendet)
    const [fontsLoaded] = useFonts({
        'Momo-Regular': require('../assets/fonts/MomoTrustDisplay-Regular.ttf')
    })

    // Splash Screen ausblenden, sobald Fonts bereit sind
    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync()
        }
    }, [fontsLoaded])

    // Nichts rendern, solange Fonts noch laden
    // (Splash Screen bleibt in dieser Zeit sichtbar)
    if (!fontsLoaded) return null

    return (
        // ThemeProvider macht useTheme() in der gesamten App verfügbar
        <ThemeProvider>
            {/* Alle Header sind ausgeblendet - jeder Screen definiert seinen eigenen */}
            <Stack screenOptions={{headerShown: false}}>
                <Stack.Screen name="index"/>
                <Stack.Screen name="(auth)"/>
                <Stack.Screen name="(tabs)"/>
            </Stack>
        </ThemeProvider>
    );
}
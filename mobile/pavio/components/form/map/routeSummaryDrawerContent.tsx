/**
 * @fileoverview Drawer-Inhalt für die Routenzusammenfassung bei freier Route.
 *
 * Diese Komponente wird im unteren Drawer auf dem Kartenscreen angezeigt,
 * wenn eine Route berechnet wurde und KEINE Sperren oder Hindernisse
 * auf der Strecke gefunden wurden.
 *
 * Sie zeigt:
 * - Einen positiven Status ("Route frei")
 * - Metriken wie Dauer und Entfernung
 * - Aktions-Buttons für Navigation und Speichern
 *
 * @module components/form/map/RouteSummaryDrawerContent
 */

import React from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {Bookmark, Clock, Navigation, Route, ShieldCheck} from 'lucide-react-native'
import type {RouteInfo} from '../../../shared/types/routeInfo'

/**
 * Props für die RouteSummaryDrawerContent-Komponente.
 */
interface RouteSummaryDrawerContentProps {
    /** Die berechnete Route mit Metriken (Dauer, Distanz, etc.) */
    route: RouteInfo
    /** Callback zum Starten der Navigation in einer externen App */
    onStartNavigation: () => void
    /** Callback zum Speichern der Route für Benachrichtigungen */
    onSaveRoute: () => void
}

/**
 * Drawer-Inhalt zur Anzeige einer freien Route ohne Hindernisse.
 *
 * Diese Komponente zeigt einen positiven Status an, wenn die berechnete
 * Route keine Sperren, Baustellen oder andere Hindernisse enthält.
 * Sie ist das Gegenstück zu `RouteHazardDrawerContent`, die bei
 * vorhandenen Sperren angezeigt wird.
 *
 * Layout:
 * 1. **Status-Karte**: Grüne Karte mit Shield-Icon und "Route frei" Text
 * 2. **Metriken**: Dauer und Entfernung der Route
 * 3. **Aktionen**: Navigation starten und Route speichern
 *
 * @param props - Komponenten-Props
 * @returns Der Drawer-Inhalt für freie Routen
 *
 * @example
 * ```tsx
 * <RouteSummaryDrawerContent
 *   route={{
 *     duration: "25 Min",
 *     distance: "18,5 km",
 *     coordinates: [...],
 *     affectedClosures: []
 *   }}
 *   onStartNavigation={() => openExternalNavigation()}
 *   onSaveRoute={() => saveRouteToFirestore()}
 * />
 * ```
 */
const RouteSummaryDrawerContent = ({
                                       route,
                                       onStartNavigation,
                                       onSaveRoute,
                                   }: RouteSummaryDrawerContentProps) => {
    return (
        <View style={styles.container}>
            {/* ==================== Status-Karte (Grün = Alles OK) ==================== */}
            <View style={styles.statusCard}>
                {/* Grünes Shield-Icon */}
                <View style={styles.statusIcon}>
                    <ShieldCheck size={24} color="#15803d"/>
                </View>

                {/* Status-Texte */}
                <View style={styles.statusText}>
                    <Text style={styles.eyebrow}>ROUTE FREI</Text>
                    <Text style={styles.title}>Keine Hindernisse erkannt</Text>
                    <Text style={styles.description}>
                        Diese Route ist aktuell nicht von Baustellen, Märkten oder Sperren betroffen.
                    </Text>
                </View>
            </View>

            {/* ==================== Routen-Metriken ==================== */}
            <View style={styles.metricsRow}>
                {/* Dauer */}
                <View style={styles.metricItem}>
                    <Clock size={18} color="#111111"/>
                    <Text style={styles.metricValue}>{route.duration}</Text>
                </View>

                {/* Trennlinie */}
                <View style={styles.metricDivider}/>

                {/* Distanz */}
                <View style={styles.metricItem}>
                    <Route size={18} color="#111111"/>
                    <Text style={styles.metricValue}>{route.distance}</Text>
                </View>
            </View>

            {/* ==================== Aktions-Buttons ==================== */}
            <View style={styles.actions}>
                {/* Primär: Navigation starten */}
                <Pressable style={styles.primaryButton} onPress={onStartNavigation}>
                    <Navigation size={18} color="#ffffff"/>
                    <Text style={styles.primaryButtonText}>Navigation starten</Text>
                </Pressable>

                {/* Sekundär: Route speichern */}
                <Pressable style={styles.secondaryButton} onPress={onSaveRoute}>
                    <Bookmark size={18} color="#111111"/>
                    <Text style={styles.secondaryButtonText}>Route speichern</Text>
                </Pressable>
            </View>
        </View>
    )
}

/**
 * StyleSheet für die RouteSummaryDrawerContent-Komponente.
 *
 * Farbschema:
 * - Grün (#15803d, #f0fdf4, #dcfce7): Positiver Status
 * - Grau (#f9fafb, #e5e7eb): Neutrale Elemente
 * - Schwarz (#111111): Primäre Buttons und wichtige Texte
 */
const styles = StyleSheet.create({
    // ==================== Container ====================

    /**
     * Haupt-Container mit horizontalem Padding.
     * Vertikales Padding ist asymmetrisch (weniger oben, mehr unten).
     */
    container: {
        paddingHorizontal: 22,
        paddingTop: 4,
        paddingBottom: 28,
    },

    // ==================== Status-Karte ====================

    /**
     * Grüne Status-Karte mit horizontalem Layout.
     * Zeigt Icon links und Texte rechts.
     */
    statusCard: {
        flexDirection: 'row',
        gap: 14,
        backgroundColor: '#f0fdf4',
        borderColor: '#bbf7d0',
        borderWidth: 1,
        borderRadius: 22,
        padding: 16,
    },

    /**
     * Runder Container für das Shield-Icon.
     * Dunklerer grüner Hintergrund für Kontrast.
     */
    statusIcon: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /**
     * Text-Container, nimmt den verfügbaren Platz ein.
     */
    statusText: {
        flex: 1,
    },

    /**
     * Eyebrow-Text "ROUTE FREI".
     * Grün, fett, mit Letter-Spacing für Überbetonung.
     */
    eyebrow: {
        fontSize: 12,
        fontWeight: '900',
        color: '#15803d',
        letterSpacing: 1,
        marginBottom: 4,
    },

    /**
     * Haupttitel "Keine Hindernisse erkannt".
     */
    title: {
        fontSize: 20,
        fontWeight: '900',
        color: '#111111',
    },

    /**
     * Beschreibungstext unter dem Titel.
     */
    description: {
        fontSize: 14,
        lineHeight: 20,
        color: '#6b7280',
        marginTop: 6,
    },

    // ==================== Metriken ====================

    /**
     * Container für die Metriken-Zeile.
     * Zentriert horizontal mit grauem Hintergrund.
     */
    metricsRow: {
        marginTop: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: 16,
        paddingVertical: 15,
        gap: 20,
    },

    /**
     * Einzelne Metrik (Icon + Wert).
     */
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    /**
     * Metriken-Wert (z.B. "25 Min", "18,5 km").
     */
    metricValue: {
        fontSize: 16,
        fontWeight: '800',
        color: '#111111',
    },

    /**
     * Vertikale Trennlinie zwischen den Metriken.
     */
    metricDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#e5e7eb',
    },

    // ==================== Aktions-Buttons ====================

    /**
     * Container für die Aktions-Buttons.
     */
    actions: {
        marginTop: 28,
        gap: 12,
    },

    /**
     * Primärer Button (dunkel).
     * Verwendet für die wichtigste Aktion: Navigation starten.
     */
    primaryButton: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#111111',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
    },

    /**
     * Text im primären Button (weiß).
     */
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '800',
    },

    /**
     * Sekundärer Button (hell mit Border).
     * Verwendet für weniger wichtige Aktion: Route speichern.
     */
    secondaryButton: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
    },

    /**
     * Text im sekundären Button (dunkel).
     */
    secondaryButtonText: {
        color: '#111111',
        fontSize: 15,
        fontWeight: '700',
    },
})

export {
    RouteSummaryDrawerContent
}
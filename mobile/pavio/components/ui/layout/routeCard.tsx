/**
 * @fileoverview Karten-Komponente zur Anzeige gespeicherter Routen.
 *
 * Diese Komponente zeigt eine gespeicherte Benutzerroute als Karte an.
 * Sie visualisiert Start- und Zielpunkt, zeigt den Status (frei/Warnung)
 * und bietet bei Sperren zusätzliche Informationen und Aktionen.
 *
 * Features:
 * - **Status-Indikator**: Farbiger linker Rand zeigt Routenstatus
 * - **Wegpunkt-Visualisierung**: Start und Ziel mit Verbindungslinie
 * - **Warnungsbox**: Details zu Sperren mit Alternativ-Button
 * - **Status-Badge**: Optionales Pill-Badge für Status-Label
 * - **Interaktivität**: Tap und Long-Press Support
 *
 * @module components/ui/layout/RouteCard
 */

import React from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {AlertCircle} from 'lucide-react-native'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {palette} from "../../../shared/theme/tokens";
import {Theme} from "../../../shared/theme/types";

/**
 * Status einer Route bezüglich Sperren.
 *
 * @typedef {'free' | 'warning'} RouteStatus
 *
 * - `'free'`: Route ist frei von Hindernissen (grün)
 * - `'warning'`: Route ist von Sperren betroffen (rot)
 */
type RouteStatus = 'free' | 'warning'

/**
 * Props für die RouteCard-Komponente.
 */
interface RouteCardProps {
    /** Name/Titel der Route (z.B. "Arbeitsweg") */
    title: string
    /** Startpunkt der Route (z.B. "Linz Hauptbahnhof") */
    origin: string
    /** Zielpunkt der Route (z.B. "Pasching Pluscity") */
    destination: string
    /** Status der Route - bestimmt die Akzentfarbe */
    status?: RouteStatus
    /** Optionales Status-Label für das Badge (z.B. "MORGEN", "FREI") */
    statusLabel?: string
    /** Warnungstext bei Sperrung (z.B. "Ab 07:30 gesperrt") */
    warningText?: string
    /** Zusätzlicher Warnungstext (z.B. "+8 Min. Umweg erwartet") */
    warningSubtext?: string
    /** Callback für den Alternativ-Button */
    onPressAlternative?: () => void
    /** Callback für normalen Tap (z.B. Route bearbeiten) */
    onPress?: () => void
    /** Callback für Long-Press (z.B. Kontextmenü) */
    onLongPress?: () => void
}

/**
 * Karten-Komponente zur Anzeige einer gespeicherten Route.
 *
 * Die Karte visualisiert eine Benutzerroute mit Start- und Zielpunkt
 * und zeigt den aktuellen Status bezüglich Sperren an:
 *
 * **Ohne Status:**
 * - Neutraler grauer linker Rand
 * - Nur Basisinformationen
 *
 * **Status "free":**
 * - Grüner linker Rand
 * - Optionales grünes Badge
 *
 * **Status "warning":**
 * - Roter linker Rand
 * - Rotes Badge mit Warn-Icon
 * - Zusätzliche Warnungsbox mit Details
 * - Optionaler Alternativ-Button
 *
 * @param props - Komponenten-Props
 * @returns Die RouteCard-Komponente
 *
 * @example
 * ```tsx
 * // Freie Route
 * <RouteCard
 *   title="Arbeitsweg"
 *   origin="Linz Hauptbahnhof"
 *   destination="Pasching Pluscity"
 *   status="free"
 *   statusLabel="FREI"
 *   onPress={() => navigateToEdit(route.id)}
 * />
 *
 * // Route mit Warnung
 * <RouteCard
 *   title="Schulweg"
 *   origin="Wohnung"
 *   destination="Volksschule"
 *   status="warning"
 *   statusLabel="MORGEN"
 *   warningText="Ab 07:30 gesperrt"
 *   warningSubtext="+8 Min. Umweg erwartet"
 *   onPressAlternative={() => showAlternative(route.id)}
 *   onPress={() => navigateToEdit(route.id)}
 * />
 * ```
 */
export default function RouteCard({
                                      title,
                                      origin,
                                      destination,
                                      status,
                                      statusLabel,
                                      warningText,
                                      warningSubtext,
                                      onPressAlternative,
                                      onPress,
                                      onLongPress
                                  }: RouteCardProps) {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /**
     * Bestimmt die Akzentfarbe basierend auf dem Status.
     * - warning: Fehlerfarbe (rot)
     * - free: Erfolgsfarbe (grün)
     * - undefined: Neutrale Farbe
     */
    const accentColor =
        status === 'warning'
            ? theme.colors.error
            : status === 'free'
                ? theme.colors.success
                : palette.primary200


    return (
        <Pressable
            style={[
                styles.card,
                {
                    borderLeftColor: accentColor,
                    borderLeftWidth: 5
                },
            ]}
            onPress={onPress}
            onLongPress={onLongPress}
        >
            {/* ==================== Header mit Titel und Badge ==================== */}
            <View style={styles.headerRow}>
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>

                {/* Status-Badge (optional) */}
                {statusLabel && (
                    <View
                        style={[
                            styles.badge,
                            status === 'warning'
                                ? styles.badgeWarning
                                : styles.badgeFree,
                        ]}
                    >
                        {/* Warn-Icon nur bei warning-Status */}
                        {status === 'warning' && (
                            <AlertCircle size={12} color={theme.colors.error}/>
                        )}

                        <Text
                            style={[
                                styles.badgeText,
                                status === 'warning'
                                    ? styles.badgeTextWarning
                                    : styles.badgeTextFree,
                            ]}
                        >
                            {statusLabel}
                        </Text>
                    </View>
                )}
            </View>

            {/* ==================== Wegpunkte (Start -> Ziel) ==================== */}
            <View style={styles.waypoints}>
                {/* Startpunkt */}
                <View style={styles.waypointRow}>
                    <View style={styles.dotOutline}/>
                    <Text style={styles.waypointText} numberOfLines={1}>
                        {origin}
                    </Text>
                </View>

                {/* Verbindungslinie */}
                <View style={styles.connectorLine}/>

                {/* Zielpunkt */}
                <View style={styles.waypointRow}>
                    <View style={styles.dotFilled}/>
                    <Text style={styles.waypointText} numberOfLines={1}>
                        {destination}
                    </Text>
                </View>
            </View>

            {/* ==================== Warnungsbox (nur bei warning-Status) ==================== */}
            {status === 'warning' && warningText && (
                <View style={styles.warningBox}>
                    {/* Warnungstexte */}
                    <View style={styles.warningTextGroup}>
                        <Text style={styles.warningText}>{warningText}</Text>
                        {warningSubtext && (
                            <Text style={styles.warningSubtext}>
                                {warningSubtext}
                            </Text>
                        )}
                    </View>

                    {/* Alternativ-Button (optional) */}
                    {onPressAlternative && (
                        <Pressable
                            style={styles.alternativeButton}
                            onPress={onPressAlternative}
                        >
                            <Text style={styles.alternativeButtonText}>
                                Alternative
                            </Text>
                        </Pressable>
                    )}
                </View>
            )}
        </Pressable>
    )
}

/**
 * Erstellt die Styles für die RouteCard-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Haupt-Container der Karte.
         * Verwendet einen dickeren linken Rand als Status-Indikator.
         */
        card: {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.lg,
            borderLeftWidth: 5,
            borderTopColor: palette.tertiary50,
            borderTopWidth: 0.5,
            borderBottomColor: palette.tertiary50,
            borderBottomWidth: 0.5,
            borderRightColor: palette.tertiary50,
            borderRightWidth: 0.5,
            padding: theme.spacing.md,
        },

        /**
         * Header-Zeile mit Titel und Badge.
         */
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: theme.spacing.md,
        },

        /**
         * Titel-Style (Routenname).
         */
        title: {
            ...theme.typography.title,
            color: theme.colors.text,
        },

        /**
         * Basis-Style für das Status-Badge.
         */
        badge: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: theme.radius.full,
        },

        /**
         * Badge-Hintergrund bei Warnung (transparent rot).
         */
        badgeWarning: {
            backgroundColor: `${theme.colors.error}20`,
        },

        /**
         * Badge-Hintergrund bei freier Route (transparent grün).
         */
        badgeFree: {
            backgroundColor: `${theme.colors.success}20`,
        },

        /**
         * Basis-Style für Badge-Text.
         */
        badgeText: {
            ...theme.typography.label,
        },

        /**
         * Badge-Text bei Warnung (rot).
         */
        badgeTextWarning: {
            ...theme.typography.label,
            color: theme.colors.error,
        },

        /**
         * Badge-Text bei freier Route (grün).
         */
        badgeTextFree: {
            ...theme.typography.label,
            color: theme.colors.success,
        },

        /**
         * Container für die Wegpunkte.
         */
        waypoints: {
            gap: 2,
        },

        /**
         * Einzelne Wegpunkt-Zeile (Dot + Text).
         */
        waypointRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },

        /**
         * Wegpunkt-Text (Ort/Adresse).
         */
        waypointText: {
            ...theme.typography.body,
            color: theme.colors.textSecondary,
        },

        /**
         * Startpunkt-Indikator (Umriss-Kreis).
         */
        dotOutline: {
            width: 10,
            height: 10,
            borderRadius: 5,
            borderWidth: 2,
            borderColor: theme.colors.border,
        },

        /**
         * Zielpunkt-Indikator (ausgefüllter Kreis).
         */
        dotFilled: {
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.colors.primary,
        },

        /**
         * Vertikale Verbindungslinie zwischen Wegpunkten.
         */
        connectorLine: {
            width: 1,
            height: 14,
            backgroundColor: theme.colors.border,
            marginLeft: 4.5,
        },

        /**
         * Container für die Warnungsbox.
         * Transparent roter Hintergrund.
         */
        warningBox: {
            marginTop: theme.spacing.md,
            backgroundColor: `${theme.colors.error}10`,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            flexDirection: 'row',
            justifyContent: 'space-between',
        },

        /**
         * Container für die Warnungstexte (links).
         */
        warningTextGroup: {
            flexShrink: 1,
        },

        /**
         * Hauptwarnungstext (z.B. "Ab 07:30 gesperrt").
         */
        warningText: {
            ...theme.typography.bodyMedium,
            color: theme.colors.error,
        },

        /**
         * Zusätzlicher Warnungstext (z.B. Umwegzeit).
         */
        warningSubtext: {
            ...theme.typography.caption,
            color: theme.colors.error,
        },

        /**
         * Alternativ-Button Style.
         * Umrandeter Button in Fehlerfarbe.
         */
        alternativeButton: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: theme.radius.sm,
            borderWidth: 1,
            borderColor: theme.colors.error,
        },

        /**
         * Text im Alternativ-Button.
         */
        alternativeButtonText: {
            ...theme.typography.button,
            color: theme.colors.error,
        },
    })
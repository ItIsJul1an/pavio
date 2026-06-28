/**
 * @fileoverview Visuelle Timeline-Komponente für die Routenplanung.
 *
 * Zeigt den Fortschritt der Routenerstellung als vertikale Timeline
 * mit zwei Punkten (Start und Ziel) und einer Verbindungslinie an.
 * Die Punkte werden mit Häkchen markiert, sobald sie bestätigt sind.
 *
 * @module components/ui/map/route_timeline/RouteTimeline
 */

import React from "react";
import {useTheme, useThemedStyles} from "../../../../shared/theme/themeProvider";
import {View, StyleSheet} from "react-native";
import {Check} from "lucide-react-native";
import {Theme} from "../../../../shared/theme/types";

/**
 * Props für die RouteTimeline-Komponente.
 */
interface RouteTimelineProps {
    /** Ob der Startpunkt ausgewählt und bestätigt wurde */
    isStartConfirmed: boolean
    /** Ob der Zielpunkt ausgewählt und bestätigt wurde */
    isDestinationConfirmed: boolean
}

/**
 * Vertikale Timeline zur Visualisierung des Routenplanungs-Fortschritts.
 *
 * Die Komponente zeigt zwei Punkte (Start oben, Ziel unten) verbunden
 * durch eine vertikale Linie. Der visuelle Zustand ändert sich basierend
 * auf dem Fortschritt:
 *
 * - **Unbestätigt**: Grauer Punkt ohne Icon
 * - **Start bestätigt**: Primärfarbener Punkt mit Häkchen
 * - **Ziel bestätigt**: Sekundärfarbener Punkt mit Häkchen
 * - **Beide bestätigt**: Linie wird ebenfalls farbig hervorgehoben
 *
 * @param props - Komponenten-Props
 * @returns Die RouteTimeline-Komponente
 *
 * @example
 * ```tsx
 * // Beide Punkte unbestätigt
 * <RouteTimeline isStartConfirmed={false} isDestinationConfirmed={false} />
 *
 * // Nur Start bestätigt
 * <RouteTimeline isStartConfirmed={true} isDestinationConfirmed={false} />
 *
 * // Route vollständig
 * <RouteTimeline isStartConfirmed={true} isDestinationConfirmed={true} />
 * ```
 */
export const RouteTimeline = ({isStartConfirmed, isDestinationConfirmed}: RouteTimelineProps) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.timeline}>
            {/* Startpunkt-Indikator */}
            <View style={[
                styles.timelineDot,
                isStartConfirmed && styles.confirmedStartDot
            ]}>
                {isStartConfirmed && <Check size={10} color="#ffffff"/>}
            </View>

            {/* Verbindungslinie zwischen Start und Ziel */}
            <View style={[
                styles.timelineLine,
                (isStartConfirmed && isDestinationConfirmed) && styles.timelineLineActive
            ]}/>

            {/* Zielpunkt-Indikator */}
            <View style={[
                styles.timelineDot,
                isDestinationConfirmed && styles.confirmedDestinationDot
            ]}>
                {isDestinationConfirmed && <Check size={10} color="#ffffff"/>}
            </View>
        </View>
    )

}

/**
 * Erstellt die Styles für die RouteTimeline-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Container für die gesamte Timeline.
         * Zentriert die Elemente vertikal mit Padding.
         */
        timeline: {
            alignItems: 'center',
            paddingVertical: 14,
        },

        /**
         * Basis-Style für die Timeline-Punkte (Start und Ziel).
         * Kreisförmig mit zentriertem Inhalt für das Häkchen-Icon.
         */
        timelineDot: {
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: theme.colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },

        /**
         * Style für den bestätigten Startpunkt.
         * Verwendet die Primärfarbe des Themes.
         */
        confirmedStartDot: {
            backgroundColor: theme.colors.primary,
        },

        /**
         * Style für den bestätigten Zielpunkt.
         * Verwendet die Sekundärfarbe des Themes.
         */
        confirmedDestinationDot: {
            backgroundColor: theme.colors.secondary,
        },

        /**
         * Verbindungslinie zwischen Start- und Zielpunkt.
         * Nimmt den verfügbaren Platz ein (flex: 1).
         */
        timelineLine: {
            flex: 1,
            width: 2,
            backgroundColor: theme.colors.border,
            marginVertical: 4,
        },

        /**
         * Aktiver Zustand der Verbindungslinie.
         * Wird angewendet wenn beide Punkte bestätigt sind.
         */
        timelineLineActive: {
            backgroundColor: theme.colors.primary,
        },
    })
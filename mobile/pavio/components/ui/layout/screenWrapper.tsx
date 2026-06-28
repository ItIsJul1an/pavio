/**
 * @fileoverview Safe-Area-Container für App-Screens.
 *
 * Diese Komponente stellt einen konsistenten Wrapper für alle Screens bereit,
 * der die Safe Area Insets des Geräts berücksichtigt. Sie sorgt dafür, dass
 * Inhalte nicht von Notches, Home-Indikatoren oder anderen System-UI-Elementen
 * verdeckt werden.
 *
 * Features:
 * - **Automatische Safe Area**: Berücksichtigt Notch, Home-Indikator, etc.
 * - **Konfigurierbare Edges**: Nur bestimmte Seiten (top/bottom) aktivieren
 * - **Theme-Integration**: Verwendet Theme-Hintergrundfarbe
 *
 * @module components/ui/layout/ScreenWrapper
 */

import React from 'react'
import {View, StyleSheet} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useTheme} from "../../../shared/theme/themeProvider";

/**
 * Unterstützte Kanten für Safe Area Insets.
 *
 * @typedef {'top' | 'bottom'} Edge
 */
type Edge = 'top' | 'bottom'

/**
 * Props für die ScreenWrapper-Komponente.
 */
interface ScreenContainerProps {
    /** Kind-Elemente, die im Container gerendert werden */
    children: React.ReactNode
    /**
     * Welche Kanten Safe Area Padding erhalten sollen.
     * Standard: ['top', 'bottom'] - beide Kanten
     *
     * @example
     * // Nur oben Padding (z.B. für Screens mit eigenem Footer)
     * <ScreenWrapper edges={['top']}>
     *   ...
     * </ScreenWrapper>
     */
    edges?: Edge[]
}

/**
 * Safe-Area-bewusster Container für App-Screens.
 *
 * Dieser Wrapper sollte als äußerster Container für jeden Screen verwendet
 * werden. Er sorgt dafür, dass:
 *
 * - Inhalte nicht unter der Notch/Dynamic Island verschwinden
 * - Inhalte nicht vom Home-Indikator auf Geräten ohne Home-Button verdeckt werden
 * - Die Hintergrundfarbe konsistent mit dem Theme ist
 *
 * Das Padding wird dynamisch zur Laufzeit berechnet, da die Safe Area
 * Insets erst beim Rendern bekannt sind (geräteabhängig).
 *
 * @param props - Komponenten-Props
 * @returns Der ScreenWrapper mit Safe Area Padding
 *
 * @example
 * ```tsx
 * // Standard: Padding oben und unten
 * <ScreenWrapper>
 *   <ScreenHeader title="Einstellungen" />
 *   <Content />
 * </ScreenWrapper>
 *
 * // Nur oberes Padding (für Screens mit Tab Bar)
 * <ScreenWrapper edges={['top']}>
 *   <ScreenHeader title="Karte" />
 *   <MapView />
 * </ScreenWrapper>
 *
 * // Kein Padding (für Fullscreen-Inhalte)
 * <ScreenWrapper edges={[]}>
 *   <FullscreenImage />
 * </ScreenWrapper>
 * ```
 */
export default function ScreenWrapper({children, edges = ['top', 'bottom']}: ScreenContainerProps) {
    /** Safe Area Insets vom Gerät */
    const insets = useSafeAreaInsets()

    /** Aktuelles Theme für Hintergrundfarbe */
    const theme = useTheme()

    /**
     * Dynamische Container-Styles.
     *
     * Muss zur Laufzeit berechnet werden, da Safe Area Insets
     * geräteabhängig sind und erst beim Rendern bekannt sind.
     * Wird memoisiert um unnötige Re-Renders zu vermeiden.
     */
    const containerStyle = React.useMemo(
        () => ({
            backgroundColor: theme.colors.surface,
            paddingTop: edges.includes('top') ? insets.top : 0,
            paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        }),
        [theme, insets, edges]
    )

    return (
        <View style={[styles.container, containerStyle]}>
            {children}
        </View>
    )
}

/**
 * Statische Styles für den ScreenWrapper.
 * Nur `flex: 1` ist statisch, da Padding dynamisch berechnet wird.
 */
const styles = StyleSheet.create({
    /**
     * Container-Style.
     * flex: 1 sorgt dafür, dass der Wrapper den gesamten Bildschirm einnimmt.
     */
    container: {
        flex: 1,
    },
})
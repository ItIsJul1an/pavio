/**
 * @fileoverview Benachrichtigungs-Modal für Routen-Warnungen.
 *
 * Dieses Modal wird angezeigt, wenn eine Push-Benachrichtigung über
 * eine Sperrung auf einer gespeicherten Route eingeht. Es zeigt
 * die betroffene Route auf einer Karte und bietet Optionen zur
 * Anzeige von Alternativen.
 *
 * Features:
 * - Vollbild-Modal mit halb-transparentem Overlay
 * - Karten-Vorschau der betroffenen Route
 * - Optionaler Button für Alternativroute
 * - Schließen-Button
 *
 * @module components/ui/banner/NotificationModal
 */

import {Modal, View, Text, Pressable, StyleSheet} from 'react-native';
import {Bell} from 'lucide-react-native';
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";
import {AppText} from "../../form/appText";
import PrimaryButton from "../../form/buttons/solid_filled/defaultButton";
import RoutePreviewMap from "../../form/map/route/routePreviewMap";
import {RouteCoordinate} from "../../../shared/types/user_route";

/**
 * Props für die NotificationModal-Komponente.
 */
type Props = {
    /** Ob das Modal sichtbar ist */
    visible: boolean;
    /** Titel der Benachrichtigung (z.B. "Sperre auf deinem Arbeitsweg") */
    title: string;
    /** Beschreibungstext der Benachrichtigung */
    body: string;
    /** Optionale Routenvorschau mit Label und Koordinaten */
    preview?: { label: string; coordinates: { latitude: number; longitude: number }[] } | null;
    /** Startkoordinate der Route (für Marker) */
    startCoordinate?: RouteCoordinate | null;
    /** Zielkoordinate der Route (für Marker) */
    destinationCoordinate?: RouteCoordinate | null;
    /** Ob die Route als blockiert markiert werden soll (rote Darstellung) */
    isBlocked?: boolean;
    /** Callback wenn "Alternative ansehen" geklickt wird */
    onConfirm: () => void;
    /** Callback wenn das Modal geschlossen wird */
    onDismiss: () => void;
};

/**
 * Vollbild-Modal zur Anzeige von Routen-Benachrichtigungen.
 *
 * Dieses Modal wird typischerweise angezeigt, wenn:
 * - Eine Push-Benachrichtigung über eine neue Sperrung eingeht
 * - Eine gespeicherte Route des Benutzers betroffen ist
 * - Der Benutzer die App öffnet und Benachrichtigungen vorliegen
 *
 * Das Modal zeigt:
 * 1. Ein rotes Glocken-Icon zur Signalisierung einer Warnung
 * 2. Titel und Beschreibung der Benachrichtigung
 * 3. Eine Karten-Vorschau der betroffenen Route (falls verfügbar)
 * 4. Button zur Anzeige einer Alternativroute (falls Koordinaten vorhanden)
 * 5. Schließen-Button
 *
 * @param props - Komponenten-Props
 * @returns Das Modal oder null wenn nicht sichtbar
 *
 * @example
 * ```tsx
 * <NotificationModal
 *   visible={showNotification}
 *   title="Sperre auf deinem Arbeitsweg"
 *   body="Auf der B1 zwischen Linz und Traun gibt es ab morgen eine Vollsperre."
 *   preview={{
 *     label: "Arbeitsweg",
 *     coordinates: routeCoordinates
 *   }}
 *   isBlocked={true}
 *   onConfirm={() => navigateToAlternative()}
 *   onDismiss={() => setShowNotification(false)}
 * />
 * ```
 */
export default function NotificationModal({
                                              visible,
                                              title,
                                              body,
                                              preview,
                                              startCoordinate,
                                              destinationCoordinate,
                                              onConfirm,
                                              onDismiss,
                                              isBlocked
                                          }: Props) {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    // Früher Return wenn nicht sichtbar
    if (!visible) return null

    return (
        <Modal visible={visible} transparent animationType="fade">
            {/* Halbtransparentes Overlay */}
            <View style={styles.overlay}>
                <View style={styles.cardWrapper}>
                    {/* ==================== Warn-Icon (Glocke) ==================== */}
                    <View style={styles.iconContainer}>
                        <Bell size={24} color="#e53e3e"/>
                    </View>

                    {/* ==================== Inhalts-Karte ==================== */}
                    <View style={styles.card}>
                        {/* Titel */}
                        <AppText variant="title">{title}</AppText>

                        {/* Beschreibungstext */}
                        <AppText variant="body" style={styles.body}>{body}</AppText>

                        {/* Karten-Vorschau (falls Koordinaten vorhanden) */}
                        {preview && preview.coordinates.length > 0 && (
                            <>
                                <RoutePreviewMap
                                    coordinates={preview.coordinates}
                                    startCoordinate={preview.coordinates[0] as RouteCoordinate}
                                    destinationCoordinate={preview.coordinates.at(-1) as RouteCoordinate}
                                    isBlocked={isBlocked}
                                />

                                {/* Alternative-Button (nur wenn Koordinaten vorhanden) */}
                                {preview.coordinates.length > 0 && (
                                    <PrimaryButton
                                        label="Alternative ansehen"
                                        onPress={onConfirm}
                                    />
                                )}
                            </>
                        )}

                        {/* Schließen-Button */}
                        <PrimaryButton label="Schließen" onPress={onDismiss}>

                        </PrimaryButton>
                    </View>

                </View>
            </View>
        </Modal>
    );
}

/**
 * Erstellt die Styles für die NotificationModal-Komponente.
 *
 * Layout:
 * - Vollbild-Overlay mit zentrierter Karte
 * - Icon ragt über die Karte hinaus (negative margin)
 * - Karte enthält alle Inhalte mit einheitlichem Gap
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Vollbild-Overlay mit halbtransparentem schwarzem Hintergrund.
         * Zentriert den Inhalt vertikal und horizontal.
         */
        overlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },

        /**
         * Wrapper für die Karte und das Icon.
         * Ermöglicht die Positionierung des Icons über der Karte.
         */
        cardWrapper: {
            width: '100%',
            alignItems: 'center',
        },

        /**
         * Container für das Warn-Icon (Glocke).
         * Ragt mit negativem marginBottom über die Karte hinaus.
         * Hat höheren zIndex, um über der Karte zu erscheinen.
         */
        iconContainer: {
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: theme.colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: -26,
            zIndex: 1,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },

        /**
         * Haupt-Inhalts-Karte mit allen Elementen.
         * Zusätzliches paddingTop um Platz für das überragende Icon zu schaffen.
         */
        card: {
            backgroundColor: theme.colors.background,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: 20,
            padding: 24,
            paddingTop: 40,
            width: '100%',
            alignItems: 'center',
            gap: 12,
        },

        /**
         * Titel-Style (wird durch AppText überschrieben, hier als Fallback).
         */
        title: {
            fontSize: 20,
            fontWeight: 'bold',
            color: theme.colors.text,
            textAlign: 'center'
        },

        /**
         * Beschreibungstext-Style.
         * Verwendet Warnfarbe um die Dringlichkeit zu signalisieren.
         */
        body: {
            color: theme.colors.warning,
            textAlign: 'center',
            lineHeight: 20
        },

        /**
         * Container für die Kartenvorschau (falls separat benötigt).
         */
        mapPreview: {
            width: '100%',
            backgroundColor: theme.colors.background,
            borderRadius: 12,
            padding: 12,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginVertical: 4,
        },

        /**
         * Label-Text für die Kartenvorschau.
         */
        mapLabel: {
            fontSize: 13,
            color: theme.colors.text
        },

        /**
         * Zeit-Text für die Kartenvorschau.
         */
        mapTime: {
            fontSize: 13,
            color: theme.colors.textSecondary
        },

        /**
         * Primärer Button-Style (wird durch PrimaryButton überschrieben).
         */
        buttonPrimary: {
            width: '100%',
            backgroundColor: theme.colors.primary,
            padding: 16,
            borderRadius: 12,
            alignItems: 'center',
        },

        /**
         * Text-Style für primären Button.
         */
        buttonPrimaryText: {
            color: theme.colors.text,
            fontWeight: 'bold',
            fontSize: 15
        },

        /**
         * Sekundärer Button-Style (als Link).
         */
        buttonSecondary: {
            color: theme.colors.text,
            fontSize: 14,
            marginTop: 4
        },
    });
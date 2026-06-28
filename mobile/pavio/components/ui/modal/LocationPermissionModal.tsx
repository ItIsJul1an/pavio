/**
 * @fileoverview Modal zur Anforderung von Standortberechtigungen.
 *
 * Dieses Modal wird angezeigt, wenn die App keine ausreichenden
 * Standortberechtigungen hat. Es erklärt dem Benutzer, warum der
 * Standortzugriff benötigt wird und bietet Optionen zum erneuten
 * Anfordern oder zum Öffnen der Systemeinstellungen.
 *
 * Features:
 * - **Blockierend**: Kann nicht durch Back-Geste geschlossen werden
 * - **Zwei Aktionen**: Erneut versuchen oder Einstellungen öffnen
 * - **Dunkles Design**: Auffällige Darstellung für wichtige Hinweise
 * - **Direktlink**: Öffnet die App-Einstellungen im System
 *
 * @module components/ui/modal/LocationPermissionModal
 */

import {View, Text, Pressable, StyleSheet, Linking, BackHandler, Modal} from 'react-native';
import {useEffect} from "react";

/**
 * Props für die LocationPermissionModal-Komponente.
 */
type Props = {
    /** Ob das Modal sichtbar ist */
    visible: boolean;
    /** Callback zum erneuten Anfordern der Berechtigung */
    onRetry: () => void;
};

/**
 * Blockierendes Modal zur Anforderung von Standortberechtigungen.
 *
 * Dieses Modal wird angezeigt, wenn der Benutzer die Standortberechtigung
 * verweigert hat oder diese in den Systemeinstellungen deaktiviert wurde.
 * Da die App ohne Standort nicht sinnvoll funktioniert, ist das Modal
 * absichtlich blockierend gestaltet:
 *
 * - Es kann nicht durch Tippen außerhalb geschlossen werden
 * - Die Android Back-Geste wird abgefangen und ignoriert
 * - Der Benutzer muss eine der beiden Aktionen wählen
 *
 * **Aktionen:**
 * - **Erneut versuchen**: Löst einen neuen Berechtigungs-Request aus
 *   (nützlich wenn der Benutzer versehentlich abgelehnt hat)
 * - **Einstellungen**: Öffnet die App-Einstellungen im System, wo der
 *   Benutzer die Berechtigung manuell aktivieren kann
 *
 * @param props - Komponenten-Props
 * @returns Das Modal oder null wenn nicht sichtbar
 *
 * @example
 * ```tsx
 * const [showPermissionModal, setShowPermissionModal] = useState(false)
 *
 * const requestLocation = async () => {
 *   const { status } = await Location.requestForegroundPermissionsAsync()
 *   if (status !== 'granted') {
 *     setShowPermissionModal(true)
 *   } else {
 *     setShowPermissionModal(false)
 *     // Standort verwenden...
 *   }
 * }
 *
 * <LocationPermissionModal
 *   visible={showPermissionModal}
 *   onRetry={requestLocation}
 * />
 * ```
 */
export default function LocationPermissionModal({visible, onRetry}: Props) {

    /**
     * Blockiert die Android Hardware-Back-Taste.
     *
     * Wenn das Modal sichtbar ist, wird die Back-Taste abgefangen
     * und gibt `true` zurück, was signalisiert, dass das Event
     * verarbeitet wurde und nicht weitergeleitet werden soll.
     * Dies verhindert, dass der Benutzer das Modal durch die
     * Back-Geste schließen kann.
     */
    useEffect(() => {
        if (!visible) return;

        const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
        return () => subscription.remove();
    }, [visible]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => {
            }} // No-op: Blockiert Android Back-Geste
        >
            {/* Halbtransparentes Overlay */}
            <View style={styles.overlay}>
                {/* Modal-Karte */}
                <View style={styles.card}>
                    {/* Titel */}
                    <Text style={styles.title}>Standortzugriff erforderlich</Text>

                    {/* Erklärungstext */}
                    <Text style={styles.text}>
                        Pavio braucht deinen Standort, um dir Straßensperren in deiner Nähe anzuzeigen.
                        Ohne Standortfreigabe kannst du die App nicht nutzen.
                    </Text>

                    {/* Aktions-Buttons */}
                    <View style={styles.row}>
                        {/* Sekundär: Erneut versuchen */}
                        <Pressable style={styles.buttonSecondary} onPress={onRetry}>
                            <Text style={styles.buttonSecondaryText}>Erneut versuchen</Text>
                        </Pressable>

                        {/* Primär: Einstellungen öffnen */}
                        <Pressable style={styles.buttonPrimary} onPress={() => Linking.openSettings()}>
                            <Text style={styles.buttonPrimaryText}>Einstellungen</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

/**
 * Styles für das LocationPermissionModal.
 *
 * Verwendet ein dunkles Farbschema (Primary-Farbe #0D0221) für
 * hohe Sichtbarkeit und Kontrast. Das Design signalisiert dem
 * Benutzer, dass es sich um einen wichtigen Hinweis handelt.
 */
const styles = StyleSheet.create({
    /**
     * Vollbild-Overlay mit halbtransparentem schwarzem Hintergrund.
     * Zentriert die Modal-Karte vertikal und horizontal.
     */
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },

    /**
     * Modal-Karte mit dunklem Hintergrund.
     * Volle Breite (abzüglich Padding) für gute Lesbarkeit.
     */
    card: {
        width: '100%',
        backgroundColor: '#0D0221',
        borderRadius: 16,
        padding: 20,
        gap: 14,
    },

    /**
     * Titel-Style.
     * Weiß, fett, gut lesbar.
     */
    title: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700'
    },

    /**
     * Banner-Style (für alternative Positionierung).
     * Aktuell nicht verwendet, aber für Konsistenz vorhanden.
     */
    banner: {
        position: 'absolute',
        bottom: 24,
        left: 16,
        right: 16,
        backgroundColor: '#0D0221',
        borderRadius: 16,
        padding: 16,
        gap: 12,
    },

    /**
     * Erklärungstext-Style.
     * Weiß mit angemessenem Zeilenabstand für gute Lesbarkeit.
     */
    text: {
        color: '#fff',
        fontSize: 14,
        lineHeight: 20
    },

    /**
     * Container für die Button-Reihe.
     * Horizontales Layout mit gleichmäßigem Abstand.
     */
    row: {
        flexDirection: 'row',
        gap: 10
    },

    /**
     * Sekundärer Button (transparent mit weißem Text).
     * Für die weniger wichtige Aktion "Erneut versuchen".
     */
    buttonSecondary: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
    },

    /**
     * Text im sekundären Button.
     */
    buttonSecondaryText: {
        color: '#fff',
        fontWeight: '600'
    },

    /**
     * Primärer Button (weiß mit dunklem Text).
     * Für die wichtigste Aktion "Einstellungen".
     */
    buttonPrimary: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: '#fff',
    },

    /**
     * Text im primären Button.
     */
    buttonPrimaryText: {
        color: '#0D0221',
        fontWeight: '600'
    },

    /**
     * Schließen-Button Style (für alternative Designs).
     * Aktuell nicht verwendet, da Modal blockierend ist.
     */
    closeButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },

    /**
     * Text im Schließen-Button.
     */
    closeButtonText: {
        color: '#fff',
        fontSize: 18,
        lineHeight: 18
    },
});
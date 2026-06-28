/**
 * @fileoverview Chip-Komponente für ausgewählte Orte in der Routenplanung.
 *
 * Zeigt einen bestätigten Start- oder Zielpunkt als kompakten Chip an.
 * Ermöglicht das Bearbeiten (erneute Suche) oder Löschen des ausgewählten Ortes.
 *
 * @module components/ui/selected_place_chip/SelectedPlaceChip
 */

import React from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";
import {X} from "lucide-react-native";

/**
 * Props für die SelectedPlaceChip-Komponente.
 */
interface SelectedPlaceChipProps {
    /** Icon-Element links im Chip (z.B. farbiger Marker) */
    icon: React.ReactNode
    /** Haupttext des ausgewählten Ortes (z.B. "Hauptplatz") */
    label: string
    /** Optionaler Untertext (z.B. "4020 Linz, Österreich") */
    subtitle?: string
    /** Callback zum Bearbeiten/Ersetzen des ausgewählten Ortes */
    onEdit: () => void
    /** Callback zum Entfernen des ausgewählten Ortes */
    onClear: () => void
    /** Variante bestimmt die Farbgebung (Start = Primärfarbe, Ziel = Sekundärfarbe) */
    variant: 'start' | 'destination'
}

/**
 * Kompakter Chip zur Anzeige eines ausgewählten Start- oder Zielpunkts.
 *
 * Der Chip ersetzt das Eingabefeld, sobald ein Ort ausgewählt wurde.
 * Er zeigt den Ortsnamen und optional die Adresse an und bietet
 * zwei Interaktionsmöglichkeiten:
 *
 * - **Tippen auf den Chip**: Öffnet die Suche erneut zum Bearbeiten
 * - **Tippen auf X-Button**: Entfernt den ausgewählten Ort komplett
 *
 * Die Farbgebung unterscheidet visuell zwischen Start (Primärfarbe)
 * und Ziel (Sekundär-/Erfolgsfarbe).
 *
 * @param props - Komponenten-Props
 * @returns Die SelectedPlaceChip-Komponente
 *
 * @example
 * ```tsx
 * <SelectedPlaceChip
 *   icon={<Navigation size={20} color="#2563eb" />}
 *   label="Linz Hauptbahnhof"
 *   subtitle="Bahnhofplatz 3, 4020 Linz"
 *   variant="start"
 *   onEdit={() => setActiveInput('start')}
 *   onClear={() => clearStartLocation()}
 * />
 * ```
 */
export const SelectedPlaceChip = ({
                                      icon,
                                      label,
                                      subtitle,
                                      onEdit,
                                      onClear,
                                      variant
                                  }: SelectedPlaceChipProps) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Pressable
            style={[
                styles.chipWrapper,
                variant === 'start' ? styles.chipStart : styles.chipDestination
            ]}
            onPress={onEdit}
        >
            {/* Icon-Container mit variantenspezifischer Hintergrundfarbe */}
            <View style={[
                styles.chipIconContainer,
                variant === 'start' ? styles.chipIconStart : styles.chipIconDestination
            ]}>
                {icon}
            </View>

            {/* Textbereich mit Label und optionalem Subtitle */}
            <View style={styles.chipTextContainer}>
                <Text style={styles.chipLabel} numberOfLines={1}>{label}</Text>
                {subtitle && (
                    <Text style={styles.chipSubtitle} numberOfLines={1}>{subtitle}</Text>
                )}
            </View>

            {/* Clear-Button zum Entfernen des ausgewählten Ortes */}
            <Pressable
                onPress={(e) => {
                    // Event-Propagation stoppen, damit nicht onEdit ausgelöst wird
                    e.stopPropagation?.()
                    onClear()
                }}
                hitSlop={12}
                style={styles.chipClearButton}
            >
                <X size={16} color="#6b7280"/>
            </Pressable>
        </Pressable>
    )
}

/**
 * Erstellt die Styles für die SelectedPlaceChip-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Basis-Container für den gesamten Chip.
         * Horizontales Layout mit fester Höhe.
         */
        chipWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            borderRadius: 14,
            paddingLeft: 4,
            paddingRight: 10,
            height: 50,
            gap: 10,
        },

        /**
         * Hintergrundfarbe für Start-Variante.
         * Verwendet die weiche Akzentfarbe des Themes.
         */
        chipStart: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        /**
         * Hintergrundfarbe für Ziel-Variante.
         * Verwendet die weiche Erfolgsfarbe des Themes.
         */
        chipDestination: {
            backgroundColor: theme.colors.successSoftBg,
        },

        /**
         * Container für das führende Icon.
         * Quadratisch mit abgerundeten Ecken.
         */
        chipIconContainer: {
            width: 42,
            height: 42,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
        },

        /**
         * Icon-Container-Farbe für Start-Variante.
         */
        chipIconStart: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        /**
         * Icon-Container-Farbe für Ziel-Variante.
         */
        chipIconDestination: {
            backgroundColor: theme.colors.successSoftBg,
        },

        /**
         * Flex-Container für Label und Subtitle.
         * Nimmt den verfügbaren Platz zwischen Icon und Clear-Button ein.
         */
        chipTextContainer: {
            flex: 1,
        },

        /**
         * Haupttext-Style (Ortsname).
         * Fett und in Primärtextfarbe.
         */
        chipLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text,
        },

        /**
         * Untertext-Style (Adresse).
         * Kleiner und in Sekundärtextfarbe.
         */
        chipSubtitle: {
            fontSize: 12,
            color: theme.colors.textSecondary,
            marginTop: 1,
        },

        /**
         * Touch-Bereich für den Clear-Button.
         * Padding für größeren Tippbereich.
         */
        chipClearButton: {
            padding: 6,
        },
    })
/**
 * @fileoverview Liste für Ortsvorschläge aus der Google Places API.
 *
 * Zeigt Autocomplete-Vorschläge während der Ortssuche an.
 * Wird verwendet in Kombination mit LocationInput für die
 * Eingabe von Start- und Zielpunkten bei der Routenplanung.
 *
 * @module components/ui/map/suggestion_list/SuggestionsList
 */

import {GooglePlacePrediction} from "../../../../shared/types/placesSearch";
import React from "react";
import {useTheme, useThemedStyles} from "../../../../shared/theme/themeProvider";
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from "react-native";
import {MapPin} from "lucide-react-native";
import {Theme} from "../../../../shared/theme/types";

/**
 * Props für die SuggestionsList-Komponente.
 */
interface SuggestionsListProps {
    /** Array der Ortsvorschläge aus der Google Places API */
    suggestions: GooglePlacePrediction[]
    /** Ob gerade Vorschläge geladen werden */
    isLoading: boolean
    /** Callback wenn ein Vorschlag ausgewählt wird */
    onSelect: (prediction: GooglePlacePrediction) => void
}

/**
 * Dropdown-Liste für Ortsvorschläge bei der Adresssuche.
 *
 * Features:
 * - **Ladeindikator**: Zeigt Spinner während der API-Anfrage
 * - **Strukturierte Anzeige**: Haupttext (Ortsname) und Untertext (Adresse)
 * - **Touch-Feedback**: Visuelles Feedback beim Drücken eines Eintrags
 * - **Icon-Indikatoren**: MapPin-Icon für jeden Vorschlag
 * - **Abgerundetes Design**: Konsistent mit dem App-Design-System
 *
 * @param props - Komponenten-Props
 * @returns Die SuggestionsList-Komponente
 *
 * @example
 * ```tsx
 * <SuggestionsList
 *   suggestions={placePredictions}
 *   isLoading={isSearching}
 *   onSelect={(prediction) => {
 *     // Koordinaten für den ausgewählten Ort abrufen
 *     fetchPlaceDetails(prediction.place_id)
 *   }}
 * />
 * ```
 */
export const SuggestionsList = ({suggestions, isLoading, onSelect}: SuggestionsListProps) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.suggestionsContainer}>
            {
                isLoading ? (
                    /* Ladezustand mit Spinner und Text */
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#2563eb"/>
                        <Text style={styles.loadingText}>Suche...</Text>
                    </View>
                ) : (
                    /* Liste der Vorschläge */
                    suggestions.map((prediction, index) => (
                        <Pressable
                            key={prediction.place_id}
                            style={({pressed}) => [
                                styles.suggestionItem,
                                pressed && styles.suggestionItemPressed,
                                index === suggestions.length - 1 && styles.suggestionItemLast
                            ]}
                            onPress={() => onSelect(prediction)}
                        >
                            {/* Icon-Container */}
                            <View style={styles.suggestionIconContainer}>
                                <MapPin size={16} color={theme.colors.icon}/>
                            </View>

                            {/* Text-Container mit Haupt- und Untertext */}
                            <View style={styles.suggestionTextContainer}>
                                <Text style={styles.suggestionTitle} numberOfLines={1}>
                                    {prediction.structured_formatting.main_text}
                                </Text>
                                {prediction.structured_formatting.secondary_text && (
                                    <Text style={styles.suggestionSubtitle} numberOfLines={1}>
                                        {prediction.structured_formatting.secondary_text}
                                    </Text>
                                )}
                            </View>
                        </Pressable>
                    ))
                )
            }
        </View>
    )
}

/**
 * Erstellt die Styles für die SuggestionsList-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Äußerer Container für die gesamte Vorschlagsliste.
         * Abgerundete Ecken und Surface-Hintergrund.
         */
        suggestionsContainer: {
            marginTop: 12,
            backgroundColor: theme.colors.surface,
            borderRadius: 14,
            overflow: 'hidden',
        },

        /**
         * Container für den Ladezustand.
         * Zentriert Spinner und Text horizontal.
         */
        loadingContainer: {
            flexDirection: 'row',
            padding: 16,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
        },

        /**
         * Text-Style für "Suche..." während des Ladens.
         */
        loadingText: {
            fontSize: 14,
            color: theme.colors.textSecondary,
        },

        /**
         * Einzelner Vorschlagseintrag.
         * Horizontales Layout mit Icon und Textbereich.
         */
        suggestionItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: 14,
            gap: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
        },

        /**
         * Gedrückter Zustand eines Vorschlags.
         * Leichte Hintergrundfarbe für visuelles Feedback.
         */
        suggestionItemPressed: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        /**
         * Letzter Eintrag ohne untere Border.
         */
        suggestionItemLast: {
            borderBottomWidth: 0,
        },

        /**
         * Runder Container für das MapPin-Icon.
         */
        suggestionIconContainer: {
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
        },

        /**
         * Flex-Container für die Texte.
         * Nimmt den verbleibenden Platz ein.
         */
        suggestionTextContainer: {
            flex: 1,
        },

        /**
         * Haupttext (Ortsname) des Vorschlags.
         */
        suggestionTitle: {
            fontSize: 15,
            fontWeight: '500',
            color: theme.colors.text,
        },

        /**
         * Untertext (vollständige Adresse) des Vorschlags.
         */
        suggestionSubtitle: {
            fontSize: 13,
            color: theme.colors.textSecondary,
            marginTop: 2,
        },
    })
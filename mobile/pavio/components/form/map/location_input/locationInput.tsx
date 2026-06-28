/**
 * @fileoverview Wiederverwendbare Eingabekomponente für Ortssuchen.
 *
 * Diese Komponente wird für Start- und Ziel-Eingabefelder in der
 * Routenplanung verwendet. Sie unterstützt Auto-Focus, Clear-Button
 * und visuelles Feedback für den aktiven Zustand.
 *
 * @module components/form/map/location_input/LocationInput
 */

import {useEffect, useRef} from "react";
import {Theme} from "../../../../shared/theme/types";
import {Pressable, StyleSheet, TextInput} from "react-native";
import {useTheme, useThemedStyles} from "../../../../shared/theme/themeProvider";
import {X} from "lucide-react-native";

/**
 * Props für die LocationInput-Komponente.
 */
interface LocationInputProps {
    /** Icon-Element, das links im Input angezeigt wird (z.B. Marker-Icon) */
    icon: React.ReactNode
    /** Aktueller Textwert des Eingabefelds */
    value: string
    /** Platzhaltertext bei leerem Feld */
    placeholder: string
    /** Ob dieses Eingabefeld gerade aktiv/fokussiert ist */
    isActive: boolean
    /** Callback bei Textänderung */
    onChangeText: (text: string) => void
    /** Callback wenn das Feld fokussiert wird */
    onFocus: () => void
    /** Ob der Clear-Button (X) angezeigt werden soll */
    showClearButton: boolean
    /** Callback zum Leeren des Eingabefelds */
    onClear: () => void
    /** Typ der Return-Taste auf der Tastatur */
    returnKeyType?: 'done' | 'search'
    /** Ob dies das Ziel-Eingabefeld ist (für spezifisches Styling) */
    isDestination?: boolean
    /** Ob das Feld beim Mounten automatisch fokussiert werden soll */
    autoFocusOnMount?: boolean
}

/**
 * Eingabekomponente für Ortssuchen mit Icon und Clear-Button.
 *
 * Features:
 * - **Auto-Focus**: Fokussiert automatisch wenn `isActive` true wird
 *   oder bei Mount wenn `autoFocusOnMount` gesetzt ist
 * - **Visuelles Feedback**: Primärfarben-Border wenn aktiv
 * - **Clear-Button**: Optionaler X-Button zum Leeren des Felds
 * - **Flexibles Icon**: Beliebiges React-Element als führendes Icon
 * - **Touch-Optimiert**: Gesamter Wrapper ist klickbar
 *
 * @param props - Komponenten-Props
 * @returns Die LocationInput-Komponente
 *
 * @example
 * ```tsx
 * <LocationInput
 *   icon={<MapPin size={20} color="#666" />}
 *   value={searchText}
 *   placeholder="Ziel eingeben..."
 *   isActive={activeField === 'destination'}
 *   onChangeText={setSearchText}
 *   onFocus={() => setActiveField('destination')}
 *   showClearButton={searchText.length > 0}
 *   onClear={() => setSearchText('')}
 *   isDestination
 * />
 * ```
 */
export const LocationInput: React.FC<LocationInputProps> = ({
                                                                icon,
                                                                value,
                                                                placeholder,
                                                                isActive,
                                                                onChangeText,
                                                                onFocus,
                                                                showClearButton,
                                                                onClear,
                                                                returnKeyType = 'search',
                                                                isDestination = false,
                                                                autoFocusOnMount = false,
                                                            }) => {
    /** Referenz zum TextInput für programmatischen Fokus */
    const inputRef = useRef<TextInput>(null)

    /**
     * Auto-Focus Effect.
     *
     * Fokussiert das Eingabefeld automatisch wenn:
     * - `isActive` auf true wechselt (z.B. User tippt auf das Feld)
     * - `autoFocusOnMount` gesetzt ist (z.B. beim Öffnen des Screens)
     *
     * Ein kleines Delay (50ms) stellt sicher, dass die Komponente
     * vollständig gemountet ist bevor der Fokus gesetzt wird.
     */
    useEffect(() => {
        if (isActive || autoFocusOnMount) {
            // Small delay to ensure the component is fully mounted
            const timer = setTimeout(() => {
                inputRef.current?.focus()
            }, 50)
            return () => clearTimeout(timer)
        }
    }, [isActive, autoFocusOnMount])

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Pressable style={[
            styles.inputWrapper,
            isActive && styles.activeInputWrapper,
        ]}
                   onPress={() => {
                       onFocus()
                       inputRef.current?.focus()
                   }}>
            {icon}
            <TextInput ref={inputRef}
                       style={styles.input}
                       value={value}
                       onChangeText={onChangeText}
                       placeholder={placeholder}
                       placeholderTextColor="#9ca3af"
                       returnKeyType={returnKeyType}
                       onFocus={onFocus}/>

            {
                showClearButton && (
                    <Pressable onPress={onClear} hitSlop={8}>
                        <X size={18} color="#9ca3af"/>
                    </Pressable>
                )
            }
        </Pressable>
    )
}

/**
 * Erstellt die Styles für die LocationInput-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Container für das gesamte Eingabefeld.
         * Enthält Icon, TextInput und optional den Clear-Button.
         */
        inputWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.colors.surface,
            borderRadius: 14,
            paddingHorizontal: 14,
            height: 50,
            gap: 10,
            borderWidth: 2,
            borderColor: theme.colors.border,
        },

        /**
         * Aktiver Zustand des Wrappers.
         * Zeigt Primärfarbe als Border wenn das Feld fokussiert ist.
         */
        activeInputWrapper: {
            borderColor: theme.colors.primary,
        },

        /**
         * Style für das eigentliche TextInput.
         * Nimmt den verfügbaren Platz zwischen Icon und Clear-Button ein.
         */
        input: {
            flex: 1,
            fontSize: 15,
            color: theme.colors.text,
        },
    })
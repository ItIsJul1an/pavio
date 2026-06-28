/**
 * @fileoverview Dropdown-Auswahl für Zeitfenster
 *
 * Custom Select-Komponente zur Auswahl eines Zeitfensters
 * für Routen-Benachrichtigungen (Ganztägig, Pendeln, etc.).
 *
 * @module components/form/input/timeWindowSelect
 */

import React, {useState} from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {ChevronDown, Check} from 'lucide-react-native'
import {TIME_WINDOW_OPTIONS, TimeWindowId} from '../../../shared/constants/timeWindows'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider"
import {Theme} from "../../../shared/theme/types"

/**
 * Props für die TimeWindowSelect-Komponente.
 *
 * @interface TimeWindowSelectProps
 */
interface TimeWindowSelectProps {
    /** Aktuell ausgewählter Zeitfenster-Wert */
    value: TimeWindowId
    /** Callback bei Auswahländerung */
    onChange: (id: TimeWindowId) => void
}

/**
 * Dropdown-Auswahl für Zeitfenster.
 *
 * Custom Select-Komponente, die ein Dropdown mit allen
 * verfügbaren Zeitfenster-Optionen anzeigt. Wird für
 * die Konfiguration von Routen-Benachrichtigungen verwendet.
 *
 * @param props - Komponenten-Props
 * @param props.value - Aktuelle Auswahl
 * @param props.onChange - Änderungs-Handler
 * @returns Select-Komponente mit Dropdown
 *
 * @example
 * ```tsx
 * const [timeWindow, setTimeWindow] = useState<TimeWindowId>('all_day')
 *
 * <TimeWindowSelect
 *   value={timeWindow}
 *   onChange={setTimeWindow}
 * />
 * ```
 */
export default function TimeWindowSelect({value, onChange}: TimeWindowSelectProps) {
    /** Steuert die Sichtbarkeit des Dropdowns */
    const [isOpen, setIsOpen] = useState(false)

    /** Findet die aktuell ausgewählte Option */
    const selected = TIME_WINDOW_OPTIONS.find((option) => option.id === value)

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View>
            {/* Trigger-Button */}
            <Pressable style={styles.field} onPress={() => setIsOpen((open) => !open)}>
                <Text style={styles.fieldText}>{selected?.label}</Text>
                <ChevronDown size={18} color={theme.colors.icon}/>
            </Pressable>

            {/* Dropdown-Liste */}
            {isOpen && (
                <View style={styles.dropdown}>
                    {TIME_WINDOW_OPTIONS.map((option) => (
                        <Pressable
                            key={option.id}
                            style={styles.option}
                            onPress={() => {
                                onChange(option.id)
                                setIsOpen(false)
                            }}
                        >
                            <Text style={styles.optionText}>{option.label}</Text>
                            {/* Häkchen für ausgewählte Option */}
                            {option.id === value && <Check size={16} color="#0D0221"/>}
                        </Pressable>
                    ))}
                </View>
            )}
        </View>
    )
}

/**
 * Stylesheet-Factory für TimeWindowSelect.
 *
 * @param theme - Aktuelles Theme-Objekt
 * @returns StyleSheet für die Select-Komponente
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /** Trigger-Feld: Zeigt aktuelle Auswahl */
        field: {
            backgroundColor: theme.colors.background,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        fieldText: {
            fontSize: 15,
            color: theme.colors.text
        },
        /** Dropdown-Container */
        dropdown: {
            marginTop: 8,
            backgroundColor: theme.colors.background,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.colors.border,
            overflow: 'hidden',
        },
        /** Einzelne Option im Dropdown */
        option: {
            paddingHorizontal: 16,
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
        },
        optionText: {
            fontSize: 15,
            color: theme.colors.text
        },
    })
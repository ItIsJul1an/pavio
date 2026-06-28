/**
 * @fileoverview Formular-Eingabefeld mit Label
 *
 * Wiederverwendbares Textfeld für Formulare mit
 * automatischem Theme-Styling und Label.
 *
 * @module components/form/input/inputField
 */

import React from 'react'
import {View, Text, TextInput, StyleSheet} from 'react-native'
import {useTheme, useThemedStyles} from '../../../shared/theme/themeProvider'
import {Theme} from "../../../shared/theme/types"
import {AppText} from "../appText"

/**
 * Props für die FormInput-Komponente.
 *
 * @interface FormInputProps
 */
interface FormInputProps {
    /** Beschriftung über dem Eingabefeld */
    label: string
    /** Aktueller Wert des Eingabefelds */
    value: string
    /** Callback bei Textänderung */
    onChangeText: (text: string) => void
    /** Platzhaltertext bei leerem Feld */
    placeholder?: string
}

/**
 * Formular-Eingabefeld mit Label und Theme-Styling.
 *
 * Ein einfaches, gestyltes Textfeld für Formulareingaben
 * mit automatischer Theme-Integration.
 *
 * @param props - Komponenten-Props
 * @param props.label - Label über dem Feld
 * @param props.value - Kontrollierter Wert
 * @param props.onChangeText - Änderungs-Handler
 * @param props.placeholder - Platzhaltertext
 * @returns Formular-Eingabefeld mit Label
 *
 * @example
 * ```tsx
 * const [name, setName] = useState('')
 *
 * <FormInput
 *   label="Routenname"
 *   value={name}
 *   onChangeText={setName}
 *   placeholder="z.B. Weg zur Arbeit"
 * />
 * ```
 */
export default function FormInput({
                                      label,
                                      value,
                                      onChangeText,
                                      placeholder
                                  }: FormInputProps) {
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.container}>
            <AppText variant="body" style={styles.label}>
                {label}
            </AppText>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={theme.colors.iconMuted}
            />
        </View>
    )
}

/**
 * Stylesheet-Factory für FormInput.
 *
 * @param theme - Aktuelles Theme-Objekt
 * @returns StyleSheet für das Eingabefeld
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            gap: 8
        },
        label: {
            ...theme.typography.label,
            color: theme.colors.text,
        },
        input: {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            ...theme.typography.body,
            color: theme.colors.text,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
    })
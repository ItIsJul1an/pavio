/**
 * @fileoverview Primärer gefüllter Button für Hauptaktionen
 *
 * Ein auffälliger, gefüllter Button für primäre Aktionen
 * mit optionalem Icon und Ladezustand.
 *
 * @module components/form/buttons/solid_filled/defaultButton
 */

import React from 'react'
import {Pressable, Text, ActivityIndicator, StyleSheet} from 'react-native'
import type {LucideIcon} from 'lucide-react-native'
import {useTheme} from "../../../../shared/theme/themeProvider"
import {AppText} from "../../appText"

/**
 * Props für die PrimaryButton-Komponente.
 *
 * @interface PrimaryButtonProps
 */
interface PrimaryButtonProps {
    /** Anzeigetext des Buttons */
    label: string
    /** Optionales Lucide-Icon links vom Label */
    icon?: LucideIcon
    /** Callback bei Button-Press */
    onPress: () => void
    /** Zeigt Lade-Spinner statt Inhalt */
    loading?: boolean
    /** Deaktiviert den Button (visuell und funktional) */
    disabled?: boolean
}

/**
 * Primärer Button für Hauptaktionen.
 *
 * Ein gefüllter Button mit voller Breite für prominente Aktionen.
 * Unterstützt optionales Icon, Ladezustand und Deaktivierung.
 *
 * @param props - Komponenten-Props
 * @param props.label - Button-Text
 * @param props.icon - Optionales Icon (LucideIcon)
 * @param props.onPress - Press-Handler
 * @param props.loading - Zeigt Spinner wenn true
 * @param props.disabled - Deaktiviert den Button
 * @returns Pressable-Button-Komponente
 *
 * @example
 * ```tsx
 * // Einfacher Button
 * <PrimaryButton
 *   label="Speichern"
 *   onPress={handleSave}
 * />
 *
 * // Mit Icon
 * <PrimaryButton
 *   label="Route anlegen"
 *   icon={Plus}
 *   onPress={handleCreate}
 * />
 *
 * // Mit Ladezustand
 * <PrimaryButton
 *   label="Wird gespeichert..."
 *   loading={isSaving}
 *   onPress={handleSave}
 * />
 *
 * // Deaktiviert
 * <PrimaryButton
 *   label="Weiter"
 *   disabled={!isValid}
 *   onPress={handleNext}
 * />
 * ```
 */
export default function PrimaryButton({
                                          label,
                                          icon: Icon,
                                          onPress,
                                          loading,
                                          disabled
                                      }: PrimaryButtonProps) {
    /** Button ist deaktiviert wenn disabled oder loading */
    const isDisabled = disabled || loading
    const theme = useTheme()

    return (
        <Pressable
            style={[
                styles.button,
                isDisabled && {opacity: theme.opacity.disabled},
                {
                    backgroundColor: disabled ? theme.colors.border : theme.colors.primary,
                    borderRadius: theme.radius.md,
                    paddingVertical: theme.spacing.lg,
                    paddingHorizontal: theme.spacing.lg
                }
            ]}
            onPress={onPress}
            disabled={isDisabled}
        >
            {loading ? (
                // Ladezustand: Nur Spinner
                <ActivityIndicator color={theme.colors.onPrimary}/>
            ) : (
                // Normaler Zustand: Icon + Label
                <>
                    {Icon && <Icon size={18} color={theme.colors.onPrimary}/>}
                    <AppText variant="label" color={theme.colors.onPrimary}>
                        {label}
                    </AppText>
                </>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    /** Button-Container: Horizontale Zentrierung, volle Breite */
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        alignSelf: 'stretch',
    },
    label: {
        fontSize: 16,
        fontWeight: '600'
    },
})
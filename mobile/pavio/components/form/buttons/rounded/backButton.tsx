/**
 * @fileoverview Runder Zurück-Button für die Navigation
 *
 * Ein kreisförmiger Button mit Pfeil-Icon, der standardmäßig
 * zur vorherigen Seite navigiert oder einen benutzerdefinierten
 * Handler aufruft.
 *
 * @module components/form/buttons/rounded/backButton
 */

import React from 'react'
import {Pressable, StyleSheet, ViewStyle} from 'react-native'
import {ArrowLeft} from 'lucide-react-native'
import {useRouter} from 'expo-router'
import {Theme} from "../../../../shared/theme/types"
import {useTheme, useThemedStyles} from "../../../../shared/theme/themeProvider"

/**
 * Props für die BackButton-Komponente.
 *
 * @interface BackButtonProps
 */
interface BackButtonProps {
    /**
     * Optionaler benutzerdefinierter Press-Handler.
     * Wenn nicht angegeben, wird `router.back()` aufgerufen.
     */
    onPress?: () => void
    /** Zusätzliche Styles für den Button-Container */
    style?: ViewStyle
}

/**
 * Runder Zurück-Button für Header und Overlays.
 *
 * Zeigt einen kreisförmigen Button mit Pfeil-nach-links-Icon.
 * Navigiert standardmäßig zur vorherigen Seite, kann aber
 * auch mit einem benutzerdefinierten Handler verwendet werden.
 *
 * @param props - Komponenten-Props
 * @param props.onPress - Optionaler benutzerdefinierter Handler
 * @param props.style - Zusätzliche Styles
 * @returns Pressable-Button mit Pfeil-Icon
 *
 * @example
 * ```tsx
 * // Standard-Navigation (router.back())
 * <BackButton />
 *
 * // Benutzerdefinierter Handler
 * <BackButton onPress={() => closeOverlay()} />
 *
 * // Mit zusätzlichen Styles
 * <BackButton style={{ marginRight: 16 }} />
 * ```
 */
const BackButton = ({onPress, style}: BackButtonProps) => {
    const router = useRouter()
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /**
     * Behandelt den Button-Press.
     * Verwendet benutzerdefinierten Handler oder Standard-Navigation.
     */
    const handlePress = () => {
        if (onPress) {
            onPress()
        } else {
            router.back()
        }
    }

    return (
        <Pressable
            style={({pressed}) => [
                styles.button,
                pressed && styles.buttonPressed,
                style,
            ]}
            onPress={handlePress}
        >
            <ArrowLeft size={24} color={theme.colors.text} strokeWidth={2}/>
        </Pressable>
    )
}

export {BackButton}

/**
 * Stylesheet-Factory für den BackButton.
 *
 * @param theme - Aktuelles Theme-Objekt
 * @returns StyleSheet für den BackButton
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /** Standard-Button-Style: Runder, umrandeter Button */
        button: {
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: theme.colors.background,
            borderWidth: 1,
            borderColor: theme.colors.accentSoftBg,
            alignItems: 'center',
            justifyContent: 'center',
        },
        /** Gedrückter Zustand: Heller Hintergrund */
        buttonPressed: {
            backgroundColor: theme.colors.onPrimary,
        },
    })
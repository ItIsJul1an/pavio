/**
 * @fileoverview Wiederverwendbare Text-Komponente mit Theme-Integration
 *
 * Wrapper um React Native's Text-Komponente, der automatisch
 * Theme-Typografie und -Farben anwendet.
 *
 * @module components/form/appText
 */

import {Text, TextProps} from 'react-native'
import {useTheme} from '../../shared/theme/themeProvider'

/**
 * Props für die AppText-Komponente.
 * Erweitert die Standard-TextProps von React Native.
 *
 * @interface AppTextProps
 * @extends TextProps
 */
interface AppTextProps extends TextProps {
    /**
     * Typografie-Variante aus dem Theme.
     * Mögliche Werte: 'heading', 'title', 'body', 'bodyMedium', 'caption', 'label', 'button', 'display'
     * @default 'body'
     */
    variant?: string
    /**
     * Überschreibt die Standard-Textfarbe aus dem Theme.
     * Wenn nicht angegeben, wird `theme.colors.text` verwendet.
     */
    color?: string
}

/**
 * Theme-aware Text-Komponente für konsistente Typografie.
 *
 * Wendet automatisch die Typografie-Styles aus dem Theme an
 * und ermöglicht einfaches Überschreiben der Farbe.
 *
 * @param props - Komponenten-Props
 * @param props.variant - Typografie-Variante (default: 'body')
 * @param props.color - Optionale Farbüberschreibung
 * @param props.style - Zusätzliche Styles
 * @param props.children - Text-Inhalt
 * @returns Gestylte Text-Komponente
 *
 * @example
 * ```tsx
 * // Standard-Body-Text
 * <AppText>Normaler Text</AppText>
 *
 * // Überschrift
 * <AppText variant="heading">Große Überschrift</AppText>
 *
 * // Mit benutzerdefinierter Farbe
 * <AppText variant="caption" color={theme.colors.error}>
 *   Fehlermeldung
 * </AppText>
 *
 * // Mit zusätzlichen Styles
 * <AppText variant="label" style={{ marginBottom: 8 }}>
 *   Formular-Label
 * </AppText>
 * ```
 */
export function AppText({variant = 'body', color, style, children, ...rest}: AppTextProps) {
    const theme = useTheme()

    return (
        <Text
            style={[
                // Typografie aus Theme anwenden
                theme.typography[variant as keyof typeof theme.typography],
                // Farbe: Benutzerdefiniert oder Standard-Textfarbe
                {color: color ?? theme.colors.text},
                // Zusätzliche benutzerdefinierte Styles
                style,
            ]}
            {...rest}
        >
            {children}
        </Text>
    )
}
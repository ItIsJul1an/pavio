/**
 * @fileoverview Wiederverwendbare Zustandsanzeige-Komponente für Screens.
 *
 * Diese Komponente zeigt verschiedene Screen-Zustände an:
 * - Laden (mit Spinner)
 * - Leer (keine Daten)
 * - Fehler (mit Retry-Option)
 *
 * Features:
 * - **Drei Varianten**: Loading, Empty, Error
 * - **Anpassbare Texte**: Titel und Beschreibung überschreibbar
 * - **Anpassbare Icons**: Custom Icons pro Variante
 * - **Aktions-Buttons**: Primäre und sekundäre Aktionen
 * - **Flexible Layouts**: Vollhöhe oder kompakt
 *
 * @module components/ui/state/ScreenState
 */

import React from 'react'
import {ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native'
import type {LucideIcon} from 'lucide-react-native'
import {AlertTriangle, Inbox, LoaderCircle, RefreshCcw} from 'lucide-react-native'
import {AppText} from '../../form/appText'
import {useTheme, useThemedStyles} from '../../../shared/theme/themeProvider'
import type {Theme} from '../../../shared/theme/types'

/**
 * Verfügbare Varianten für die ScreenState-Komponente.
 *
 * @typedef {'loading' | 'empty' | 'error'} ScreenStateVariant
 */
type ScreenStateVariant = 'loading' | 'empty' | 'error'

/**
 * Konfiguration für einen Aktions-Button.
 */
type ScreenStateAction = {
    /** Button-Label */
    label: string
    /** Callback bei Klick */
    onPress: () => void
    /** Optionales Icon links vom Label */
    icon?: LucideIcon
}

/**
 * Props für die ScreenState-Komponente.
 */
interface ScreenStateProps {
    /** Anzuzeigende Variante */
    variant: ScreenStateVariant
    /** Überschreibt den Standard-Titel */
    title?: string
    /** Überschreibt die Standard-Beschreibung */
    description?: string
    /** Überschreibt das Standard-Icon */
    icon?: LucideIcon
    /** Primäre Aktion (z.B. Retry, Erstellen) */
    action?: ScreenStateAction
    /** Sekundäre Aktion (weniger prominent) */
    secondaryAction?: ScreenStateAction
    /** Nimmt die volle verfügbare Höhe ein (Standard: true) */
    fullHeight?: boolean
    /** Kompakteres Layout mit weniger Padding (Standard: false) */
    compact?: boolean
    /** Zusätzliche Styles für den Container */
    style?: StyleProp<ViewStyle>
}

/**
 * Zentrierte Zustandsanzeige für Screens.
 *
 * Diese Komponente wird verwendet, um verschiedene Zustände eines
 * Screens anzuzeigen, wenn der normale Inhalt nicht dargestellt
 * werden kann oder soll:
 *
 * **Loading-Variante:**
 * - Zeigt einen Ladeindikator
 * - Primärfarbener Hintergrund für das Icon
 * - Standard: "Wird geladen", "Einen Moment bitte..."
 *
 * **Empty-Variante:**
 * - Zeigt ein Inbox-Icon
 * - Neutraler Hintergrund mit Rahmen
 * - Standard: "Keine Daten vorhanden", "Hier gibt es aktuell nichts anzuzeigen."
 *
 * **Error-Variante:**
 * - Zeigt ein Warn-Icon
 * - Roter Hintergrund
 * - Standard: "Fehler beim Laden", "Die Daten konnten nicht geladen werden..."
 * - Primärer Button erhält automatisch Rot-Färbung
 *
 * @param props - Komponenten-Props
 * @returns Die ScreenState-Komponente
 *
 * @example
 * ```tsx
 * // Einfacher Ladezustand
 * <ScreenState variant="loading" />
 *
 * // Leerer Zustand mit Aktion
 * <ScreenState
 *   variant="empty"
 *   title="Keine Routen"
 *   description="Du hast noch keine Routen gespeichert."
 *   action={{
 *     label: "Route erstellen",
 *     onPress: () => navigation.navigate('CreateRoute'),
 *     icon: Plus
 *   }}
 * />
 *
 * // Fehlerzustand mit Retry
 * <ScreenState
 *   variant="error"
 *   description={errorMessage}
 *   action={{
 *     label: "Erneut versuchen",
 *     onPress: refetch
 *   }}
 * />
 * ```
 */
const ScreenState = ({
                         variant,
                         title,
                         description,
                         icon,
                         action,
                         secondaryAction,
                         fullHeight = true,
                         compact = false,
                         style,
                     }: ScreenStateProps) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /**
     * Standard-Inhalte für jede Variante.
     * Werden verwendet, wenn keine Custom-Werte übergeben werden.
     */
    const DEFAULT_CONTENT: Record<ScreenStateVariant, {
        title: string
        description: string
        icon: LucideIcon
    }> = {
        loading: {
            title: 'Wird geladen',
            description: 'Einen Moment bitte...',
            icon: LoaderCircle,
        },
        empty: {
            title: 'Keine Daten vorhanden',
            description: 'Hier gibt es aktuell nichts anzuzeigen.',
            icon: Inbox,
        },
        error: {
            title: 'Fehler beim Laden',
            description: 'Die Daten konnten nicht geladen werden. Bitte versuche es erneut.',
            icon: AlertTriangle,
        }
    }

    const fallback = DEFAULT_CONTENT[variant]
    const Icon = icon ?? fallback.icon

    /**
     * Icon-Farbe basierend auf Variante.
     * - Error: Fehlerfarbe (rot)
     * - Empty: Sekundäre Textfarbe (grau)
     * - Loading: Primärfarbe
     */
    const iconColor =
        variant === 'error'
            ? theme.colors.error
            : variant === 'empty'
                ? theme.colors.textSecondary
                : theme.colors.primary

    const ActionIcon = action?.icon
    const SecondaryActionIcon = secondaryAction?.icon

    return (
        <View style={[
            styles.container,
            fullHeight && styles.fullHeight,
            compact && styles.compact,
            style,
        ]}>
            {/* ==================== Icon-Container ==================== */}
            <View style={[
                styles.iconContainer,
                variant === 'error' && styles.iconContainerError,
                variant === 'empty' && styles.iconContainerEmpty,
            ]}>
                {
                    variant === 'loading' ? (
                        <ActivityIndicator size='small' color={theme.colors.primary}/>
                    ) : (
                        <Icon size={26} color={iconColor} strokeWidth={2.4}/>
                    )
                }
            </View>

            {/* ==================== Titel ==================== */}
            <AppText variant='title' color={theme.colors.text} style={styles.title}>
                {title ?? fallback.title}
            </AppText>

            {/* ==================== Beschreibung ==================== */}
            <AppText variant='body'
                     color={theme.colors.textSecondary}
                     style={styles.description}>
                {description ?? fallback.description}
            </AppText>

            {/* ==================== Primärer Aktions-Button ==================== */}
            {
                action && (
                    <Pressable style={({pressed}) => [
                        styles.primaryButton,
                        variant === 'error' && styles.errorButton,
                        pressed && styles.buttonPressed,
                    ]}
                               onPress={action.onPress}>
                        {/* Icon: Custom oder Standard-Refresh bei Error */}
                        {
                            ActionIcon ? (
                                <ActionIcon size={16} color={theme.colors.onPrimary}/>
                            ) : variant === 'error' ? (
                                <RefreshCcw size={16} color={theme.colors.onPrimary}/>
                            ) : null
                        }

                        <AppText variant='label' color={theme.colors.onPrimary}>
                            {action.label}
                        </AppText>
                    </Pressable>
                )
            }

            {/* ==================== Sekundärer Aktions-Button ==================== */}
            {
                secondaryAction && (
                    <Pressable style={({pressed}) => [
                        styles.secondaryButton,
                        pressed && styles.buttonPressed,
                    ]}
                               onPress={secondaryAction.onPress}>
                        {
                            SecondaryActionIcon && (
                                <SecondaryActionIcon size={16} color={theme.colors.text}/>
                            )
                        }

                        <AppText variant='label' color={theme.colors.text}>
                            {secondaryAction.label}
                        </AppText>
                    </Pressable>
                )
            }
        </View>
    )
}

/**
 * Erstellt die Styles für die ScreenState-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Haupt-Container, zentriert alle Inhalte.
         */
        container: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: theme.spacing.xl,
            paddingVertical: theme.spacing.xxl,
        },

        /**
         * Nimmt die volle verfügbare Höhe ein.
         */
        fullHeight: {
            flex: 1,
        },

        /**
         * Kompakteres Layout mit weniger vertikalem Padding.
         */
        compact: {
            paddingVertical: theme.spacing.xl,
        },

        /**
         * Runder Container für das Icon.
         * Basis-Style mit Primär-Akzentfarbe.
         */
        iconContainer: {
            width: 58,
            height: 58,
            borderRadius: theme.radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.accentSoftBg,
            marginBottom: theme.spacing.lg,
        },

        /**
         * Icon-Container für Empty-Variante.
         * Neutraler Hintergrund mit Rahmen.
         */
        iconContainerEmpty: {
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },

        /**
         * Icon-Container für Error-Variante.
         * Roter Hintergrund.
         */
        iconContainerError: {
            backgroundColor: theme.colors.errorSoftBg,
        },

        /**
         * Titel-Style mit zentrierter Ausrichtung.
         */
        title: {
            textAlign: 'center',
            marginBottom: theme.spacing.sm,
        },

        /**
         * Beschreibungs-Style mit begrenzter Breite.
         */
        description: {
            textAlign: 'center',
            lineHeight: 22,
            maxWidth: 320,
        },

        /**
         * Primärer Aktions-Button.
         */
        primaryButton: {
            marginTop: theme.spacing.xl,
            minHeight: 46,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.primary,
        },

        /**
         * Primärer Button bei Error-Variante (rot).
         */
        errorButton: {
            backgroundColor: theme.colors.error,
        },

        /**
         * Sekundärer Aktions-Button.
         */
        secondaryButton: {
            marginTop: theme.spacing.sm,
            minHeight: 44,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },

        /**
         * Gedrückter Zustand für Buttons.
         */
        buttonPressed: {
            opacity: theme.opacity.disabled,
        },
    })

export {
    ScreenState
}
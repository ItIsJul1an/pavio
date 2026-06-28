/**
 * @fileoverview Aktions-Zeile für Einstellungs-Screens.
 *
 * Eine wiederverwendbare Zeilen-Komponente für Einstellungen und Profil-Screens.
 * Zeigt ein Icon und Label an und reagiert auf Tippen. Unterstützt eine
 * destruktive Variante für gefährliche Aktionen (z.B. Logout, Löschen).
 *
 * Features:
 * - **Icon-Integration**: Beliebiges Lucide-Icon
 * - **Zwei Varianten**: Standard (neutral) und destruktiv (rot)
 * - **Touch-Feedback**: Visuelle Rückmeldung beim Drücken
 * - **Theme-Integration**: Konsistentes Styling mit dem App-Theme
 *
 * @module components/ui/layout/SettingsActionRow
 */

import {Pressable, StyleSheet, View} from "react-native"
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider"
import {AppText} from "../../form/appText";
import {Theme} from "../../../shared/theme/types";
import {LucideIcon} from "lucide-react-native";

/**
 * Props für die SettingsActionRow-Komponente.
 */
interface SettingsActionRowProps {
    /** Lucide-Icon-Komponente, die angezeigt werden soll */
    icon: LucideIcon
    /** Beschreibender Text für die Aktion */
    label: string
    /** Callback wenn die Zeile gedrückt wird */
    onPress: () => void
    /**
     * Variante der Zeile.
     * - `'default'`: Neutrale Darstellung (Standard)
     * - `'destructive'`: Rote Darstellung für gefährliche Aktionen
     */
    variant?: 'default' | 'destructive'
}

/**
 * Interaktive Zeile für Einstellungs-Aktionen.
 *
 * Diese Komponente wird typischerweise in Listen von Einstellungen oder
 * im Profil-Bereich verwendet. Sie zeigt ein Icon in einem runden Container
 * und einen beschreibenden Text an.
 *
 * Die destruktive Variante sollte für Aktionen verwendet werden, die
 * nicht rückgängig gemacht werden können oder besondere Aufmerksamkeit
 * erfordern (z.B. Ausloggen, Account löschen).
 *
 * @param props - Komponenten-Props
 * @returns Die SettingsActionRow-Komponente
 *
 * @example
 * ```tsx
 * // Standard-Zeile
 * <SettingsActionRow
 *   icon={Bell}
 *   label="Benachrichtigungen"
 *   onPress={() => navigation.navigate('Notifications')}
 * />
 *
 * // Destruktive Zeile für Logout
 * <SettingsActionRow
 *   icon={LogOut}
 *   label="Abmelden"
 *   onPress={handleLogout}
 *   variant="destructive"
 * />
 *
 * // Destruktive Zeile für Account-Löschung
 * <SettingsActionRow
 *   icon={Trash2}
 *   label="Account löschen"
 *   onPress={handleDeleteAccount}
 *   variant="destructive"
 * />
 * ```
 */
export default function SettingsActionRow({
                                              icon: Icon,
                                              label,
                                              onPress,
                                              variant = 'default',
                                          }: SettingsActionRowProps) {
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /** Ob es sich um die destruktive Variante handelt */
    const isDestructive = variant === 'destructive'

    return (
        <Pressable
            style={({pressed}) => [
                styles.row,
                isDestructive && styles.rowDestructive,
                pressed && styles.rowPressed,
            ]}
            onPress={onPress}
        >
            {/* Icon in rundem Container */}
            <View style={[styles.iconCircle, isDestructive && styles.iconCircleDestructive]}>
                <Icon
                    size={18}
                    color={isDestructive ? theme.colors.error : theme.colors.icon}
                />
            </View>

            {/* Beschreibender Text */}
            <AppText
                variant="body"
                color={isDestructive ? theme.colors.error : theme.colors.text}
            >
                {label}
            </AppText>
        </Pressable>
    )
}

/**
 * Erstellt die Styles für die SettingsActionRow-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Basis-Style für die gesamte Zeile.
         * Horizontales Layout mit Icon und Text.
         */
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            marginBottom: theme.spacing.sm,
        },

        /**
         * Zusätzlicher Style für destruktive Variante.
         * Verwendet weichen Fehler-Hintergrund.
         */
        rowDestructive: {
            backgroundColor: theme.colors.errorSoftBg,
        },

        /**
         * Gedrückter Zustand mit reduzierter Opacity.
         */
        rowPressed: {
            opacity: theme.opacity.disabled,
        },

        /**
         * Runder Container für das Icon.
         */
        iconCircle: {
            width: 36,
            height: 36,
            borderRadius: theme.radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.background,
        },

        /**
         * Icon-Container für destruktive Variante.
         * Verwendet Surface-Farbe statt Background.
         */
        iconCircleDestructive: {
            backgroundColor: theme.colors.surface,
        },
    })
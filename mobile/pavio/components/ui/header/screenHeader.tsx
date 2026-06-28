/**
 * @fileoverview Wiederverwendbare Header-Komponente für Screens.
 *
 * Diese Komponente stellt einen konsistenten Header für alle App-Screens
 * bereit. Sie unterstützt verschiedene Layouts (linksbündig oder zentriert)
 * sowie optionale Navigations- und Aktions-Buttons.
 *
 * Features:
 * - **Zurück-Button**: Optionaler Pfeil-Button für Navigation
 * - **Titel & Untertitel**: Flexibles Text-Layout
 * - **Aktions-Button**: Optionaler rechter Button mit konfigurierbarem Icon
 * - **Custom Content**: Slot für beliebigen rechten Inhalt
 * - **Zwei Layouts**: Linksbündig (Standard) oder zentriert
 *
 * @module components/ui/header/ScreenHeader
 */

import React from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {ArrowLeft, Plus} from 'lucide-react-native'
import type {LucideIcon} from 'lucide-react-native'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";
import {palette} from "../../../shared/theme/tokens";
import {AppText} from "../../form/appText";

/**
 * Props für die ScreenHeader-Komponente.
 */
interface ScreenHeaderProps {
    /** Haupttitel des Screens */
    title: string
    /** Optionaler Untertitel (wird nur im linksbündigen Layout angezeigt) */
    subtitle?: string
    /** Callback für den Zurück-Button. Wenn nicht gesetzt, wird kein Button angezeigt */
    onPressBack?: () => void
    /** Callback für den Aktions-Button. Wenn nicht gesetzt, wird kein Button angezeigt */
    onPressAction?: () => void
    /** Icon für den Aktions-Button (Standard: Plus) */
    actionIcon?: LucideIcon
    /** Custom Content für den rechten Bereich (überschreibt Aktions-Button) */
    rightContent?: React.ReactNode
    /** Titel zentriert anzeigen (Standard: false = linksbündig) */
    centered?: boolean
}

/** Feste Größe für die Icon-Buttons und Slot-Bereiche */
const SLOT_SIZE = 44

/**
 * Flexibler Screen-Header mit Navigations- und Aktions-Support.
 *
 * Die Komponente unterstützt zwei Hauptlayouts:
 *
 * **Linksbündig (Standard):**
 * ```
 * [←] Titel                    [+]
 *     Untertitel
 * ```
 * - Zurück-Button und Titel in einer Gruppe links
 * - Optionaler Untertitel unter dem Titel
 * - Aktions-Button oder Custom Content rechts
 *
 * **Zentriert:**
 * ```
 * [←]        Titel             [+]
 * ```
 * - Titel exakt zentriert
 * - Zurück-Button links in fixem Slot
 * - Aktions-Button rechts in fixem Slot
 * - Kein Untertitel-Support
 *
 * @param props - Komponenten-Props
 * @returns Die Header-Komponente
 *
 * @example
 * ```tsx
 * // Einfacher Header mit Zurück-Button
 * <ScreenHeader
 *   title="Einstellungen"
 *   onPressBack={() => navigation.goBack()}
 * />
 *
 * // Zentrierter Header mit Aktions-Button
 * <ScreenHeader
 *   title="Routen"
 *   centered
 *   onPressBack={() => navigation.goBack()}
 *   onPressAction={() => navigation.navigate('CreateRoute')}
 *   actionIcon={Plus}
 * />
 *
 * // Header mit Custom Content rechts
 * <ScreenHeader
 *   title="Profil"
 *   rightContent={<Avatar source={userImage} />}
 * />
 * ```
 */
export default function ScreenHeader({
                                         title,
                                         subtitle,
                                         onPressBack,
                                         onPressAction,
                                         actionIcon: ActionIcon = Plus,
                                         rightContent,
                                         centered = false,
                                     }: ScreenHeaderProps) {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /**
     * Rechter Slot-Inhalt.
     * Priorisiert rightContent über den Standard-Aktions-Button.
     */
    const rightSlot = rightContent ?? (onPressAction && (
        <Pressable style={styles.iconButton} onPress={onPressAction}>
            <ActionIcon size={22} color={theme.colors.icon}/>
        </Pressable>
    ))

    /**
     * Zurück-Button (nur wenn onPressBack gesetzt).
     */
    const backButton = onPressBack && (
        <Pressable style={styles.iconButton} onPress={onPressBack}>
            <ArrowLeft size={22} color={theme.colors.icon}/>
        </Pressable>
    )

    // ==================== Zentriertes Layout ====================
    if (centered) {
        return (
            <View style={styles.container}>
                <View style={styles.centeredRow}>
                    {/* Linker Slot (fixe Breite für Balance) */}
                    <View style={styles.slot}>{backButton}</View>

                    {/* Zentrierter Titel */}
                    <AppText variant="title" style={styles.title} numberOfLines={2}>{title}</AppText>

                    {/* Rechter Slot (fixe Breite für Balance) */}
                    <View style={styles.slot}>{rightSlot}</View>
                </View>
            </View>
        )
    }

    // ==================== Linksbündiges Layout (Standard) ====================
    return (
        <View style={styles.container}>
            <View style={styles.row}>
                {/* Linke Gruppe: Zurück-Button + Titel/Untertitel */}
                <View style={styles.leftGroup}>
                    {backButton}
                    <View style={styles.titleGroup}>
                        <AppText style={styles.title} variant="title" numberOfLines={2}>{title}</AppText>
                        {subtitle && (
                            <AppText variant="heading" style={styles.subtitle} numberOfLines={1}>
                                {subtitle}
                            </AppText>
                        )}
                    </View>
                </View>

                {/* Rechter Inhalt */}
                {rightSlot}
            </View>
        </View>
    )
}

/**
 * Erstellt die Styles für die ScreenHeader-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Äußerer Container mit konsistentem Padding.
         */
        container: {
            paddingHorizontal: 24,
            paddingTop: 8,
            paddingBottom: 16,
        },

        /**
         * Zeilen-Layout für das linksbündige Layout.
         * Verteilt linke Gruppe und rechten Inhalt.
         */
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },

        /**
         * Linke Gruppe im linksbündigen Layout.
         * Enthält Zurück-Button und Titel.
         */
        leftGroup: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            flexShrink: 1,
        },

        /**
         * Container für Titel und Untertitel.
         * flexShrink erlaubt Textkürzung bei Platzmangel.
         */
        titleGroup: {
            flexShrink: 1,
        },

        /**
         * Zeilen-Layout für das zentrierte Layout.
         * Verwendet space-between für gleichmäßige Verteilung.
         */
        centeredRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },

        /**
         * Fixer Slot für Buttons im zentrierten Layout.
         * Gleiche Breite links und rechts für echte Zentrierung.
         */
        slot: {
            width: SLOT_SIZE,
            alignItems: 'flex-start',
        },

        /**
         * Titel-Text Style.
         * Verwendet Theme-Typografie für Konsistenz.
         */
        title: {
            color: theme.colors.text,
            fontSize: theme.typography.sizeXl,
            fontWeight: theme.typography.weightBold,
        },

        /**
         * Untertitel-Text Style.
         * Kleiner und in Sekundärfarbe.
         */
        subtitle: {
            color: theme.colors.textSecondary,
            fontSize: 14,
            marginTop: 2,
        },

        /**
         * Runder Icon-Button Style.
         * Verwendet für Zurück- und Aktions-Buttons.
         */
        iconButton: {
            width: SLOT_SIZE,
            height: SLOT_SIZE,
            borderRadius: SLOT_SIZE / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
    })
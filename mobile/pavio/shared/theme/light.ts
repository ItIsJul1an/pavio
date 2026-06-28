/**
 * @fileoverview Light Theme Definition
 *
 * Definiert das helle Farbschema der Pavio App.
 * Optimiert für Lesbarkeit bei Tageslicht und hellen Umgebungen.
 *
 * @module theme/light
 */

import {palette, spacing, radius, typography} from './tokens'
import type {Theme} from './types'

/**
 * Light Theme für die Pavio App.
 *
 * Verwendet helle Hintergründe mit dunklem Text für optimale
 * Lesbarkeit. Die Farbwahl folgt den Material Design Guidelines
 * für helle Themes.
 *
 * @constant {Theme}
 *
 * @example
 * ```typescript
 * // Im ThemeProvider
 * const theme = colorScheme === 'light' ? lightTheme : darkTheme;
 * ```
 */
export const lightTheme: Theme = {
    /** Theme-Modus Identifier */
    mode: 'light',

    colors: {
        // Basis-Flächen - Hell mit hohem Kontrast
        /** Hellgrauer Hintergrund */
        background: palette.primary50,
        /** Weiße Oberflächen für Karten */
        surface: '#FFFFFF',

        // Text - Dunkel auf hellem Grund
        /** Dunkler Primärtext */
        text: palette.primary800,
        /** Grauer Sekundärtext */
        textSecondary: palette.primary400,
        /** Helle Rahmen */
        border: palette.primary200,

        // Primary Actions - Dunkle Akzentfarbe
        /** Dunkelblaue Primärfarbe */
        primary: palette.primary500,
        /** Dunklere Variante für Pressed State */
        primaryPressed: palette.primary600,
        /** Weißer Text auf Primary */
        onPrimary: '#FFFFFF',

        // Secondary Actions
        /** Indigo-Sekundärfarbe */
        secondary: palette.secondary500,
        /** Weißer Text auf Secondary */
        onSecondary: '#FFFFFF',

        // Tertiary & Accent
        /** Mittelblau für tertiäre Actions */
        tertiaryAction: palette.tertiary500,
        /** Heller Türkis-Hintergrund */
        accentSoftBg: palette.accent100,
        /** Dunkler Türkis-Text */
        accentSoftText: palette.accent700,

        // Status Colors - Kräftige Farben
        /** Grün für Erfolg */
        success: '#1F9254',
        /** Helles Grün für Erfolgs-Hintergrund */
        successSoftBg: '#E3F3E9',
        /** Rot für Fehler */
        error: '#C8443D',
        /** Helles Rot für Fehler-Hintergrund */
        errorSoftBg: '#FBE9E7',
        /** Weißer Text auf Status-Farben */
        onStatus: '#FFFFFF',

        /** Orange für Warnungen */
        warning: '#F59E0B',
        /** Helles Orange für Warn-Hintergrund */
        warningSoftBg: '#FFF4DB',

        // Icons
        /** Dunkle Icon-Farbe */
        icon: palette.primary500,
        /** Hellgraue Icon-Farbe */
        iconMuted: palette.primary300,
    },

    spacing,
    radius,
    typography,

    opacity: {
        /** 40% Opacity für deaktivierte Elemente */
        disabled: 0.4,
    },
}
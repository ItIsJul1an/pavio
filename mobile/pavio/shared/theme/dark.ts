/**
 * @fileoverview Dark Theme Definition
 *
 * Definiert das dunkle Farbschema der Pavio App.
 * Optimiert für Nutzung bei schlechten Lichtverhältnissen
 * und zur Reduzierung der Augenbelastung.
 *
 * @module theme/dark
 */

import {palette, spacing, radius, typography} from './tokens'

/**
 * Dark Theme für die Pavio App.
 *
 * Verwendet dunkle Hintergründe mit hellem Text für optimale
 * Lesbarkeit bei Nacht. Die Farbwahl folgt den Material Design
 * Guidelines für dunkle Themes mit reduzierten Kontrasten
 * zur Schonung der Augen.
 *
 * @constant
 *
 * @remarks
 * Das Dark Theme verwendet die dunkelsten Varianten der Primary-Palette
 * als Hintergründe und die hellsten als Textfarben, wodurch die
 * Markenidentität auch im Dark Mode erhalten bleibt.
 *
 * @example
 * ```typescript
 * // Im ThemeProvider
 * const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
 * ```
 */
export const darkTheme = {
    /** Theme-Modus Identifier */
    mode: 'dark',

    colors: {
        // Basis-Flächen - Dunkle Abstufungen
        /** Dunkelster Hintergrund */
        background: palette.primary900,
        /** Etwas hellere Oberfläche für Karten */
        surface: palette.primary800,
        /** Erhöhte Oberfläche für Modals, Drawers */
        surfaceElevated: palette.primary700,
        /** Variante für alternative Oberflächen */
        surfaceVariant: palette.primary800,

        // Text - Hell auf dunklem Grund
        /** Heller Primärtext (fast weiß) */
        text: palette.primary50,
        /** Gedämpfter Sekundärtext */
        textSecondary: palette.primary200,

        // Borders & Actions
        /** Mittelhelle Rahmen für Sichtbarkeit */
        border: palette.primary400,
        /** Tertiäres Blau für Actions */
        tertiaryAction: palette.tertiary500,

        // Primary Actions - Helle Akzentfarbe
        /** Türkis als Primärfarbe (gut sichtbar auf Dunkel) */
        primary: palette.accent500,
        /** Hellere Variante für Pressed State */
        primaryPressed: palette.accent400,
        /** Dunkler Text auf heller Primary-Farbe */
        onPrimary: palette.primary900,

        // Secondary Actions
        /** Helles Tertiary-Blau */
        secondary: palette.tertiary400,
        /** Heller Text auf Secondary */
        onSecondary: palette.primary50,

        // Soft Backgrounds - Dunkle Varianten
        /** Dunkler Türkis-Hintergrund für Akzente */
        accentSoftBg: palette.accent900,
        /** Dunkler Grün-Hintergrund für Erfolg */
        successSoftBg: palette.secondary900,
        /** Dunkler Orange-Hintergrund für Warnungen */
        warningSoftBg: palette.tertiary900,
        /** Dunkler Hintergrund für Fehler */
        errorSoftBg: palette.primary800,

        // Status Colors - Angepasst für Dark Mode
        /** Helles Grün (besser sichtbar auf Dunkel) */
        success: palette.accent400,
        /** Warmes Rot für Fehler */
        error: '#E8746C',
        /** Warmes Gelb für Warnungen */
        warning: '#FBBF24',

        // Icons - Helle Varianten
        /** Helle Türkis-Icons */
        icon: palette.accent300,
        /** Gedämpfte helle Icons */
        iconMuted: palette.primary300,
    },

    spacing,
    radius,
    typography,

    opacity: {
        /** 40% Opacity für deaktivierte Elemente */
        disabled: 0.4,
    },
} as const
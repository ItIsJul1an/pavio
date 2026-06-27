/**
 * @fileoverview Design-Tokens für das Pavio Design System
 *
 * Dieses Modul enthält alle grundlegenden Design-Tokens der App:
 * Farbpalette, Abstände, Radien und Typografie. Diese Tokens bilden
 * die Basis für alle Theme-Varianten (Light/Dark) und sollten
 * nicht direkt in Komponenten verwendet werden – stattdessen
 * über den ThemeProvider.
 *
 * @module theme/tokens
 *
 * @example
 * ```typescript
 * // NICHT direkt verwenden:
 * // import { palette } from './tokens';
 * // const color = palette.primary500; // ❌
 *
 * // Stattdessen über Theme:
 * const theme = useTheme();
 * const color = theme.colors.primary; // ✅
 * ```
 */

/**
 * Farbpalette der Pavio App.
 *
 * Die Palette ist in semantische Farbgruppen unterteilt, wobei jede
 * Gruppe 10 Abstufungen von hell (50) bis dunkel (900) enthält.
 * Die Basisfarbe jeder Gruppe ist mit dem Suffix `500` gekennzeichnet.
 *
 * **Farbgruppen:**
 * - `primary` - Pavio Dunkelblau/Navy (Hauptfarbe)
 * - `secondary` - Indigo (Sekundäre Akzente)
 * - `tertiary` - Mittelblau (Tertiäre Elemente)
 * - `accent` - Hellblau/Türkis (Hervorhebungen)
 *
 * @constant
 *
 * @example
 * ```typescript
 * // In Theme-Definitionen
 * export const darkTheme = {
 *   colors: {
 *     background: palette.primary900,
 *     text: palette.primary50,
 *   }
 * };
 * ```
 */
export const palette = {
    // ═══════════════════════════════════════════════════════════
    // Primary - Pavio Dunkelblau/Navy
    // Hauptfarbe der App, verwendet für wichtige UI-Elemente
    // ═══════════════════════════════════════════════════════════
    /** Hellste Primary-Variante - Hintergründe im Light Mode */
    primary50: '#F3F2F4',
    /** Sehr helles Primary - Hover-States, Borders */
    primary100: '#E7E6E9',
    /** Helles Primary - Deaktivierte Elemente */
    primary200: '#C3C0C8',
    /** Mittel-helles Primary - Sekundärer Text */
    primary300: '#9E9AA6',
    /** Mittleres Primary - Icons, Placeholder */
    primary400: '#564E64',
    /** Basis-Primary - Hauptfarbe der Marke */
    primary500: '#0D0221',
    /** Dunkleres Primary - Pressed States */
    primary600: '#0B021C',
    /** Dunkles Primary - Schatten */
    primary700: '#090117',
    /** Sehr dunkles Primary - Dark Mode Surfaces */
    primary800: '#070112',
    /** Dunkelste Primary-Variante - Dark Mode Background */
    primary900: '#05010D',

    // ═══════════════════════════════════════════════════════════
    // Secondary - Indigo
    // Sekundäre Akzentfarbe für unterstützende Elemente
    // ═══════════════════════════════════════════════════════════
    /** Hellste Secondary-Variante */
    secondary50: '#F3F3F6',
    secondary100: '#E7E6ED',
    secondary200: '#C3C1D2',
    secondary300: '#9F9CB7',
    secondary400: '#575281',
    /** Basis-Secondary - Indigo */
    secondary500: '#0F084B',
    secondary600: '#0D0740',
    secondary700: '#0B0635',
    secondary800: '#080429',
    /** Dunkelste Secondary-Variante */
    secondary900: '#06031E',

    // ═══════════════════════════════════════════════════════════
    // Tertiary - Mittelblau
    // Tertiäre Farbe für zusätzliche Akzente und Actions
    // ═══════════════════════════════════════════════════════════
    /** Hellste Tertiary-Variante */
    tertiary50: '#F4F5F9',
    tertiary100: '#E9ECF3',
    tertiary200: '#C9CFE2',
    tertiary300: '#A8B3D1',
    tertiary400: '#6779AE',
    /** Basis-Tertiary - Mittelblau */
    tertiary500: '#26408B',
    tertiary600: '#203676',
    tertiary700: '#1B2D61',
    tertiary800: '#15234C',
    /** Dunkelste Tertiary-Variante */
    tertiary900: '#0F1A38',

    // ═══════════════════════════════════════════════════════════
    // Accent - Hellblau/Türkis
    // Akzentfarbe für Highlights, Erfolge und positive Zustände
    // ═══════════════════════════════════════════════════════════
    /** Hellste Accent-Variante - Fast weiß */
    accent50: '#FBFDFD',
    accent100: '#F6FAFB',
    accent200: '#E9F3F5',
    accent300: '#DBECEE',
    accent400: '#C1DDE2',
    /** Basis-Accent - Hellblau/Türkis */
    accent500: '#A6CFD5',
    accent600: '#8DB0B5',
    accent700: '#749195',
    accent800: '#5B7275',
    /** Dunkelste Accent-Variante */
    accent900: '#425355',
} as const

/**
 * Abstands-Tokens für konsistentes Spacing.
 *
 * Definiert eine Skala von Abständen, die in der gesamten App
 * für Margins, Paddings und Gaps verwendet werden sollten.
 *
 * @constant
 *
 * @example
 * ```typescript
 * const styles = StyleSheet.create({
 *   container: {
 *     padding: spacing.lg,      // 16px
 *     marginBottom: spacing.xl, // 24px
 *     gap: spacing.sm,          // 8px
 *   }
 * });
 * ```
 */
export const spacing = {
    /** Extra klein - 4px (Icons, enge Abstände) */
    xs: 4,
    /** Klein - 8px (Inline-Elemente, kompakte Listen) */
    sm: 8,
    /** Mittel - 12px (Standard-Innenabstände) */
    md: 12,
    /** Groß - 16px (Kartenabstände, Sections) */
    lg: 16,
    /** Extra groß - 24px (Abschnittstrennungen) */
    xl: 24,
    /** Doppelt extra groß - 32px (Große Abstände, Hero-Bereiche) */
    xxl: 32,
} as const

/**
 * Border-Radius-Tokens für konsistente Rundungen.
 *
 * Definiert eine Skala von Eckenradien für UI-Elemente.
 * Größere Radien für prominentere Elemente, kleinere für subtile.
 *
 * @constant
 *
 * @example
 * ```typescript
 * const styles = StyleSheet.create({
 *   card: {
 *     borderRadius: radius.lg,   // 18px - Karten, Modals
 *   },
 *   button: {
 *     borderRadius: radius.md,   // 14px - Buttons
 *   },
 *   badge: {
 *     borderRadius: radius.full, // 999px - Runde Badges
 *   }
 * });
 * ```
 */
export const radius = {
    /** Klein - 8px (Inputs, kleine Buttons) */
    sm: 8,
    /** Mittel - 14px (Standard-Buttons, Tags) */
    md: 14,
    /** Groß - 18px (Karten, Dialoge) */
    lg: 18,
    /** Extra groß - 24px (Drawer, große Karten) */
    xl: 24,
    /** Vollständig rund - 999px (Pills, Avatare, runde Buttons) */
    full: 999,
} as const

/**
 * Typografie-Tokens für konsistente Schriftgrößen und -stile.
 *
 * Enthält sowohl einzelne Größenwerte als auch vordefinierte
 * Textstile für verschiedene Verwendungszwecke.
 *
 * **Einzelne Größen:**
 * - `sizeXs` bis `sizeXl` - Schriftgrößen in Pixeln
 *
 * **Vordefinierte Stile:**
 * - `title` - Überschriften mit Custom Font
 * - `heading` - Große Überschriften
 * - `body` / `bodyMedium` - Fließtext
 * - `caption` - Kleine Beschriftungen
 * - `label` - Formular-Labels
 * - `button` - Button-Text
 * - `display` - Hero-Text
 *
 * @constant
 *
 * @example
 * ```typescript
 * const styles = StyleSheet.create({
 *   title: {
 *     ...typography.heading,
 *     color: theme.colors.text,
 *   },
 *   description: {
 *     ...typography.body,
 *     color: theme.colors.textSecondary,
 *   }
 * });
 * ```
 */
export const typography = {
    // ═══════════════════════════════════════════════════════════
    // Einzelne Schriftgrößen
    // ═══════════════════════════════════════════════════════════
    /** Extra klein - 12px (Badges, Timestamps) */
    sizeXs: 12,
    /** Klein - 14px (Captions, Labels) */
    sizeSm: 14,
    /** Basis - 15px (Fließtext) */
    sizeBase: 15,
    /** Groß - 18px (Titel, wichtiger Text) */
    sizeLg: 18,
    /** Extra groß - 28px (Überschriften) */
    sizeXl: 28,

    // ═══════════════════════════════════════════════════════════
    // Vordefinierte Textstile
    // ═══════════════════════════════════════════════════════════
    /**
     * Titel-Stil mit Custom Font.
     * Für Screen-Titel und Abschnittsüberschriften.
     */
    title: {
        fontSize: 18,
        fontFamily: 'Momo-Regular',
    },

    /**
     * Standard-Fließtext.
     * Für Beschreibungen und längere Texte.
     */
    body: {
        fontSize: 15,
        fontWeight: '400' as const,
    },

    /**
     * Mittlere Gewichtung für Fließtext.
     * Für leicht hervorgehobenen Text.
     */
    bodyMedium: {
        fontSize: 15,
        fontWeight: '500' as const,
    },

    /**
     * Kleine Beschriftungen.
     * Für Timestamps, Metadaten, Hilfstexte.
     */
    caption: {
        fontSize: 12,
        fontWeight: '400' as const,
    },

    /**
     * Formular-Labels.
     * Für Input-Beschriftungen und Kategorien.
     */
    label: {
        fontSize: 11,
        fontWeight: '600' as const,
    },

    /**
     * Button-Text.
     * Für alle interaktiven Buttons.
     */
    button: {
        fontSize: 13,
        fontWeight: '600' as const,
    },

    /**
     * Große Überschriften mit Custom Font.
     * Für Screen-Header und wichtige Sektionen.
     */
    heading: {
        fontSize: 28,
        fontFamily: 'Momo-Regular',
    },

    /**
     * Display/Hero-Text.
     * Für sehr große, prominente Texte.
     */
    display: {
        fontSize: 34,
        fontWeight: '800' as const,
    },
}
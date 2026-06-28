/**
 * @fileoverview TypeScript-Typdefinitionen für das Theme-System
 *
 * Definiert die Struktur des Theme-Objekts, das alle Farben,
 * Abstände, Radien und Typografie-Einstellungen enthält.
 * Diese Typen stellen sicher, dass Light- und Dark-Theme
 * konsistent strukturiert sind.
 *
 * @module theme/types
 */

import {lightTheme} from './light'

/**
 * Vollständige Theme-Definition für die Pavio App.
 *
 * Enthält alle visuellen Tokens, die für das Styling der App
 * benötigt werden. Sowohl Light- als auch Dark-Theme müssen
 * dieser Struktur entsprechen.
 *
 * @interface Theme
 *
 * @example
 * ```typescript
 * // Theme erstellen
 * const customTheme: Theme = {
 *   mode: 'light',
 *   colors: {
 *     background: '#FFFFFF',
 *     // ...
 *   },
 *   spacing: { xs: 4, sm: 8, ... },
 *   radius: { sm: 8, md: 14, ... },
 *   typography: { ... },
 *   opacity: { disabled: 0.4 }
 * };
 * ```
 *
 * @example
 * ```typescript
 * // Theme verwenden
 * const theme = useTheme();
 * const styles = StyleSheet.create({
 *   container: {
 *     backgroundColor: theme.colors.background,
 *     padding: theme.spacing.lg,
 *     borderRadius: theme.radius.md,
 *   }
 * });
 * ```
 */
export type Theme = {
    /**
     * Aktueller Theme-Modus.
     * Wird verwendet um mode-spezifische Anpassungen vorzunehmen.
     */
    mode: 'light' | 'dark'

    /**
     * Semantische Farbdefinitionen.
     * Alle Farben sind nach ihrer Verwendung benannt, nicht nach dem Farbwert.
     */
    colors: {
        // ═══════════════════════════════════════════════════════════
        // Basis-Flächen
        // ═══════════════════════════════════════════════════════════
        /** Haupt-Hintergrundfarbe der App */
        background: string
        /** Oberflächen wie Karten, Modals, Drawers */
        surface: string

        // ═══════════════════════════════════════════════════════════
        // Text & Borders
        // ═══════════════════════════════════════════════════════════
        /** Primäre Textfarbe */
        text: string
        /** Sekundäre Textfarbe (weniger prominent) */
        textSecondary: string
        /** Standard-Rahmenfarbe */
        border: string

        // ═══════════════════════════════════════════════════════════
        // Primary Action Colors
        // ═══════════════════════════════════════════════════════════
        /** Primäre Aktionsfarbe (Buttons, Links) */
        primary: string
        /** Primärfarbe im gedrückten Zustand */
        primaryPressed: string
        /** Textfarbe auf primärer Hintergrundfarbe */
        onPrimary: string

        // ═══════════════════════════════════════════════════════════
        // Secondary Action Colors
        // ═══════════════════════════════════════════════════════════
        /** Sekundäre Aktionsfarbe */
        secondary: string
        /** Textfarbe auf sekundärer Hintergrundfarbe */
        onSecondary: string

        // ═══════════════════════════════════════════════════════════
        // Tertiary & Accent
        // ═══════════════════════════════════════════════════════════
        /** Tertiäre Aktionsfarbe für subtile Interaktionen */
        tertiaryAction: string
        /** Heller Akzent-Hintergrund für Chips, Tags */
        accentSoftBg: string
        /** Text auf accentSoftBg */
        accentSoftText: string

        // ═══════════════════════════════════════════════════════════
        // Status Colors
        // ═══════════════════════════════════════════════════════════
        /** Erfolgsfarbe (Bestätigungen, Erfolg) */
        success: string
        /** Heller Erfolgs-Hintergrund */
        successSoftBg: string
        /** Fehlerfarbe (Fehler, Warnungen kritisch) */
        error: string
        /** Heller Fehler-Hintergrund */
        errorSoftBg: string
        /** Textfarbe auf Status-Hintergründen */
        onStatus: string

        /** Warnfarbe (Hinweise, nicht-kritische Warnungen) */
        warning: string
        /** Heller Warn-Hintergrund */
        warningSoftBg: string

        // ═══════════════════════════════════════════════════════════
        // Icons
        // ═══════════════════════════════════════════════════════════
        /** Primäre Icon-Farbe */
        icon: string
        /** Gedämpfte Icon-Farbe (inaktiv, sekundär) */
        iconMuted: string
    }

    /**
     * Abstands-Tokens für Margins, Paddings und Gaps.
     * @see {@link spacing}
     */
    spacing: Record<string, number>

    /**
     * Border-Radius-Tokens für Eckenrundungen.
     * @see {@link radius}
     */
    radius: Record<string, number>

    /**
     * Typografie-Einstellungen und vordefinierte Textstile.
     * @see {@link typography}
     */
    typography: Record<string, any>

    /**
     * Opacity-Werte für verschiedene Zustände.
     */
    opacity: {
        /** Opacity für deaktivierte Elemente */
        disabled: number
    }

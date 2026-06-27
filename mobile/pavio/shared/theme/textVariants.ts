/**
 * @fileoverview Vordefinierte Text-Varianten für konsistente Typografie
 *
 * Definiert wiederverwendbare Text-Stile, die in der gesamten App
 * für konsistente Typografie verwendet werden können. Diese Varianten
 * bauen auf den Basis-Tokens auf und kombinieren Größe und Gewicht.
 *
 * @module theme/textVariants
 *
 * @example
 * ```typescript
 * import { textVariants, TextVariant } from './textVariants';
 *
 * const styles = StyleSheet.create({
 *   title: {
 *     ...textVariants.heading,
 *     color: theme.colors.text,
 *   }
 * });
 * ```
 */

import {typography} from "./tokens"

/**
 * Sammlung vordefinierter Text-Stile.
 *
 * Jede Variante kombiniert `fontSize` und `fontWeight` für
 * einen bestimmten Verwendungszweck. Die Varianten sind
 * hierarchisch von groß (heading) bis klein (caption) geordnet.
 *
 * @constant
 *
 * @example
 * ```typescript
 * // In einer Komponente
 * <Text style={[textVariants.title, { color: theme.colors.text }]}>
 *   Überschrift
 * </Text>
 *
 * <Text style={[textVariants.body, { color: theme.colors.textSecondary }]}>
 *   Beschreibungstext
 * </Text>
 * ```
 */
export const textVariants = {
    /**
     * Große Überschrift.
     * Für Screen-Titel und Hero-Bereiche.
     *
     * - Größe: 28px (sizeXl)
     * - Gewicht: Bold (700)
     */
    heading: {
        fontSize: typography.sizeXl,
        fontWeight: typography.weightBold,
    },

    /**
     * Mittlere Überschrift.
     * Für Abschnittstitel und Karten-Header.
     *
     * - Größe: 18px (sizeLg)
     * - Gewicht: Semibold (600)
     */
    title: {
        fontSize: typography.sizeLg,
        fontWeight: typography.weightSemibold,
    },

    /**
     * Standard-Fließtext.
     * Für Beschreibungen und längere Textabschnitte.
     *
     * - Größe: 15px (sizeBase)
     * - Gewicht: Regular (400)
     */
    body: {
        fontSize: typography.sizeBase,
        fontWeight: typography.weightRegular,
    },

    /**
     * Formular-Labels und Kategorien.
     * Für Input-Beschriftungen und kleine Überschriften.
     *
     * - Größe: 14px (sizeSm)
     * - Gewicht: Medium (500)
     */
    label: {
        fontSize: typography.sizeSm,
        fontWeight: typography.weightMedium,
    },

    /**
     * Kleine Beschriftungen.
     * Für Timestamps, Metadaten und Hilfstexte.
     *
     * - Größe: 12px (sizeXs)
     * - Gewicht: Regular (400)
     */
    caption: {
        fontSize: typography.sizeXs,
        fontWeight: typography.weightRegular,
    },
} as const

/**
 * Union-Type aller verfügbaren Text-Varianten.
 *
 * Nützlich für typsichere Props in Text-Komponenten.
 *
 * @typedef {string} TextVariant
 *
 * @example
 * ```typescript
 * interface AppTextProps {
 *   variant?: TextVariant;
 *   children: React.ReactNode;
 * }
 *
 * function AppText({ variant = 'body', children }: AppTextProps) {
 *   const style = textVariants[variant];
 *   // ...
 * }
 * ```
 */
export type TextVariant = keyof typeof textVariants
/**
 * @fileoverview Badge zur Anzeige von Verkehrsmittel-Auswirkungen.
 *
 * Diese Komponente zeigt den Befahrbarkeitsstatus für ein Verkehrsmittel
 * bei einer Straßensperre an. Sie verwendet farbcodierte Badges mit
 * Status-Punkt und optionalem Label.
 *
 * Features:
 * - **Drei Status-Stufen**: Gesperrt (rot), Eingeschränkt (gelb), Frei (grün)
 * - **Zwei Größen**: Medium (Standard) und Small
 * - **Automatische Labels**: Vordefinierte deutsche Labels pro Status
 * - **Custom Labels**: Überschreibbare Label-Texte
 *
 * @module components/ui/map/impact_badge/ImpactBadge
 */

import React from 'react'
import {View, Text, StyleSheet} from 'react-native'
import {ImpactStatus} from '../../../../shared/types/closure'

/**
 * Props für die ImpactBadge-Komponente.
 */
interface ImpactBadgeProps {
    /** Status der Befahrbarkeit */
    status: ImpactStatus
    /** Optionales Custom-Label (überschreibt Standard-Label) */
    label?: string
    /** Größe des Badges */
    size?: 'small' | 'medium'
}

/**
 * Farbschema für jeden Impact-Status.
 * Definiert Hintergrund-, Text- und Rahmenfarbe.
 */
const IMPACT_COLORS: Record<ImpactStatus, { bg: string; text: string; border: string }> = {
    /** Gesperrt: Rot-Töne */
    blocked: {
        bg: '#fee2e2',
        text: '#dc2626',
        border: '#fecaca',
    },
    /** Eingeschränkt: Gelb/Orange-Töne */
    limited: {
        bg: '#fef3c7',
        text: '#d97706',
        border: '#fde68a',
    },
    /** Frei: Grün-Töne */
    free: {
        bg: '#d1fae5',
        text: '#059669',
        border: '#a7f3d0',
    },
}

/**
 * Standard-Labels für jeden Impact-Status (Deutsch).
 */
const IMPACT_LABELS: Record<ImpactStatus, string> = {
    blocked: 'Gesperrt',
    limited: 'Eingeschränkt',
    free: 'Frei',
}

/**
 * Farbcodiertes Badge zur Anzeige des Befahrbarkeitsstatus.
 *
 * Diese Komponente wird typischerweise verwendet, um anzuzeigen,
 * wie stark ein bestimmtes Verkehrsmittel (Auto, Fahrrad, Fußgänger)
 * von einer Straßensperre betroffen ist.
 *
 * Die drei Status-Stufen haben jeweils ein charakteristisches Farbschema:
 * - **Gesperrt (blocked)**: Rot - Keine Durchfahrt möglich
 * - **Eingeschränkt (limited)**: Gelb/Orange - Mit Einschränkungen passierbar
 * - **Frei (free)**: Grün - Normale Durchfahrt möglich
 *
 * @param props - Komponenten-Props
 * @returns Das ImpactBadge
 *
 * @example
 * ```tsx
 * // Einfaches Badge mit Standard-Label
 * <ImpactBadge status="blocked" />
 * // Zeigt: [●] Gesperrt (rot)
 *
 * // Badge mit Custom-Label
 * <ImpactBadge status="limited" label="Umleitung" />
 * // Zeigt: [●] Umleitung (gelb)
 *
 * // Kleines Badge
 * <ImpactBadge status="free" size="small" />
 * // Zeigt: [●] Frei (grün, kleiner)
 *
 * // In einer Impact-Liste
 * {closure.impacts?.map(impact => (
 *   <ImpactBadge
 *     key={impact.mode}
 *     status={impact.status}
 *     label={impact.label}
 *   />
 * ))}
 * ```
 */
const ImpactBadge: React.FC<ImpactBadgeProps> = ({
                                                     status,
                                                     label,
                                                     size = 'medium',
                                                 }) => {
    /** Farben basierend auf Status */
    const colors = IMPACT_COLORS[status]

    /** Anzeigetext: Custom-Label oder Standard-Label */
    const displayLabel = label ?? IMPACT_LABELS[status]

    return (
        <View style={[
            styles.badge,
            {
                backgroundColor: colors.bg,
                borderColor: colors.border,
            },
            size === 'small' && styles.badgeSmall,
        ]}>
            {/* Status-Punkt (farbiger Kreis) */}
            <View style={[styles.dot, {backgroundColor: colors.text}]}/>

            {/* Label-Text */}
            <Text style={[
                styles.label,
                {color: colors.text},
                size === 'small' && styles.labelSmall,
            ]}>
                {displayLabel}
            </Text>
        </View>
    )
}

/**
 * Styles für die ImpactBadge-Komponente.
 */
const styles = StyleSheet.create({
    /**
     * Basis-Badge-Container.
     * Pill-Form mit Rahmen und Padding.
     */
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        gap: 6,
    },

    /**
     * Kleine Badge-Variante.
     * Reduziertes Padding und Abstand.
     */
    badgeSmall: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        gap: 4,
    },

    /**
     * Status-Punkt (farbiger Kreis).
     */
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    /**
     * Label-Text (Standard-Größe).
     */
    label: {
        fontSize: 13,
        fontWeight: '600',
    },

    /**
     * Label-Text (kleine Variante).
     */
    labelSmall: {
        fontSize: 11,
    },
})

export {ImpactBadge}
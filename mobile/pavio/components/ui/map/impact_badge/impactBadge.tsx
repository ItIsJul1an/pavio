import React from 'react'
import {View, Text, StyleSheet} from 'react-native'
import {ImpactStatus} from '../../../../shared/types/closures'

interface ImpactBadgeProps {
    status: ImpactStatus
    label?: string
    size?: 'small' | 'medium'
}

const IMPACT_COLORS: Record<ImpactStatus, { bg: string; text: string; border: string }> = {
    blocked: {
        bg: '#fee2e2',
        text: '#dc2626',
        border: '#fecaca',
    },
    limited: {
        bg: '#fef3c7',
        text: '#d97706',
        border: '#fde68a',
    },
    free: {
        bg: '#d1fae5',
        text: '#059669',
        border: '#a7f3d0',
    },
}

const IMPACT_LABELS: Record<ImpactStatus, string> = {
    blocked: 'Gesperrt',
    limited: 'Eingeschränkt',
    free: 'Frei',
}

const ImpactBadge: React.FC<ImpactBadgeProps> = ({
                                                     status,
                                                     label,
                                                     size = 'medium',
                                                 }) => {
    const colors = IMPACT_COLORS[status]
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
            <View style={[styles.dot, {backgroundColor: colors.text}]}/>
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

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        gap: 6,
    },
    badgeSmall: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        gap: 4,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
    },
    labelSmall: {
        fontSize: 11,
    },
})

export {ImpactBadge}
import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { ArrowLeft, Plus } from 'lucide-react-native'
import type { LucideIcon } from 'lucide-react-native'

interface ScreenHeaderProps {
    title: string
    subtitle?: string
    onPressBack?: () => void
    onPressAction?: () => void
    actionIcon?: LucideIcon
    rightContent?: React.ReactNode
    centered?: boolean
}

const SLOT_SIZE = 44

export default function ScreenHeader({
                                         title,
                                         subtitle,
                                         onPressBack,
                                         onPressAction,
                                         actionIcon: ActionIcon = Plus,
                                         rightContent,
                                         centered = false,
                                     }: ScreenHeaderProps) {
    const rightSlot = rightContent ?? (onPressAction && (
        <Pressable style={styles.iconButton} onPress={onPressAction}>
            <ActionIcon size={22} color="#0D0221" />
        </Pressable>
    ))

    const backButton = onPressBack && (
        <Pressable style={styles.iconButton} onPress={onPressBack}>
            <ArrowLeft size={22} color="#0D0221" />
        </Pressable>
    )

    if (centered) {
        return (
            <View style={styles.container}>
                <View style={styles.centeredRow}>
                    <View style={styles.slot}>{backButton}</View>
                    <Text style={styles.centeredTitle} numberOfLines={1}>{title}</Text>
                    <View style={styles.slot}>{rightSlot}</View>
                </View>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <View style={styles.row}>
                <View style={styles.leftGroup}>
                    {backButton}
                    <View style={styles.titleGroup}>
                        <Text style={styles.title} numberOfLines={1}>{title}</Text>
                        {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
                    </View>
                </View>
                {rightSlot}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    leftGroup: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
    titleGroup: { flexShrink: 1 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#0D0221' },
    subtitle: { fontSize: 14, color: '#666', marginTop: 2 },
    centeredRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    slot: { width: SLOT_SIZE, alignItems: 'flex-start' },
    centeredTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: '#0D0221', textAlign: 'center' },
    iconButton: {
        width: SLOT_SIZE, height: SLOT_SIZE, borderRadius: SLOT_SIZE / 2,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F5F2ED', borderWidth: 1, borderColor: '#E5E1DA',
    },
})
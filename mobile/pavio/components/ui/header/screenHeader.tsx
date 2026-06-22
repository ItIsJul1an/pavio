import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { ArrowLeft, Plus } from 'lucide-react-native'
import type { LucideIcon } from 'lucide-react-native'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";
import {palette} from "../../../shared/theme/tokens";
import {AppText} from "../../form/appText";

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

    const theme = useTheme()

    const styles = useThemedStyles(createStyles)

    const rightSlot = rightContent ?? (onPressAction && (
        <Pressable style={styles.iconButton} onPress={onPressAction}>
            <ActionIcon size={22} color={theme.colors.icon} />
        </Pressable>
    ))

    const backButton = onPressBack && (
        <Pressable style={styles.iconButton} onPress={onPressBack}>
            <ArrowLeft size={22} color={theme.colors.icon} />
        </Pressable>
    )

    if (centered) {
        return (
            <View style={styles.container}>
                <View style={styles.centeredRow}>
                    <View style={styles.slot}>{backButton}</View>
                    <AppText variant="title" style={styles.title} numberOfLines={1}>{title}</AppText>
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
                        <AppText style={styles.title} variant="title" numberOfLines={1}>{title}</AppText>
                        {subtitle && <AppText variant="heading" style={styles.subtitle} numberOfLines={1}>{subtitle}</AppText>}
                    </View>
                </View>
                {rightSlot}
            </View>
        </View>
    )
}


const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            paddingHorizontal: 24,
            paddingTop: 8,
            paddingBottom: 16,
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        leftGroup: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            flexShrink: 1,
        },
        titleGroup: {
            flexShrink: 1,
        },
        centeredRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        slot: {
            width: 44,
            alignItems: 'flex-start',
        },
        title: {
            color: theme.colors.text,
            fontSize: theme.typography.sizeXl,
            fontWeight: theme.typography.weightBold,
        },
        subtitle: {
            color: theme.colors.textSecondary,
            fontSize: 14,
            marginTop: 2,
        },
        iconButton: {
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
    })
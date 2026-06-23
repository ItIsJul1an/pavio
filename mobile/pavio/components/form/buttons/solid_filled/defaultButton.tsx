import React from 'react'
import {Pressable, Text, ActivityIndicator, StyleSheet} from 'react-native'
import type {LucideIcon} from 'lucide-react-native'
import {useTheme} from "../../../../shared/theme/themeProvider";
import {AppText} from "../../appText";

interface PrimaryButtonProps {
    label: string
    icon?: LucideIcon
    onPress: () => void
    loading?: boolean
    disabled?: boolean
}

export default function PrimaryButton({label, icon: Icon, onPress, loading, disabled}: PrimaryButtonProps) {
    const isDisabled = disabled || loading
    const theme = useTheme()

    return (
        <Pressable style={[styles.button,
            isDisabled &&
            { opacity: theme.opacity.disabled},
            {
                backgroundColor: disabled ? theme.colors.border : theme.colors.primary,
                borderRadius: theme.radius.md,
                paddingVertical: theme.spacing.lg,
                paddingHorizontal: theme.spacing.lg
            }

        ]} onPress={onPress} disabled={isDisabled}>
            {loading ? (
                <ActivityIndicator color={theme.colors.onPrimary}/>
            ) : (
                <>
                    {Icon && <Icon size={18} color={theme.colors.onPrimary}/>}
                    <AppText variant="label" color={theme.colors.onPrimary}>{label}</AppText>
                </>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, alignSelf: 'stretch',
    },
    label: {fontSize: 16, fontWeight: '600'},
})
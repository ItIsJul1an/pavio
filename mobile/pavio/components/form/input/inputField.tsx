import React from 'react'
import { View, Text, TextInput, StyleSheet } from 'react-native'
import {useTheme, useThemedStyles} from '../../../shared/theme/themeProvider'
import {Theme} from "../../../shared/theme/types";
import {AppText} from "../appText";

interface FormInputProps {
    label: string
    value: string
    onChangeText: (text: string) => void
    placeholder?: string
}

export default function FormInput({ label, value, onChangeText, placeholder }: FormInputProps) {
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.container}>
            <AppText variant="body" style={styles.label}>{label}</AppText>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={theme.colors.iconMuted}
            />
        </View>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: { gap: 8 },
        label: {
            ...theme.typography.label,
            color: theme.colors.text,
        },
        input: {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            ...theme.typography.body,
            color: theme.colors.text,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
    })
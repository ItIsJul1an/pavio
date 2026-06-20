import React from 'react'
import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native'
import type { LucideIcon } from 'lucide-react-native'

interface PrimaryButtonProps {
    label: string
    icon?: LucideIcon
    onPress: () => void
    loading?: boolean
    disabled?: boolean
}

export default function PrimaryButton({ label, icon: Icon, onPress, loading, disabled }: PrimaryButtonProps) {
    const isDisabled = disabled || loading

    return (
        <Pressable style={[styles.button, isDisabled && styles.buttonDisabled]} onPress={onPress} disabled={isDisabled}>
            {loading ? (
                <ActivityIndicator color="#ffffff" />
            ) : (
                <>
                    {Icon && <Icon size={18} color="#ffffff" />}
                    <Text style={styles.label}>{label}</Text>
                </>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#0D0221', borderRadius: 16, paddingVertical: 16,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    },
    buttonDisabled: {  backgroundColor: '#a3a3a3' },
    label: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
})
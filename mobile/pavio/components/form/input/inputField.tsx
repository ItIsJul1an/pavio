import React from 'react'
import { View, Text, TextInput, StyleSheet } from 'react-native'

interface FormInputProps {
    label: string
    value: string
    onChangeText: (text: string) => void
    placeholder?: string
}

export default function FormInput({ label, value, onChangeText, placeholder }: FormInputProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#9ca3af"
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: { gap: 8 },
    label: { fontSize: 14, fontWeight: '600', color: '#0D0221' },
    input: {
        backgroundColor: '#ffffff', borderRadius: 14,
        paddingHorizontal: 16, paddingVertical: 14,
        fontSize: 15, color: '#0D0221',
        borderWidth: 1, borderColor: '#E5E1DA',
    },
})
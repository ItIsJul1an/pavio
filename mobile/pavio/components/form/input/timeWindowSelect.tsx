import React, { useState } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { ChevronDown, Check } from 'lucide-react-native'
import { TIME_WINDOW_OPTIONS, TimeWindowId } from '../../../shared/constants/timeWindows'

interface TimeWindowSelectProps {
    value: TimeWindowId
    onChange: (id: TimeWindowId) => void
}

export default function TimeWindowSelect({ value, onChange }: TimeWindowSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const selected = TIME_WINDOW_OPTIONS.find((option) => option.id === value)

    return (
        <View>
            <Pressable style={styles.field} onPress={() => setIsOpen((open) => !open)}>
                <Text style={styles.fieldText}>{selected?.label}</Text>
                <ChevronDown size={18} color="#666" />
            </Pressable>

            {isOpen && (
                <View style={styles.dropdown}>
                    {TIME_WINDOW_OPTIONS.map((option) => (
                        <Pressable
                            key={option.id}
                            style={styles.option}
                            onPress={() => { onChange(option.id); setIsOpen(false) }}
                        >
                            <Text style={styles.optionText}>{option.label}</Text>
                            {option.id === value && <Check size={16} color="#0D0221" />}
                        </Pressable>
                    ))}
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    field: {
        backgroundColor: '#ffffff', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderWidth: 1, borderColor: '#E5E1DA',
    },
    fieldText: { fontSize: 15, color: '#0D0221' },
    dropdown: {
        marginTop: 8, backgroundColor: '#ffffff', borderRadius: 14,
        borderWidth: 1, borderColor: '#E5E1DA', overflow: 'hidden',
    },
    option: {
        paddingHorizontal: 16, paddingVertical: 14,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderBottomWidth: 1, borderBottomColor: '#F0EDE6',
    },
    optionText: { fontSize: 15, color: '#0D0221' },
})
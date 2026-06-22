import React, { useState } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { ChevronDown, Check } from 'lucide-react-native'
import { TIME_WINDOW_OPTIONS, TimeWindowId } from '../../../shared/constants/timeWindows'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";

interface TimeWindowSelectProps {
    value: TimeWindowId
    onChange: (id: TimeWindowId) => void
}

export default function TimeWindowSelect({ value, onChange }: TimeWindowSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const selected = TIME_WINDOW_OPTIONS.find((option) => option.id === value)

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View>
            <Pressable style={styles.field} onPress={() => setIsOpen((open) => !open)}>
                <Text style={styles.fieldText}>{selected?.label}</Text>
                <ChevronDown size={18} color={theme.colors.icon} />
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

const createStyles = (theme: Theme) =>
    StyleSheet.create({
    field: {
        backgroundColor: theme.colors.background, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderWidth: 1, borderColor: theme.colors.border,
    },
    fieldText: { fontSize: 15, color: theme.colors.text },
    dropdown: {
        marginTop: 8, backgroundColor: theme.colors.background, borderRadius: 14,
        borderWidth: 1, borderColor: theme.colors.border, overflow: 'hidden',
    },
    option: {
        paddingHorizontal: 16, paddingVertical: 14,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderBottomWidth: 1, borderBottomColor: theme.colors.border,
    },
    optionText: { fontSize: 15, color: theme.colors.text },
})
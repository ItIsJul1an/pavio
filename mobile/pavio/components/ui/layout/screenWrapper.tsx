import React from 'react'
import { View, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type Edge = 'top' | 'bottom'

interface ScreenContainerProps {
    children: React.ReactNode
    edges?: Edge[]
}

export default function ScreenWrapper({ children, edges = ['top', 'bottom'] }: ScreenContainerProps) {
    const insets = useSafeAreaInsets()

    // Dynamic insets must be computed at runtime - this is the one
    // unavoidable exception, since the device's safe area is only known
    // on render. Everything else stays in StyleSheet below.
    const dynamicInsets = {
        paddingTop: edges.includes('top') ? insets.top : 0,
        paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    }

    return (
        <View style={[styles.container, dynamicInsets]}>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F2ED',
    },
})
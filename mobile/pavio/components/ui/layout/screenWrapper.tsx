import React from 'react'
import { View, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {useTheme} from "../../../shared/theme/themeProvider";

type Edge = 'top' | 'bottom'

interface ScreenContainerProps {
    children: React.ReactNode
    edges?: Edge[]
}

export default function ScreenWrapper({ children, edges = ['top', 'bottom'] }: ScreenContainerProps) {
    const insets = useSafeAreaInsets()
    const theme = useTheme()

    // Dynamic insets must be computed at runtime - this is the one
    // unavoidable exception, since the device's safe area is only known
    // on render. Everything else stays in StyleSheet below.
    const containerStyle = React.useMemo(
        () => ({
            backgroundColor: theme.colors.surface,
            paddingTop: edges.includes('top') ? insets.top : 0,
            paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        }),
        [theme, insets, edges]
    )

    return (
        <View style={[styles.container, containerStyle]}>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
})
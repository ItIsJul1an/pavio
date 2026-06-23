import React from 'react'
import {Pressable, StyleSheet, ViewStyle} from 'react-native'
import {ArrowLeft} from 'lucide-react-native'
import {useRouter} from 'expo-router'
import {Theme} from "../../../../shared/theme/types";
import {useTheme, useThemedStyles} from "../../../../shared/theme/themeProvider";

interface BackButtonProps {
    onPress?: () => void
    style?: ViewStyle
}

const BackButton = ({onPress, style}: BackButtonProps) => {

    const router = useRouter()

    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const handlePress = () => {
        if (onPress) {
            onPress()
        } else {
            router.back()
        }
    }

    return (
        <Pressable style={({pressed}) => [
            styles.button,
            pressed && styles.buttonPressed,
            style,
        ]}
                   onPress={handlePress}>
            <ArrowLeft size={24} color={theme.colors.text} strokeWidth={2}/>
        </Pressable>
    )
}

export {
    BackButton
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
    button: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.accentSoftBg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonPressed: {
        backgroundColor: theme.colors.onPrimary,
    },
})
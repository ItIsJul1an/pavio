import React from 'react'
import {Pressable, StyleSheet, ViewStyle} from 'react-native'
import {ArrowLeft} from 'lucide-react-native'
import {useRouter} from 'expo-router'

interface BackButtonProps {
    onPress?: () => void
    style?: ViewStyle
}

const BackButton = ({onPress, style}: BackButtonProps) => {

    const router = useRouter()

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
            <ArrowLeft size={24} color="#111111" strokeWidth={2}/>
        </Pressable>
    )
}

export {
    BackButton
}

const styles = StyleSheet.create({
    button: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F5F5F5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonPressed: {
        backgroundColor: '#E8E8E8',
    },
})
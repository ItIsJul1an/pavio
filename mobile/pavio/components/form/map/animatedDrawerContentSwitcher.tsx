import React, {ReactNode, useEffect, useRef, useState} from 'react'
import {Animated, StyleSheet, View} from 'react-native'

interface AnimatedDrawerContentSwitcherProps {
    activeKey: string
    children: ReactNode
}

const AnimatedDrawerContentSwitcher = ({activeKey, children}: AnimatedDrawerContentSwitcherProps) => {

    const [renderedKey, setRenderedKey] = useState(activeKey)
    const [renderedChildren, setRenderedChildren] = useState(children)

    const translateY = useRef(new Animated.Value(0)).current
    const opacity = useRef(new Animated.Value(1)).current

    useEffect(() => {
        if (activeKey === renderedKey) {
            setRenderedChildren(children)
            return
        }

        Animated.parallel([
            Animated.timing(translateY, {
                toValue: 80,
                duration: 180,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: 140,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setRenderedKey(activeKey)
            setRenderedChildren(children)

            translateY.setValue(80)
            opacity.setValue(0)

            Animated.parallel([
                Animated.spring(translateY, {
                    toValue: 0,
                    tension: 65,
                    friction: 11,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 160,
                    useNativeDriver: true,
                }),
            ]).start()
        })
    }, [activeKey, children, opacity, renderedKey, translateY])

    return (
        <View style={styles.container}>
            <Animated.View style={[
                styles.content,
                {
                    opacity,
                    transform: [{translateY}],
                },
            ]}>
                {renderedChildren}
            </Animated.View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
    },
})

export {
    AnimatedDrawerContentSwitcher
}
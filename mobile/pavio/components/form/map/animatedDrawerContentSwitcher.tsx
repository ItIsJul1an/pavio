/**
 * @fileoverview Animierter Content-Switcher für Drawer-Inhalte
 *
 * Ermöglicht sanfte Übergänge zwischen verschiedenen Drawer-Inhalten
 * mit Slide- und Fade-Animationen.
 *
 * @module components/form/map/animatedDrawerContentSwitcher
 */

import React, {ReactNode, useEffect, useRef, useState} from 'react'
import {Animated, StyleSheet, View} from 'react-native'

/**
 * Props für den AnimatedDrawerContentSwitcher.
 *
 * @interface AnimatedDrawerContentSwitcherProps
 */
interface AnimatedDrawerContentSwitcherProps {
    /**
     * Eindeutiger Schlüssel für den aktuellen Inhalt.
     * Bei Änderung wird die Übergangsanimation ausgelöst.
     */
    activeKey: string
    /** Der anzuzeigende Inhalt */
    children: ReactNode
}

/**
 * Animierter Container für Drawer-Inhalte mit Übergangseffekten.
 *
 * Beim Wechsel des `activeKey` wird der alte Inhalt nach unten
 * animiert und ausgeblendet, dann der neue Inhalt von unten
 * hereinanimiert und eingeblendet.
 *
 * **Animation:**
 * 1. Alter Inhalt: Slide down (80px) + Fade out
 * 2. Content-Wechsel
 * 3. Neuer Inhalt: Slide up (spring) + Fade in
 *
 * @param props - Komponenten-Props
 * @param props.activeKey - Schlüssel zur Identifikation des Inhalts
 * @param props.children - Der anzuzeigende Inhalt
 * @returns Animierter Container
 *
 * @example
 * ```tsx
 * // Im Drawer
 * <AnimatedDrawerContentSwitcher activeKey={currentView}>
 *   {currentView === 'list' ? <ListView /> : <DetailView />}
 * </AnimatedDrawerContentSwitcher>
 * ```
 */
const AnimatedDrawerContentSwitcher = ({
                                           activeKey,
                                           children
                                       }: AnimatedDrawerContentSwitcherProps) => {
    /** Aktuell gerenderter Key (für Vergleich) */
    const [renderedKey, setRenderedKey] = useState(activeKey)
    /** Aktuell gerenderter Inhalt (bleibt während Animation) */
    const [renderedChildren, setRenderedChildren] = useState(children)

    /** Animation: Vertikale Verschiebung */
    const translateY = useRef(new Animated.Value(0)).current
    /** Animation: Transparenz */
    const opacity = useRef(new Animated.Value(1)).current

    useEffect(() => {
        // Gleicher Key: Nur Inhalt aktualisieren ohne Animation
        if (activeKey === renderedKey) {
            setRenderedChildren(children)
            return
        }

        // Key hat sich geändert: Übergangsanimation starten

        // Phase 1: Alten Inhalt ausblenden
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
            // Phase 2: Inhalt wechseln
            setRenderedKey(activeKey)
            setRenderedChildren(children)

            // Startposition für neuen Inhalt
            translateY.setValue(80)
            opacity.setValue(0)

            // Phase 3: Neuen Inhalt einblenden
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
            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity,
                        transform: [{translateY}],
                    },
                ]}
            >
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

export {AnimatedDrawerContentSwitcher}
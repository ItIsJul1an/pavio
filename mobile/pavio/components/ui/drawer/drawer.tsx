/**
 * @fileoverview Wiederverwendbare Bottom-Sheet Drawer-Komponente.
 *
 * Eine performante, gestengesteuerte Drawer-Komponente mit Snap-Points,
 * die von unten nach oben gleitet. Unterstützt sowohl Header-Dragging
 * als auch Content-Scrolling mit intelligenter Gestenerkennung.
 *
 * Features:
 * - **Snap-Points**: Definierbare Positionen (in Pixel oder Prozent)
 * - **Gesten**: Smooth Dragging mit Velocity-basiertem Snap
 * - **Scrolling**: Integrierte ScrollView mit automatischer Gestenerkennung
 * - **Animation**: Spring-Animationen mit konfigurierbarem Verhalten
 * - **Backdrop**: Optionales halbtransparentes Overlay
 * - **Imperative API**: Ref-basierte Steuerung (snapTo, close, expand, etc.)
 *
 * @module components/ui/drawer/Drawer
 */

import React, {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from 'react'
import {
    Animated,
    Dimensions,
    PanResponder,
    ScrollView,
    StyleSheet,
    View,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type StyleProp,
    type ViewStyle,
} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";

/** Bildschirmhöhe für Berechnungen */
const {height: SCREEN_HEIGHT} = Dimensions.get('window')

/**
 * Typ für Snap-Point-Definitionen.
 * Kann entweder eine absolute Pixelzahl oder ein Prozentstring sein.
 *
 * @example
 * // Absolute Pixel
 * const snapPoint: SnapPoint = 300
 *
 * // Prozent der Bildschirmhöhe
 * const snapPoint: SnapPoint = '60%'
 */
export type SnapPoint = number | `${number}%`

/**
 * Props für die Drawer-Komponente.
 */
export interface DrawerProps {
    /** Snap-Points für Drawer-Positionen (von unten gemessen). Kann Pixel oder Prozentstrings sein */
    snapPoints: SnapPoint[]
    /** Initialer Snap-Point-Index (Standard: 0 = kleinste/eingeklappte Position) */
    initialSnapIndex?: number
    /** Callback wenn der Drawer vollständig geschlossen wird */
    onClose?: () => void
    /** Callback wenn sich der Snap-Point ändert */
    onSnapChange?: (index: number) => void
    /** Header-Inhalt (immer per Drag verschiebbar) */
    headerContent?: React.ReactNode
    /** Hauptinhalt (scrollbar) */
    children?: React.ReactNode
    /** Ob der Drawer sichtbar ist */
    visible?: boolean
    /** Custom Styles für den Drawer-Container */
    style?: StyleProp<ViewStyle>
    /** Custom Styles für den Header-Bereich */
    headerStyle?: StyleProp<ViewStyle>
    /** Custom Styles für den Content-Bereich */
    contentStyle?: StyleProp<ViewStyle>
    /** Backdrop-Overlay aktivieren */
    showBackdrop?: boolean
    /** Backdrop-Opacity im voll expandierten Zustand */
    backdropOpacity?: number
    /** Spring-Animation Tension */
    tension?: number
    /** Spring-Animation Friction */
    friction?: number
    /** Velocity-Schwellwert zum Auslösen eines Snaps */
    velocityThreshold?: number
    /** Distanz-Schwellwert zum Auslösen eines Snaps (als Verhältnis zur Snap-Distanz) */
    snapThreshold?: number
    /** Ob Schließen durch Nach-Unten-Wischen aktiviert ist */
    enableClose?: boolean
}

/**
 * Imperative API-Methoden für den Drawer.
 * Zugreifbar über eine Ref.
 *
 * @example
 * ```tsx
 * const drawerRef = useRef<DrawerRef>(null)
 *
 * // Drawer zu einem bestimmten Snap-Point bewegen
 * drawerRef.current?.snapTo(1)
 *
 * // Drawer schließen
 * drawerRef.current?.close()
 * ```
 */
export interface DrawerRef {
    /** Zu einem bestimmten Snap-Point-Index springen */
    snapTo: (index: number) => void
    /** Drawer schließen */
    close: () => void
    /** Zum höchsten Snap-Point expandieren */
    expand: () => void
    /** Zum niedrigsten Snap-Point kollabieren */
    collapse: () => void
    /** Aktuellen Snap-Index abfragen */
    getCurrentSnapIndex: () => number
}

/**
 * Konvertiert einen Snap-Point in absolute Pixel.
 *
 * @param point - Snap-Point (Pixel oder Prozentstring)
 * @param screenHeight - Bildschirmhöhe für Prozentberechnung
 * @returns Absolute Pixelzahl
 *
 * @internal
 */
const parseSnapPoint = (point: SnapPoint, screenHeight: number): number => {
    if (typeof point === 'number') return point

    const percentage = parseFloat(point) / 100

    return screenHeight * percentage
}

/**
 * Gestengesteuerter Bottom-Sheet Drawer mit Snap-Points.
 *
 * Diese Komponente implementiert einen von unten nach oben gleitenden Drawer
 * mit folgenden Hauptfeatures:
 *
 * **Snap-Points:**
 * Definierbare Positionen, an denen der Drawer einrastet. Können als absolute
 * Pixelwerte oder Prozentwerte der Bildschirmhöhe angegeben werden.
 *
 * **Gestensteuerung:**
 * - Header-Bereich: Immer per Drag verschiebbar
 * - Content-Bereich: Intelligente Erkennung ob gescrollt oder gedragged wird
 * - Velocity-basiertes Snapping für natürliches Gefühl
 *
 * **Scrolling:**
 * Der Content-Bereich enthält eine ScrollView, die automatisch erkennt,
 * wann der Drawer bewegt werden soll statt zu scrollen:
 * - Am oberen Scroll-Ende: Nach-Unten-Wischen bewegt den Drawer
 * - Nicht voll expandiert: Nach-Oben-Wischen expandiert den Drawer
 *
 * **Animation:**
 * Spring-Animationen mit konfigurierbarer Tension und Friction für
 * natürliches, physikbasiertes Verhalten.
 *
 * @param props - Komponenten-Props
 * @param ref - Ref für imperative Steuerung
 * @returns Die Drawer-Komponente oder null wenn nicht sichtbar
 *
 * @example
 * ```tsx
 * const drawerRef = useRef<DrawerRef>(null)
 *
 * <Drawer
 *   ref={drawerRef}
 *   snapPoints={['25%', '50%', '90%']}
 *   initialSnapIndex={0}
 *   visible={showDrawer}
 *   onClose={() => setShowDrawer(false)}
 *   onSnapChange={(index) => console.log('Snapped to:', index)}
 *   headerContent={<Text>Header</Text>}
 * >
 *   <View>
 *     <Text>Scrollbarer Inhalt</Text>
 *   </View>
 * </Drawer>
 * ```
 */
export const Drawer = forwardRef<DrawerRef, DrawerProps>(
    (
        {
            snapPoints,
            initialSnapIndex = 0,
            onClose,
            onSnapChange,
            headerContent,
            children,
            visible = true,
            style,
            headerStyle,
            contentStyle,
            showBackdrop = false,
            backdropOpacity = 0.4,
            tension = 65,
            friction = 11,
            velocityThreshold = 0.5,
            snapThreshold = 0.4,
            enableClose = true,
        },
        ref
    ) => {

        /** Safe Area Insets für Bottom-Padding */
        const insets = useSafeAreaInsets()

        /** Ref zur ScrollView für programmatischen Zugriff */
        const scrollViewRef = useRef<ScrollView>(null)

        /** Flag: Läuft gerade eine Animation? */
        const isAnimatingRef = useRef<boolean>(false)

        /** Flag: Wird gerade geschlossen? */
        const isClosingRef = useRef<boolean>(false)

        /**
         * Konvertiert Snap-Points zu Pixel-Y-Positionen (von oben).
         * VALUE-keyed Memo verhindert unnötige Re-Renders bei gleichen Werten.
         */
        const snapKey = snapPoints.join('|')
        const snapPointsInPixels = useMemo(() => {
            const heights = snapPoints.map((point) => parseSnapPoint(point, SCREEN_HEIGHT))
            heights.sort((a, b) => a - b)

            return heights.map((height) => SCREEN_HEIGHT - height)
        }, [snapKey])

        /** Y-Position wenn versteckt (außerhalb des Bildschirms) */
        const hiddenY = SCREEN_HEIGHT + 100

        // ==================== State ====================

        /** Ref für aktuellen Snap-Index (für PanResponder ohne stale closures) */
        const currentSnapIndexRef = useRef(initialSnapIndex)

        /** State für aktuellen Snap-Index (für Re-Renders) */
        const [currentSnapIndex, setCurrentSnapIndex] = useState(initialSnapIndex)

        /** Ob ScrollView scrollen darf */
        const [scrollEnabled, setScrollEnabled] = useState(true)

        /** Sichtbarkeits-State (für Render-Entscheidung) */
        const [isVisible, setIsVisible] = useState(visible)

        // ==================== Refs für aktuelle Werte ====================

        /** Ref für isVisible (für Callbacks ohne Dependency) */
        const isVisibleRef = useRef(isVisible)

        useEffect(() => {
            isVisibleRef.current = isVisible
        }, [isVisible])

        useEffect(() => {
            currentSnapIndexRef.current = currentSnapIndex
        }, [currentSnapIndex])

        // ==================== Animation Values ====================

        /** Animierter Y-Wert für die Drawer-Position */
        const translateY = useRef(new Animated.Value(hiddenY)).current

        /** Aktueller Y-Wert (nicht-animiert, für Berechnungen) */
        const currentY = useRef(hiddenY)

        /** Letzter Y-Wert beim Start einer Geste */
        const lastGestureY = useRef(0)

        // ==================== Scroll State ====================

        /** Aktueller Scroll-Offset der ScrollView */
        const scrollOffset = useRef(0)

        /** Ob ScrollView am oberen Ende ist */
        const isScrolledToTop = useRef(true)

        /** Ob ScrollView am unteren Ende ist */
        const isScrolledToBottom = useRef(false)

        /** Ob gerade der Header gedragged wird */
        const isDraggingHeader = useRef(false)

        // ==================== Props Refs (für stabile Callbacks) ====================

        const propsRef = useRef({snapPointsInPixels, initialSnapIndex, tension, friction, hiddenY})
        useEffect(() => {
            propsRef.current = {snapPointsInPixels, initialSnapIndex, tension, friction, hiddenY}
        }, [snapPointsInPixels, initialSnapIndex, tension, friction, hiddenY])

        const onCloseRef = useRef(onClose)
        useEffect(() => {
            onCloseRef.current = onClose
        }, [onClose])

        const onSnapChangeRef = useRef(onSnapChange)
        useEffect(() => {
            onSnapChangeRef.current = onSnapChange
        }, [onSnapChange])

        // ==================== translateY Synchronisation ====================

        /** Synchronisiert currentY mit dem animierten translateY */
        useEffect(() => {
            const id = translateY.addListener(({value}) => {
                currentY.current = value
            })
            return () => translateY.removeListener(id)
        }, [translateY])

        // ==================== Öffnen/Schließen Funktionen ====================

        /**
         * Öffnet den Drawer mit Animation.
         * Setzt alle Werte zurück und animiert zum initialen Snap-Point.
         */
        const open = useCallback(() => {
            const {
                snapPointsInPixels: sp,
                initialSnapIndex: si,
                tension: t,
                friction: f,
                hiddenY: hY
            } = propsRef.current

            isClosingRef.current = false
            currentSnapIndexRef.current = si
            setCurrentSnapIndex(si)

            translateY.setValue(hY)
            requestAnimationFrame(() => {
                isAnimatingRef.current = true
                Animated.spring(translateY, {
                    toValue: sp[si],
                    useNativeDriver: true,
                    tension: t,
                    friction: f,
                }).start(() => {
                    isAnimatingRef.current = false
                })
            })
        }, [translateY])

        /**
         * Schließt den Drawer mit Animation.
         * Idempotent - ruft onClose genau EINMAL.
         */
        const animateToHidden = useCallback(() => {
            if (isClosingRef.current) return
            if (!isVisibleRef.current) return

            isClosingRef.current = true
            const {hiddenY: hY, tension: t, friction: f} = propsRef.current

            isAnimatingRef.current = true
            Animated.spring(translateY, {
                toValue: hY,
                useNativeDriver: true,
                tension: t,
                friction: f,
            }).start(({finished}) => {
                isAnimatingRef.current = false
                isClosingRef.current = false
                if (finished) {
                    setIsVisible(false)
                    onCloseRef.current?.()
                }
            })
        }, [translateY])

        /**
         * Animiert zu einem bestimmten Snap-Point.
         *
         * @param index - Ziel-Snap-Point-Index
         */
        const animateToSnapPoint = useCallback(
            (index: number) => {
                if (index < 0 || index >= snapPointsInPixels.length) return

                isAnimatingRef.current = true
                Animated.spring(translateY, {
                    toValue: snapPointsInPixels[index],
                    useNativeDriver: true,
                    tension,
                    friction,
                }).start(() => {
                    isAnimatingRef.current = false
                    setCurrentSnapIndex(index)
                    currentSnapIndexRef.current = index
                    onSnapChangeRef.current?.(index)
                })
            }, [snapPointsInPixels, translateY, tension, friction])

        // ==================== Sichtbarkeits-Effekt ====================

        /**
         * Reagiert auf Änderungen der `visible` Prop.
         * Einzige Quelle für Auf-/Zu-Animationen.
         */
        const prevVisibleRef = useRef<boolean | undefined>(undefined)
        useEffect(() => {
            const prev = prevVisibleRef.current
            prevVisibleRef.current = visible

            // Erstes Rendern: nur Zustand setzen, bei visible direkt hereinsliden
            if (prev === undefined) {
                setIsVisible(visible)
                if (visible) open()
                return
            }

            if (prev === visible) return

            if (visible) {
                setIsVisible(true)
                open()
            } else {
                animateToHidden()
            }
        }, [visible, open, animateToHidden])

        // ==================== SnapPoints Änderungs-Effekt ====================

        /**
         * Reagiert auf Änderungen der snapPoints zur Laufzeit.
         * Erstes Feuern (Mount) wird übersprungen.
         */
        const snapInitRef = useRef(true)
        useEffect(() => {
            if (snapInitRef.current) {
                snapInitRef.current = false
                return
            }
            if (!isVisibleRef.current || isClosingRef.current) return

            const idx = Math.min(currentSnapIndexRef.current, snapPointsInPixels.length - 1)
            isAnimatingRef.current = true

            Animated.spring(translateY, {
                toValue: snapPointsInPixels[idx],
                useNativeDriver: true,
                tension,
                friction,
            }).start(() => {
                isAnimatingRef.current = false
                setCurrentSnapIndex(idx)
                currentSnapIndexRef.current = idx
                onSnapChangeRef.current?.(idx)
            })
        }, [snapPointsInPixels])

        // ==================== Snap-Point Berechnung ====================

        /**
         * Findet den nächsten Snap-Point basierend auf Position und Velocity.
         *
         * @param y - Aktuelle Y-Position
         * @param velocity - Aktuelle Velocity (positiv = nach unten)
         * @returns Ziel-Snap-Index oder -1 für Schließen
         */
        const findClosestSnapPoint = useCallback((y: number, velocity: number): number => {
            const collapsedY = snapPointsInPixels[0]
            const snapIndex = currentSnapIndexRef.current

            // Bei hoher Velocity: In Velocity-Richtung snappen
            if (Math.abs(velocity) > velocityThreshold) {
                if (velocity > 0) {
                    // Nach unten wischen
                    if (snapIndex > 0) return snapIndex - 1
                    if (enableClose) return -1 // Schließen

                    return 0
                } else {
                    // Nach oben wischen
                    if (snapIndex < snapPointsInPixels.length - 1) return snapIndex + 1

                    return snapPointsInPixels.length - 1
                }
            }

            // Bei niedriger Velocity: Zum nächsten Snap-Point
            let closestIndex = 0
            let minDistance = Infinity

            snapPointsInPixels.forEach((snapY, index) => {
                const distance = Math.abs(y - snapY)
                if (distance < minDistance) {
                    minDistance = distance
                    closestIndex = index
                }
            })

            // Prüfen ob Schließen-Schwelle überschritten
            if (enableClose) {
                const closeThreshold = (SCREEN_HEIGHT - collapsedY) * snapThreshold

                if (y > collapsedY + closeThreshold) return -1
            }

            return closestIndex
        }, [snapPointsInPixels, velocityThreshold, snapThreshold, enableClose])

        // ==================== Imperative Handle ====================

        /**
         * Exponiert Methoden über die Ref für externe Steuerung.
         */
        useImperativeHandle(ref, () => ({
            snapTo: (index: number) => {
                if (index >= 0 && index < snapPointsInPixels.length) animateToSnapPoint(index)
            },
            close: animateToHidden,
            expand: () => animateToSnapPoint(snapPointsInPixels.length - 1),
            collapse: () => animateToSnapPoint(0),
            getCurrentSnapIndex: () => currentSnapIndexRef.current
        }), [animateToSnapPoint, animateToHidden, snapPointsInPixels.length])

        // ==================== Scroll Handler ====================

        /**
         * Verarbeitet Scroll-Events der ScrollView.
         * Aktualisiert die Scroll-Position-Refs.
         */
        const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
            const {contentOffset, contentSize, layoutMeasurement} = event.nativeEvent
            scrollOffset.current = contentOffset.y
            isScrolledToTop.current = contentOffset.y <= 0
            isScrolledToBottom.current = contentOffset.y >= contentSize.height - layoutMeasurement.height - 1
        }, [])

        // ==================== Gesten-Entscheidung ====================

        /**
         * Entscheidet ob der Drawer oder die ScrollView die Geste verarbeiten soll.
         *
         * @param dy - Vertikale Bewegungsdistanz
         * @returns true wenn Drawer die Geste verarbeiten soll
         */
        const shouldDrawerHandleGesture = useCallback((dy: number): boolean => {
            // Header-Drag: Immer Drawer
            if (isDraggingHeader.current) return true

            const isExpanded = currentSnapIndexRef.current >= snapPointsInPixels.length - 1

            // Nach unten wischen am oberen Scroll-Ende -> Drawer collapsen/schließen
            if (dy > 0 && isScrolledToTop.current) return true

            // Nach oben wischen, solange noch nicht voll expandiert -> Drawer expandieren
            if (dy < 0 && !isExpanded) return true

            // sonst: ScrollView scrollt selbst
            return false
        }, [snapPointsInPixels.length])

        // ==================== PanResponder für Header ====================

        /**
         * PanResponder für den Header-Bereich.
         * Header ist immer per Drag verschiebbar.
         */
        const headerPanResponder = useMemo(() =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
                onPanResponderGrant: () => {
                    isDraggingHeader.current = true
                    lastGestureY.current = currentY.current
                    setScrollEnabled(false)
                },
                onPanResponderMove: (_, gestureState) => {
                    const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1]
                    const collapsedY = snapPointsInPixels[0]
                    const minY = expandedY - 50 // Leichtes Überziehen erlaubt
                    const maxY = enableClose ? collapsedY + 200 : collapsedY + 50
                    const newY = Math.max(minY, Math.min(maxY, lastGestureY.current + gestureState.dy))
                    translateY.setValue(newY)
                },
                onPanResponderRelease: (_, gestureState) => {
                    isDraggingHeader.current = false
                    setScrollEnabled(true)

                    const targetIndex = findClosestSnapPoint(currentY.current, gestureState.vy)

                    if (targetIndex === -1) animateToHidden()
                    else animateToSnapPoint(targetIndex)
                },
            }), [snapPointsInPixels, translateY, findClosestSnapPoint, animateToSnapPoint, animateToHidden, enableClose])

        // ==================== PanResponder für Content ====================

        /**
         * PanResponder für den Content-Bereich.
         * Entscheidet dynamisch ob gedragged oder gescrollt wird.
         */
        const contentPanResponder = useMemo(
            () =>
                PanResponder.create({
                    onStartShouldSetPanResponder: () => false,
                    onMoveShouldSetPanResponder: (_, gestureState) => {
                        if (Math.abs(gestureState.dy) < 5) return false
                        return shouldDrawerHandleGesture(gestureState.dy)
                    },
                    onPanResponderGrant: () => {
                        lastGestureY.current = currentY.current
                        setScrollEnabled(false)
                    },
                    onPanResponderMove: (_, gestureState) => {
                        const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1]
                        const collapsedY = snapPointsInPixels[0]
                        const minY = expandedY - 50
                        const maxY = enableClose ? collapsedY + 200 : collapsedY + 50
                        const newY = Math.max(minY, Math.min(maxY, lastGestureY.current + gestureState.dy))
                        translateY.setValue(newY)
                    },
                    onPanResponderRelease: (_, gestureState) => {
                        setScrollEnabled(true)
                        const targetIndex = findClosestSnapPoint(currentY.current, gestureState.vy)

                        if (targetIndex === -1) animateToHidden()
                        else animateToSnapPoint(targetIndex)
                    },
                }), [
                snapPointsInPixels,
                translateY,
                shouldDrawerHandleGesture,
                findClosestSnapPoint,
                animateToSnapPoint,
                animateToHidden,
                enableClose
            ])

        // ==================== Backdrop Opacity ====================

        /**
         * Interpolierte Opacity für das Backdrop-Overlay.
         * Wird dunkler je weiter der Drawer expandiert ist.
         */
        const backdropAnimatedOpacity = useMemo(() => {
            if (!showBackdrop) return new Animated.Value(0)

            const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1]
            const collapsedY = snapPointsInPixels[0]

            return translateY.interpolate({
                inputRange: [expandedY, collapsedY, hiddenY],
                outputRange: [backdropOpacity, backdropOpacity * 0.3, 0],
                extrapolate: 'clamp',
            })
        }, [translateY, snapPointsInPixels, hiddenY, showBackdrop, backdropOpacity])

        // ==================== Theme ====================

        const theme = useTheme()
        const styles = useThemedStyles(createStyles)

        // ==================== Render ====================

        // Nicht rendern wenn nicht sichtbar
        if (!isVisible) return null

        return (
            <View style={StyleSheet.absoluteFill} pointerEvents='box-none'>
                {/* Optionales Backdrop-Overlay */}
                {
                    showBackdrop && (
                        <Animated.View style={[styles.backdrop, {opacity: backdropAnimatedOpacity}]}
                                       pointerEvents='none'/>
                    )
                }

                {/* Drawer-Container */}
                <Animated.View style={[
                    styles.drawer,
                    {paddingBottom: insets.bottom + 20, transform: [{translateY}]},
                    style,
                ]}>
                    {/* Header-Bereich (immer draggable) */}
                    <View {...headerPanResponder.panHandlers} style={[styles.headerArea, headerStyle]}>
                        <View style={styles.handle}/>
                        {headerContent}
                    </View>

                    {/* Content-Bereich (mit ScrollView) */}
                    <View {...contentPanResponder.panHandlers} style={[styles.contentArea, contentStyle]}>
                        <ScrollView ref={scrollViewRef}
                                    style={styles.scrollView}
                                    contentContainerStyle={styles.scrollContent}
                                    showsVerticalScrollIndicator={false}
                                    bounces={true}
                                    scrollEnabled={scrollEnabled}
                                    onScroll={handleScroll}
                                    scrollEventThrottle={16}>
                            {children}
                        </ScrollView>
                    </View>
                </Animated.View>
            </View>
        )
    }
)

Drawer.displayName = 'Drawer'

/**
 * Erstellt die Styles für die Drawer-Komponente.
 *
 * @param theme - Das aktuelle Theme-Objekt
 * @returns StyleSheet mit allen Komponenten-Styles
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /**
         * Halbtransparentes Backdrop-Overlay.
         * Wird angezeigt wenn showBackdrop aktiviert ist.
         */
        backdrop: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: theme.colors.background,
        },

        /**
         * Haupt-Container des Drawers.
         * Positioniert absolut, volle Bildschirmhöhe,
         * abgerundete obere Ecken mit Schatten.
         */
        drawer: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: SCREEN_HEIGHT,
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: 34,
            borderTopRightRadius: 34,
            shadowColor: '#000000',
            shadowOpacity: 0.15,
            shadowRadius: 20,
            shadowOffset: {width: 0, height: -8},
            elevation: 10,
        },

        /**
         * Header-Bereich mit Drag-Handle.
         * Immer per Geste verschiebbar.
         */
        headerArea: {
            paddingTop: 18,
            paddingBottom: 14,
            alignItems: 'center',
        },

        /**
         * Drag-Handle (kleiner horizontaler Balken).
         * Visueller Indikator für Draggability.
         */
        handle: {
            width: 48,
            height: 5,
            borderRadius: 2.5,
            backgroundColor: theme.colors.accentSoftBg,
            marginBottom: 8,
        },

        /**
         * Content-Bereich Container.
         * Nimmt den verbleibenden Platz ein.
         */
        contentArea: {
            flex: 1,
            overflow: 'hidden',
        },

        /**
         * ScrollView für den Inhalt.
         */
        scrollView: {
            flex: 1,
        },

        /**
         * ScrollView Content Container.
         * flexGrow: 1 sorgt dafür, dass auch kleiner
         * Content den verfügbaren Platz nutzen kann.
         */
        scrollContent: {
            flexGrow: 1,
        },
    })
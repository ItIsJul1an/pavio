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

const {height: SCREEN_HEIGHT} = Dimensions.get('window')

export type SnapPoint = number | `${number}%`

export interface DrawerProps {
    /** Snap points for drawer positions (from bottom). Can be numbers (px) or percentage strings */
    snapPoints: SnapPoint[]
    /** Initial snap point index (default: 0 = smallest/collapsed) */
    initialSnapIndex?: number
    /** Called when drawer is fully closed */
    onClose?: () => void
    /** Called when snap point changes */
    onSnapChange?: (index: number) => void
    /** Header content (always draggable) */
    headerContent?: React.ReactNode
    /** Main scrollable content */
    children?: React.ReactNode
    /** Whether the drawer is visible */
    visible?: boolean
    /** Custom styles for the drawer container */
    style?: StyleProp<ViewStyle>
    /** Custom styles for the header area */
    headerStyle?: StyleProp<ViewStyle>
    /** Custom styles for the content area */
    contentStyle?: StyleProp<ViewStyle>
    /** Enable backdrop overlay */
    showBackdrop?: boolean
    /** Backdrop opacity at fully expanded state */
    backdropOpacity?: number
    /** Animation spring tension */
    tension?: number
    /** Animation spring friction */
    friction?: number
    /** Velocity threshold to trigger snap */
    velocityThreshold?: number
    /** Distance threshold to trigger snap (as ratio of snap distance) */
    snapThreshold?: number
    /** Whether closing by swiping down is enabled */
    enableClose?: boolean
}

export interface DrawerRef {
    /** Snap to a specific index */
    snapTo: (index: number) => void
    /** Close the drawer */
    close: () => void
    /** Expand to highest snap point */
    expand: () => void
    /** Collapse to lowest snap point */
    collapse: () => void
    /** Get current snap index */
    getCurrentSnapIndex: () => number
}

const parseSnapPoint = (point: SnapPoint, screenHeight: number): number => {
    if (typeof point === 'number') return point

    const percentage = parseFloat(point) / 100

    return screenHeight * percentage
}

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

        const insets = useSafeAreaInsets()

        const scrollViewRef = useRef<ScrollView>(null)
        const isAnimatingRef = useRef<boolean>(false)
        const isClosingRef = useRef<boolean>(false)

        /* Convert snap points to pixel values (Y position from top of screen).
        * Snap points -> pixel (Y from top). VALUE-keyed memo, damit ein neues
        * Array mit gleichen Werten (z.B. inline ['60%','95%']) NICHT jedes Render
        * die Identitaet aendert und Effekte triggert. */
        const snapKey = snapPoints.join('|')
        const snapPointsInPixels = useMemo(() => {
            const heights = snapPoints.map((point) => parseSnapPoint(point, SCREEN_HEIGHT))
            heights.sort((a, b) => a - b)

            return heights.map((height) => SCREEN_HEIGHT - height)
        }, [snapKey])

        const hiddenY = SCREEN_HEIGHT + 100

        // Use ref for currentSnapIndex to avoid stale closures in PanResponder
        const currentSnapIndexRef = useRef(initialSnapIndex)
        const [currentSnapIndex, setCurrentSnapIndex] = useState(initialSnapIndex)
        const [scrollEnabled, setScrollEnabled] = useState(true)
        const [isVisible, setIsVisible] = useState(visible)

        // Refs, um in Effekten/Callbacks immer den aktuellen Wert zu lesen,
        // ohne sie in Dependency-Arrays aufnehmen zu müssen.
        const isVisibleRef = useRef(isVisible)

        useEffect(() => {
            isVisibleRef.current = isVisible
        }, [isVisible])

        useEffect(() => {
            currentSnapIndexRef.current = currentSnapIndex
        }, [currentSnapIndex])

        // Animation values - initialize based on visibility
        const translateY = useRef(new Animated.Value(hiddenY)).current
        const currentY = useRef(hiddenY)
        const lastGestureY = useRef(0)

        // Scroll state
        const scrollOffset = useRef(0)
        const isScrolledToTop = useRef(true)
        const isScrolledToBottom = useRef(false)
        const isDraggingHeader = useRef(false)

        // Aktuelle Werte fuer stabile Callbacks/Effekte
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

        // currentY mit translateY synchronisieren
        useEffect(() => {
            const id = translateY.addListener(({value}) => {
                currentY.current = value
            })
            return () => translateY.removeListener(id)
        }, [translateY])

        // --- Oeffnen: IMMER frisch resetten und hereinsliden ------------------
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

        // --- Schliessen: idempotent, ruft onClose genau EINMAL ----------------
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

        // --- Sichtbarkeit: einzige Quelle der Auf-/Zu-Animation ---------------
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

        // --- snapPoints aendern sich zur Laufzeit (z.B. in map.tsx) -----------
        // Erstes Feuern (Mount) ueberspringen, damit es NICHT mit dem
        // Oeffnen-Spring konkurriert. Danach nur bei echter Wertaenderung.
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

        const findClosestSnapPoint = useCallback((y: number, velocity: number): number => {
            const collapsedY = snapPointsInPixels[0]
            const snapIndex = currentSnapIndexRef.current

            if (Math.abs(velocity) > velocityThreshold) {
                if (velocity > 0) {
                    if (snapIndex > 0) return snapIndex - 1
                    if (enableClose) return -1

                    return 0
                } else {
                    if (snapIndex < snapPointsInPixels.length - 1) return snapIndex + 1

                    return snapPointsInPixels.length - 1
                }
            }

            let closestIndex = 0
            let minDistance = Infinity

            snapPointsInPixels.forEach((snapY, index) => {
                const distance = Math.abs(y - snapY)
                if (distance < minDistance) {
                    minDistance = distance
                    closestIndex = index
                }
            })

            if (enableClose) {
                const closeThreshold = (SCREEN_HEIGHT - collapsedY) * snapThreshold

                if (y > collapsedY + closeThreshold) return -1
            }

            return closestIndex
        }, [snapPointsInPixels, velocityThreshold, snapThreshold, enableClose])

        // Expose methods via ref
        useImperativeHandle(ref, () => ({
            snapTo: (index: number) => {
                if (index >= 0 && index < snapPointsInPixels.length) animateToSnapPoint(index)
            },
            close: animateToHidden,
            expand: () => animateToSnapPoint(snapPointsInPixels.length - 1),
            collapse: () => animateToSnapPoint(0),
            getCurrentSnapIndex: () => currentSnapIndexRef.current
        }), [animateToSnapPoint, animateToHidden, snapPointsInPixels.length])

        // Handle scroll events
        const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
            const {contentOffset, contentSize, layoutMeasurement} = event.nativeEvent
            scrollOffset.current = contentOffset.y
            isScrolledToTop.current = contentOffset.y <= 0
            isScrolledToBottom.current = contentOffset.y >= contentSize.height - layoutMeasurement.height - 1
        }, [])

        // Determine if drawer should handle the gesture
        const shouldDrawerHandleGesture = useCallback((dy: number): boolean => {
            if (isDraggingHeader.current) return true

            const isExpanded = currentSnapIndexRef.current >= snapPointsInPixels.length - 1

            // Nach unten wischen am oberen Scroll-Ende -> Drawer collapsen/schliessen
            if (dy > 0 && isScrolledToTop.current) return true

            // Nach oben wischen, solange noch nicht voll expandiert -> Drawer expandieren
            if (dy < 0 && !isExpanded) return true

            // sonst: ScrollView scrollt selbst
            return false
        }, [snapPointsInPixels.length])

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
                    const minY = expandedY - 50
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

        // PanResponder for the content area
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

        // Backdrop opacity interpolation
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

        //theme
        const theme = useTheme()
        const styles = useThemedStyles(createStyles)

        // Don't render if not visible
        if (!isVisible) return null

        return (
            <View style={StyleSheet.absoluteFill} pointerEvents='box-none'>
                {
                    showBackdrop && (
                        <Animated.View style={[styles.backdrop, {opacity: backdropAnimatedOpacity}]}
                                       pointerEvents='none'/>
                    )
                }

                <Animated.View style={[
                    styles.drawer,
                    {paddingBottom: insets.bottom + 20, transform: [{translateY}]},
                    style,
                ]}>
                    <View {...headerPanResponder.panHandlers} style={[styles.headerArea, headerStyle]}>
                        <View style={styles.handle}/>
                        {headerContent}
                    </View>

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

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        backdrop: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: theme.colors.background,
        },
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
        headerArea: {
            paddingTop: 18,
            paddingBottom: 14,
            alignItems: 'center',
        },
        handle: {
            width: 48,
            height: 5,
            borderRadius: 2.5,
            backgroundColor: theme.colors.accentSoftBg,
            marginBottom: 8,
        },
        contentArea: {
            flex: 1,
            overflow: 'hidden',
        },
        scrollView: {
            flex: 1,
        },
        scrollContent: {
            flexGrow: 1,
        },
    })
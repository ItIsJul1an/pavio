import React, {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from 'react';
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
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

export type SnapPoint = number | `${number}%`;

export interface DrawerProps {
    /** Snap points for drawer positions (from bottom). Can be numbers (px) or percentage strings */
    snapPoints: SnapPoint[];
    /** Initial snap point index (default: 0 = smallest/collapsed) */
    initialSnapIndex?: number;
    /** Called when drawer is fully closed */
    onClose?: () => void;
    /** Called when snap point changes */
    onSnapChange?: (index: number) => void;
    /** Header content (always draggable) */
    headerContent?: React.ReactNode;
    /** Main scrollable content */
    children?: React.ReactNode;
    /** Whether the drawer is visible */
    visible?: boolean;
    /** Custom styles for the drawer container */
    style?: StyleProp<ViewStyle>;
    /** Custom styles for the header area */
    headerStyle?: StyleProp<ViewStyle>;
    /** Custom styles for the content area */
    contentStyle?: StyleProp<ViewStyle>;
    /** Enable backdrop overlay */
    showBackdrop?: boolean;
    /** Backdrop opacity at fully expanded state */
    backdropOpacity?: number;
    /** Animation spring tension */
    tension?: number;
    /** Animation spring friction */
    friction?: number;
    /** Velocity threshold to trigger snap */
    velocityThreshold?: number;
    /** Distance threshold to trigger snap (as ratio of snap distance) */
    snapThreshold?: number;
    /** Whether closing by swiping down is enabled */
    enableClose?: boolean;
}

export interface DrawerRef {
    /** Snap to a specific index */
    snapTo: (index: number) => void;
    /** Close the drawer */
    close: () => void;
    /** Expand to highest snap point */
    expand: () => void;
    /** Collapse to lowest snap point */
    collapse: () => void;
    /** Get current snap index */
    getCurrentSnapIndex: () => number;
}

const parseSnapPoint = (point: SnapPoint, screenHeight: number): number => {
    if (typeof point === 'number') {
        return point;
    }
    const percentage = parseFloat(point) / 100;
    return screenHeight * percentage;
};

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
        const insets = useSafeAreaInsets();
        const scrollViewRef = useRef<ScrollView>(null);
        const isFirstRender = useRef(true);
        const isAnimating = useRef(false);

        // Convert snap points to pixel values (Y position from top of screen)
        const snapPointsInPixels = useMemo(() => {
            const heights = snapPoints.map((point) => parseSnapPoint(point, SCREEN_HEIGHT));
            heights.sort((a, b) => a - b);
            return heights.map((height) => SCREEN_HEIGHT - height);
        }, [snapPoints]);

        const hiddenY = SCREEN_HEIGHT + 100

        // Use ref for currentSnapIndex to avoid stale closures in PanResponder
        const currentSnapIndexRef = useRef(initialSnapIndex);
        const [currentSnapIndex, setCurrentSnapIndex] = useState(initialSnapIndex);
        const [scrollEnabled, setScrollEnabled] = useState(true);
        const [isVisible, setIsVisible] = useState(visible);

        // Keep ref in sync with state
        useEffect(() => {
            currentSnapIndexRef.current = currentSnapIndex;
        }, [currentSnapIndex]);

        // Animation values - initialize based on visibility
        const initialY = visible ? snapPointsInPixels[initialSnapIndex] : hiddenY;
        const translateY = useRef(new Animated.Value(initialY)).current;
        const currentY = useRef(initialY);
        const lastGestureY = useRef(0);

        // Scroll state
        const scrollOffset = useRef(0);
        const isScrolledToTop = useRef(true);
        const isScrolledToBottom = useRef(false);
        const isDraggingHeader = useRef(false);

        // Change drawer snapPoints based on rendering and snapPoint changes
        useEffect(() => {
            if (!isVisible) return

            const nextSnapIndex = Math.min(
                currentSnapIndexRef.current,
                snapPointsInPixels.length - 1
            )

            Animated.spring(translateY, {
                toValue: snapPointsInPixels[nextSnapIndex],
                useNativeDriver: true,
                tension,
                friction,
            }).start(() => {
                setCurrentSnapIndex(nextSnapIndex)
                currentSnapIndexRef.current = nextSnapIndex
                onSnapChange?.(nextSnapIndex)
            })
        }, [snapPointsInPixels, isVisible, translateY, tension, friction, onSnapChange])


        // Track translateY changes
        useEffect(() => {
            const listenerId = translateY.addListener(({value}) => {
                currentY.current = value;
            });
            return () => translateY.removeListener(listenerId);
        }, [translateY]);

        // Handle visibility changes
        useEffect(() => {
            // Skip first render - initial position is already set
            if (isFirstRender.current) {
                isFirstRender.current = false;
                setIsVisible(visible);
                if (visible) {
                    // Set the correct snap index on first render
                    setCurrentSnapIndex(initialSnapIndex);
                    currentSnapIndexRef.current = initialSnapIndex;
                }
                return;
            }

            if (visible) {
                setIsVisible(true);
                // Reset to hidden position first, then animate in
                translateY.setValue(hiddenY);

                const timeout = setTimeout(() => {
                    isAnimating.current = true;
                    Animated.spring(translateY, {
                        toValue: snapPointsInPixels[initialSnapIndex],
                        useNativeDriver: true,
                        tension,
                        friction,
                    }).start(() => {
                        isAnimating.current = false;
                        setCurrentSnapIndex(initialSnapIndex);
                        currentSnapIndexRef.current = initialSnapIndex;
                    });
                }, 10);
                return () => clearTimeout(timeout);
            } else {
                isAnimating.current = true;
                Animated.spring(translateY, {
                    toValue: hiddenY,
                    useNativeDriver: true,
                    tension,
                    friction,
                }).start(() => {
                    isAnimating.current = false;
                    setIsVisible(false);
                    onClose?.();
                });
            }
        }, [visible]);

        const animateToSnapPoint = useCallback(
            (index: number) => {
                if (index < 0 || index >= snapPointsInPixels.length) return;

                const targetY = snapPointsInPixels[index];
                isAnimating.current = true;

                Animated.spring(translateY, {
                    toValue: targetY,
                    useNativeDriver: true,
                    tension,
                    friction,
                }).start(() => {
                    isAnimating.current = false;
                    setCurrentSnapIndex(index);
                    currentSnapIndexRef.current = index;
                    onSnapChange?.(index);
                });
            },
            [snapPointsInPixels, translateY, tension, friction, onSnapChange]
        );

        const animateToHidden = useCallback(() => {
            isAnimating.current = true;
            Animated.spring(translateY, {
                toValue: hiddenY,
                useNativeDriver: true,
                tension,
                friction,
            }).start(() => {
                isAnimating.current = false;
                setIsVisible(false);
                onClose?.();
            });
        }, [translateY, hiddenY, tension, friction, onClose]);

        const findClosestSnapPoint = useCallback(
            (y: number, velocity: number): number => {
                const collapsedY = snapPointsInPixels[0]; // Smallest height = largest Y
                const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1]; // Largest height = smallest Y
                const snapIndex = currentSnapIndexRef.current;

                // Check velocity-based snapping
                if (Math.abs(velocity) > velocityThreshold) {
                    if (velocity > 0) {
                        // Swiping down (collapsing) - Y increases
                        if (snapIndex > 0) {
                            return snapIndex - 1;
                        } else if (enableClose) {
                            return -1; // Close
                        }
                        return 0;
                    } else {
                        // Swiping up (expanding) - Y decreases
                        if (snapIndex < snapPointsInPixels.length - 1) {
                            return snapIndex + 1;
                        }
                        return snapPointsInPixels.length - 1;
                    }
                }

                // Find closest snap point by distance
                let closestIndex = 0;
                let minDistance = Infinity;

                snapPointsInPixels.forEach((snapY, index) => {
                    const distance = Math.abs(y - snapY);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestIndex = index;
                    }
                });

                // Check if we should close (if dragged below collapsed snap point by threshold)
                if (enableClose) {
                    const closeThreshold = (SCREEN_HEIGHT - collapsedY) * snapThreshold;
                    if (y > collapsedY + closeThreshold) {
                        return -1;
                    }
                }

                return closestIndex;
            },
            [snapPointsInPixels, velocityThreshold, snapThreshold, enableClose]
        );

        // Expose methods via ref
        useImperativeHandle(ref, () => ({
            snapTo: (index: number) => {
                if (index >= 0 && index < snapPointsInPixels.length) {
                    animateToSnapPoint(index);
                }
            },
            close: animateToHidden,
            expand: () => animateToSnapPoint(snapPointsInPixels.length - 1),
            collapse: () => animateToSnapPoint(0),
            getCurrentSnapIndex: () => currentSnapIndexRef.current,
        }), [animateToSnapPoint, animateToHidden, snapPointsInPixels.length]);

        // Handle scroll events
        const handleScroll = useCallback(
            (event: NativeSyntheticEvent<NativeScrollEvent>) => {
                const {contentOffset, contentSize, layoutMeasurement} = event.nativeEvent;
                scrollOffset.current = contentOffset.y;
                isScrolledToTop.current = contentOffset.y <= 0;
                isScrolledToBottom.current =
                    contentOffset.y >= contentSize.height - layoutMeasurement.height - 1;
            },
            []
        );

        // Determine if drawer should handle the gesture
        const shouldDrawerHandleGesture = useCallback(
            (dy: number): boolean => {
                if (isDraggingHeader.current) {
                    return true;
                }

                // Dragging down and at top of scroll
                if (isScrolledToTop.current && dy > 0) {
                    return true;
                }

                // Dragging up and at bottom of scroll, and not fully expanded
                if (isScrolledToBottom.current && dy < 0 && currentSnapIndexRef.current < snapPointsInPixels.length - 1) {
                    return true;
                }

                return false;
            },
            [snapPointsInPixels.length]
        );

        // PanResponder for the header
        const headerPanResponder = useMemo(
            () =>
                PanResponder.create({
                    onStartShouldSetPanResponder: () => true,
                    onMoveShouldSetPanResponder: (_, gestureState) =>
                        Math.abs(gestureState.dy) > 5,
                    onPanResponderGrant: () => {
                        isDraggingHeader.current = true;
                        lastGestureY.current = currentY.current;
                        setScrollEnabled(false);
                    },
                    onPanResponderMove: (_, gestureState) => {
                        const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1];
                        const collapsedY = snapPointsInPixels[0];

                        // Allow overshoot for rubber-band effect
                        const minY = expandedY - 50;
                        const maxY = enableClose ? collapsedY + 200 : collapsedY + 50;

                        const newY = Math.max(
                            minY,
                            Math.min(maxY, lastGestureY.current + gestureState.dy)
                        );

                        translateY.setValue(newY);
                    },
                    onPanResponderRelease: (_, gestureState) => {
                        isDraggingHeader.current = false;
                        setScrollEnabled(true);

                        const targetIndex = findClosestSnapPoint(
                            currentY.current,
                            gestureState.vy
                        );

                        if (targetIndex === -1) {
                            animateToHidden();
                        } else {
                            animateToSnapPoint(targetIndex);
                        }
                    },
                }),
            [snapPointsInPixels, translateY, findClosestSnapPoint, animateToSnapPoint, animateToHidden, enableClose]
        );

        // PanResponder for the content area
        const contentPanResponder = useMemo(
            () =>
                PanResponder.create({
                    onStartShouldSetPanResponder: () => false,
                    onMoveShouldSetPanResponder: (_, gestureState) => {
                        if (Math.abs(gestureState.dy) < 5) return false;
                        return shouldDrawerHandleGesture(gestureState.dy);
                    },
                    onPanResponderGrant: () => {
                        lastGestureY.current = currentY.current;
                        setScrollEnabled(false);
                    },
                    onPanResponderMove: (_, gestureState) => {
                        const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1];
                        const collapsedY = snapPointsInPixels[0];

                        const minY = expandedY - 50;
                        const maxY = enableClose ? collapsedY + 200 : collapsedY + 50;

                        const newY = Math.max(
                            minY,
                            Math.min(maxY, lastGestureY.current + gestureState.dy)
                        );

                        translateY.setValue(newY);
                    },
                    onPanResponderRelease: (_, gestureState) => {
                        setScrollEnabled(true);

                        const targetIndex = findClosestSnapPoint(
                            currentY.current,
                            gestureState.vy
                        );

                        if (targetIndex === -1) {
                            animateToHidden();
                        } else {
                            animateToSnapPoint(targetIndex);
                        }
                    },
                }),
            [
                snapPointsInPixels,
                translateY,
                shouldDrawerHandleGesture,
                findClosestSnapPoint,
                animateToSnapPoint,
                animateToHidden,
                enableClose,
            ]
        );

        // Backdrop opacity interpolation
        const backdropAnimatedOpacity = useMemo(() => {
            if (!showBackdrop) return new Animated.Value(0);

            const expandedY = snapPointsInPixels[snapPointsInPixels.length - 1];
            const collapsedY = snapPointsInPixels[0];

            return translateY.interpolate({
                inputRange: [expandedY, collapsedY, hiddenY],
                outputRange: [backdropOpacity, backdropOpacity * 0.3, 0],
                extrapolate: 'clamp',
            });
        }, [translateY, snapPointsInPixels, hiddenY, showBackdrop, backdropOpacity]);

        // Don't render if not visible
        if (!isVisible) {
            return null;
        }

        return (
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                {/* Backdrop */}
                {showBackdrop && (
                    <Animated.View
                        style={[
                            styles.backdrop,
                            {opacity: backdropAnimatedOpacity},
                        ]}
                        pointerEvents="none"
                    />
                )}

                {/* Drawer */}
                <Animated.View
                    style={[
                        styles.drawer,
                        {
                            paddingBottom: insets.bottom + 20,
                            transform: [{translateY}],
                        },
                        style,
                    ]}
                >
                    {/* Header - Always draggable */}
                    <View {...headerPanResponder.panHandlers} style={[styles.headerArea, headerStyle]}>
                        <View style={styles.handle}/>
                        {headerContent}
                    </View>

                    {/* Content - Scrollable with drawer interaction */}
                    <View
                        {...contentPanResponder.panHandlers}
                        style={[styles.contentArea, contentStyle]}
                    >
                        <ScrollView
                            ref={scrollViewRef}
                            style={styles.scrollView}
                            contentContainerStyle={styles.scrollContent}
                            showsVerticalScrollIndicator={false}
                            bounces={true}
                            scrollEnabled={scrollEnabled}
                            onScroll={handleScroll}
                            scrollEventThrottle={16}
                        >
                            {children}
                        </ScrollView>
                    </View>
                </Animated.View>
            </View>
        );
    }
);

Drawer.displayName = 'Drawer';

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000000',
    },
    drawer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: SCREEN_HEIGHT,
        backgroundColor: '#ffffff',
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
        backgroundColor: '#e5e5e5',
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
});
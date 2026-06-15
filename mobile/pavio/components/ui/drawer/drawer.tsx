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
    Platform,
    ScrollView,
    StyleSheet,
    View,
    type GestureResponderEvent,
    type LayoutChangeEvent,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type StyleProp,
    type ViewStyle,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

export type SnapPoint = number | `${number}%`;

export interface ModernDrawerProps {
    /** Snap points for drawer positions (from bottom). Can be numbers (px) or percentage strings */
    snapPoints: SnapPoint[];
    /** Initial snap point index (default: 0 - collapsed) */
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
}

export interface ModernDrawerRef {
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

export const ModernDrawer = forwardRef<ModernDrawerRef, ModernDrawerProps>(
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
        },
        ref
    ) => {
        const insets = useSafeAreaInsets();
        const scrollViewRef = useRef<ScrollView>(null);

        // Convert snap points to pixel values (from top of screen)
        const snapPointsInPixels = useMemo(() => {
            return snapPoints
                .map((point) => SCREEN_HEIGHT - parseSnapPoint(point, SCREEN_HEIGHT))
                .sort((a, b) => b - a); // Sort descending (highest Y first = most collapsed)
        }, [snapPoints]);

        const hiddenY = SCREEN_HEIGHT + 100;
        const [currentSnapIndex, setCurrentSnapIndex] = useState(initialSnapIndex);
        const [contentHeight, setContentHeight] = useState(0);
        const [scrollEnabled, setScrollEnabled] = useState(true);

        // Animation values
        const translateY = useRef(new Animated.Value(visible ? snapPointsInPixels[initialSnapIndex] : hiddenY)).current;
        const currentY = useRef(visible ? snapPointsInPixels[initialSnapIndex] : hiddenY);
        const lastGestureY = useRef(0);

        // Scroll state
        const scrollOffset = useRef(0);
        const isScrolledToTop = useRef(true);
        const isScrolledToBottom = useRef(false);
        const isDraggingHeader = useRef(false);
        const isGestureActive = useRef(false);

        // Track translateY changes
        useEffect(() => {
            const listenerId = translateY.addListener(({value}) => {
                currentY.current = value;
            });
            return () => translateY.removeListener(listenerId);
        }, [translateY]);

        // Handle visibility changes
        useEffect(() => {
            if (visible) {
                animateToSnapPoint(initialSnapIndex);
            } else {
                animateToHidden();
            }
        }, [visible]);

        const animateToSnapPoint = useCallback(
            (index: number) => {
                const targetY = snapPointsInPixels[index];
                setCurrentSnapIndex(index);

                Animated.spring(translateY, {
                    toValue: targetY,
                    useNativeDriver: true,
                    tension,
                    friction,
                }).start(() => {
                    onSnapChange?.(index);
                });
            },
            [snapPointsInPixels, translateY, tension, friction, onSnapChange]
        );

        const animateToHidden = useCallback(() => {
            Animated.spring(translateY, {
                toValue: hiddenY,
                useNativeDriver: true,
                tension,
                friction,
            }).start(() => {
                onClose?.();
            });
        }, [translateY, hiddenY, tension, friction, onClose]);

        const findClosestSnapPoint = useCallback(
            (y: number, velocity: number): number => {
                const currentIndex = currentSnapIndex;

                // Check velocity-based snapping
                if (Math.abs(velocity) > velocityThreshold) {
                    if (velocity > 0) {
                        // Swiping down
                        if (currentIndex < snapPointsInPixels.length - 1) {
                            return currentIndex + 1;
                        } else {
                            // At lowest snap point, close the drawer
                            return -1; // Signal to close
                        }
                    } else {
                        // Swiping up
                        if (currentIndex > 0) {
                            return currentIndex - 1;
                        }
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

                // Check if we should close (if dragged below lowest snap point by threshold)
                const lowestSnapY = snapPointsInPixels[snapPointsInPixels.length - 1];
                const closeThreshold = (SCREEN_HEIGHT - lowestSnapY) * snapThreshold;

                if (y > lowestSnapY + closeThreshold) {
                    return -1; // Signal to close
                }

                return closestIndex;
            },
            [currentSnapIndex, snapPointsInPixels, velocityThreshold, snapThreshold]
        );

        // Expose methods via ref
        useImperativeHandle(ref, () => ({
            snapTo: (index: number) => {
                if (index >= 0 && index < snapPointsInPixels.length) {
                    animateToSnapPoint(index);
                }
            },
            close: animateToHidden,
            expand: () => animateToSnapPoint(0),
            collapse: () => animateToSnapPoint(snapPointsInPixels.length - 1),
            getCurrentSnapIndex: () => currentSnapIndex,
        }));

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

        const handleContentLayout = useCallback((event: LayoutChangeEvent) => {
            setContentHeight(event.nativeEvent.layout.height);
        }, []);

        // Determine if drawer should handle the gesture
        const shouldDrawerHandleGesture = useCallback(
            (dy: number): boolean => {
                // Header always handles gestures
                if (isDraggingHeader.current) {
                    return true;
                }

                // If at top of scroll and dragging down, drawer handles it
                if (isScrolledToTop.current && dy > 0) {
                    return true;
                }

                // If at bottom of scroll and dragging up, and drawer is not fully expanded
                if (isScrolledToBottom.current && dy < 0 && currentSnapIndex > 0) {
                    return true;
                }

                return false;
            },
            [currentSnapIndex]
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
                        isGestureActive.current = true;
                        lastGestureY.current = currentY.current;
                        setScrollEnabled(false);
                    },
                    onPanResponderMove: (_, gestureState) => {
                        const highestSnapY = snapPointsInPixels[0];
                        const lowestSnapY = snapPointsInPixels[snapPointsInPixels.length - 1];

                        // Allow some overshoot
                        const minY = highestSnapY - 50;
                        const maxY = lowestSnapY + 150;

                        const newY = Math.max(
                            minY,
                            Math.min(maxY, lastGestureY.current + gestureState.dy)
                        );

                        translateY.setValue(newY);
                    },
                    onPanResponderRelease: (_, gestureState) => {
                        isDraggingHeader.current = false;
                        isGestureActive.current = false;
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
            [snapPointsInPixels, translateY, findClosestSnapPoint, animateToSnapPoint, animateToHidden]
        );

        // PanResponder for the content area (handles scroll-drawer interaction)
        const contentPanResponder = useMemo(
            () =>
                PanResponder.create({
                    onStartShouldSetPanResponder: () => false,
                    onMoveShouldSetPanResponder: (_, gestureState) => {
                        if (Math.abs(gestureState.dy) < 5) return false;
                        return shouldDrawerHandleGesture(gestureState.dy);
                    },
                    onPanResponderGrant: () => {
                        isGestureActive.current = true;
                        lastGestureY.current = currentY.current;
                        setScrollEnabled(false);
                    },
                    onPanResponderMove: (_, gestureState) => {
                        const highestSnapY = snapPointsInPixels[0];
                        const lowestSnapY = snapPointsInPixels[snapPointsInPixels.length - 1];

                        const minY = highestSnapY - 50;
                        const maxY = lowestSnapY + 150;

                        const newY = Math.max(
                            minY,
                            Math.min(maxY, lastGestureY.current + gestureState.dy)
                        );

                        translateY.setValue(newY);
                    },
                    onPanResponderRelease: (_, gestureState) => {
                        isGestureActive.current = false;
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
            ]
        );

        // Backdrop opacity interpolation
        const backdropAnimatedOpacity = useMemo(() => {
            if (!showBackdrop) return new Animated.Value(0);

            const highestSnapY = snapPointsInPixels[0];
            const lowestSnapY = snapPointsInPixels[snapPointsInPixels.length - 1];

            return translateY.interpolate({
                inputRange: [highestSnapY, lowestSnapY, hiddenY],
                outputRange: [backdropOpacity, backdropOpacity * 0.3, 0],
                extrapolate: 'clamp',
            });
        }, [translateY, snapPointsInPixels, hiddenY, showBackdrop, backdropOpacity]);

        if (!visible && currentY.current >= hiddenY - 10) {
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
                            onContentSizeChange={(_, height) => setContentHeight(height)}
                        >
                            <View onLayout={handleContentLayout}>{children}</View>
                        </ScrollView>
                    </View>
                </Animated.View>
            </View>
        );
    }
);

ModernDrawer.displayName = 'ModernDrawer';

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
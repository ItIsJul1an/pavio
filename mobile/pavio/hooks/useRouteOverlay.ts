/**
 * @fileoverview Hook zur Steuerung des Routen-Overlays auf der Karte.
 *
 * Dieser Hook verwaltet die Sichtbarkeit und Animationen des Routen-Eingabe-Panels
 * und des zugehörigen Bottom-Drawers. Er koordiniert die Öffnen/Schließen-Animationen
 * beider Komponenten.
 *
 * @module hooks/useRouteOverlay
 */

import {useState, useRef, useCallback, RefObject} from 'react'
import {Animated, Keyboard} from 'react-native'
import {DrawerRef} from "../components/ui/drawer/drawer";
import {ANIMATION_CONFIG, ROUTE_PANEL_HIDDEN_OFFSET} from "../shared/constants/mapConstants";

/**
 * Rückgabewerte des useRouteOverlay Hooks.
 */
interface UseRouteOverlayReturn {
    /** Ob das Overlay aktuell sichtbar ist */
    isVisible: boolean
    /** Ob der Drawer aktuell sichtbar ist */
    drawerVisible: boolean
    /** Animierter Y-Translations-Wert für das Panel */
    panelTranslateY: Animated.Value
    /** Ref zum Drawer für imperative Steuerung */
    drawerRef: RefObject<DrawerRef | null>
    /** Öffnet das Overlay mit Animation */
    openOverlay: () => void
    /** Schließt das Overlay mit Animation */
    closeOverlay: () => void
    /** Callback wenn der Drawer geschlossen wird */
    handleDrawerClose: () => void
}

/**
 * Verwaltet das Routen-Overlay (Panel + Drawer) auf dem Kartenscreen.
 *
 * Dieser Hook koordiniert zwei zusammengehörige UI-Elemente:
 * 1. **Route Input Panel**: Das obere Panel mit Start/Ziel-Eingabe
 * 2. **Bottom Drawer**: Der untere Drawer mit Vorschlägen und Routendetails
 *
 * Die Animation verwendet React Native Animated mit Spring-Physik
 * für natürliche Bewegungen. Das Panel gleitet von oben herein,
 * während der Drawer von unten erscheint.
 *
 * @returns Hook-State und -Funktionen
 *
 * @example
 * ```tsx
 * const {
 *   isVisible,
 *   drawerVisible,
 *   panelTranslateY,
 *   drawerRef,
 *   openOverlay,
 *   closeOverlay,
 *   handleDrawerClose,
 * } = useRouteOverlay()
 *
 * // In JSX
 * <Pressable onPress={openOverlay}>
 *   <Text>Route planen</Text>
 * </Pressable>
 *
 * {isVisible && (
 *   <Animated.View style={{ transform: [{ translateY: panelTranslateY }] }}>
 *     <RouteInputPanel onClose={closeOverlay} />
 *   </Animated.View>
 * )}
 *
 * <Drawer
 *   ref={drawerRef}
 *   visible={drawerVisible}
 *   onClose={handleDrawerClose}
 * >
 *   <RouteDetails />
 * </Drawer>
 * ```
 */
const useRouteOverlay = (): UseRouteOverlayReturn => {

    /** Sichtbarkeits-State für das gesamte Overlay */
    const [isVisible, setIsVisible] = useState(false)

    /** Sichtbarkeits-State speziell für den Drawer */
    const [drawerVisible, setDrawerVisible] = useState(false)

    /** Ref zum Drawer für imperative Steuerung (close, snapTo, etc.) */
    const drawerRef = useRef<DrawerRef>(null)

    /**
     * Animierter Y-Wert für das Panel.
     * Startwert: Außerhalb des Bildschirms (negativ)
     */
    const panelTranslateY = useRef(
        new Animated.Value(-ROUTE_PANEL_HIDDEN_OFFSET)
    ).current

    /**
     * Öffnet das Overlay mit Animation.
     *
     * Workflow:
     * 1. Setzt beide Sichtbarkeits-States auf true
     * 2. Setzt Panel-Position auf versteckt (für Animation)
     * 3. Animiert Panel in den sichtbaren Bereich
     */
    const openOverlay = useCallback(() => {
        setIsVisible(true)
        setDrawerVisible(true)
        panelTranslateY.setValue(-ROUTE_PANEL_HIDDEN_OFFSET)

        // RequestAnimationFrame für sauberen Animationsstart
        requestAnimationFrame(() => {
            Animated.spring(panelTranslateY, {
                toValue: 0,
                useNativeDriver: true,
                ...ANIMATION_CONFIG,
            }).start()
        })
    }, [panelTranslateY])

    /**
     * Schließt das Overlay mit Animation.
     *
     * Workflow:
     * 1. Schließt die Tastatur
     * 2. Animiert Panel aus dem sichtbaren Bereich
     * 3. Setzt isVisible auf false nach Animation
     * 4. Schließt den Drawer imperativ
     */
    const closeOverlay = useCallback(() => {
        Keyboard.dismiss()

        Animated.spring(panelTranslateY, {
            toValue: -ROUTE_PANEL_HIDDEN_OFFSET,
            useNativeDriver: true,
            ...ANIMATION_CONFIG,
        }).start(() => {
            setIsVisible(false)
        })

        drawerRef.current?.close()
    }, [panelTranslateY])

    /**
     * Callback für Drawer-Schließen.
     * Wird aufgerufen wenn der Drawer durch Geste geschlossen wird.
     */
    const handleDrawerClose = useCallback(() => {
        setDrawerVisible(false)
    }, [])

    return {
        isVisible,
        drawerVisible,
        panelTranslateY,
        drawerRef,
        openOverlay,
        closeOverlay,
        handleDrawerClose,
    }
}

export default useRouteOverlay
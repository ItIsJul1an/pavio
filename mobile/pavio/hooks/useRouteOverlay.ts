import {useState, useRef, useCallback, RefObject} from 'react'
import {Animated, Keyboard} from 'react-native'
import {ModernDrawerRef} from "../components/ui/drawer/drawer";
import {ANIMATION_CONFIG, ROUTE_PANEL_HIDDEN_OFFSET} from "../shared/constants/mapConstants";


interface UseRouteOverlayReturn {
    isVisible: boolean
    drawerVisible: boolean
    panelTranslateY: Animated.Value
    drawerRef: RefObject<ModernDrawerRef | null>
    openOverlay: () => void
    closeOverlay: () => void
    handleDrawerClose: () => void
}

const useRouteOverlay = (): UseRouteOverlayReturn => {

    const [isVisible, setIsVisible] = useState(false)
    const [drawerVisible, setDrawerVisible] = useState(false)
    const drawerRef = useRef<ModernDrawerRef>(null)
    const panelTranslateY = useRef(
        new Animated.Value(-ROUTE_PANEL_HIDDEN_OFFSET)
    ).current

    const openOverlay = useCallback(() => {
        setIsVisible(true)
        setDrawerVisible(true)
        panelTranslateY.setValue(-ROUTE_PANEL_HIDDEN_OFFSET)

        requestAnimationFrame(() => {
            Animated.spring(panelTranslateY, {
                toValue: 0,
                useNativeDriver: true,
                ...ANIMATION_CONFIG,
            }).start()
        })
    }, [panelTranslateY])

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
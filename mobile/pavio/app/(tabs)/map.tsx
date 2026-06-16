import React, {useRef, useEffect, useMemo} from 'react'
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Platform,
} from 'react-native'
import {StatusBar} from 'expo-status-bar'
import {useNavigation} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import MapView, {
    Marker,
    Polygon,
    Polyline,
    PROVIDER_GOOGLE,
    PROVIDER_DEFAULT,
} from 'react-native-maps'
import {Search} from 'lucide-react-native'
import {Drawer, SnapPoint} from '../../components/ui/drawer/drawer'
import useRouteOverlay from '../../hooks/useRouteOverlay'
import usePlacesSearch from '../../hooks/usePlaceSearch'
import {
    CLOSED_AREA_POLYGON,
    CLOSURE_TYPE_COLORS,
    INITIAL_REGION,
    MOCK_CLOSURES
} from '../../shared/constants/mapConstants'
import {RouteInputPanel} from '../../components/form/map/routeInputPanel'
import {DestinationsDrawerContent} from '../../components/form/map/destinationsDrawerContent'
import {RouteHazardDrawerContent} from "../../components/form/map/routeHazardDrawerContent";
import {RouteSummaryDrawerContent} from "../../components/form/map/routeSummaryDrawerContent";
import {AnimatedDrawerContentSwitcher} from "../../components/form/map/animatedDrawerContentSwitcher";

const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT

const MapScreen = () => {

    const navigation = useNavigation()
    const insets = useSafeAreaInsets()
    const mapRef = useRef<MapView | null>(null)

    // Custom hooks for clean separation of concerns
    const routeOverlay = useRouteOverlay()

    const placesSearch = usePlacesSearch({mapRef})

    const activeDrawerKey = useMemo(() => {
        if (!placesSearch.route) return 'destinations'

        if ((placesSearch.route.affectedClosures?.length ?? 0) > 0) {
            return 'routeHazard'
        }

        return 'routeSummary'
    }, [placesSearch.route])

    const drawerSnapPoints = useMemo<SnapPoint[]>(() => {
        if (activeDrawerKey === 'routeHazard') return ['48%', '72%', '95%']
        if (activeDrawerKey === 'routeSummary') return ['30%', '48%', '72%']

        return ['20%', '45%', '95%']
    }, [activeDrawerKey])

    // Hide/Show Tab Bar based on route overlay visibility
    useEffect(() => {
        navigation.setOptions({
            tabBarStyle: routeOverlay.isVisible ? {display: 'none'} : undefined,
        })
    }, [routeOverlay.isVisible, navigation])

    // Combined handler for opening overlay
    const handleOpenOverlay = () => {
        placesSearch.clearSuggestions()
        routeOverlay.openOverlay()
    }

    // Combined handler for closing overlay
    const handleCloseOverlay = () => {
        placesSearch.clearSuggestions()
        placesSearch.clearRoute()
        routeOverlay.closeOverlay()
    }

    // Handler for selecting quick destination
    const handleSelectQuickDestination = (place: Parameters<typeof placesSearch.selectQuickDestination>[0]) => {
        placesSearch.selectQuickDestination(place)
    }

    const handleStartNavigation = () => {
        console.log('[Navigation] Start navigation')
    }

    const handleStartAlternativeNavigation = () => {
        console.log('[Navigation] Start alternative navigation')
    }

    const handleSaveRoute = () => {
        console.log('[Route] Save route')
    }

    const renderDrawerContent = () => {
        if (placesSearch.route && activeDrawerKey === 'routeHazard') {
            return (
                <RouteHazardDrawerContent
                    route={placesSearch.route}
                    onStartAlternativeNavigation={handleStartAlternativeNavigation}
                    onSaveRoute={handleSaveRoute}
                />
            )
        }

        if (placesSearch.route && activeDrawerKey === 'routeSummary') {
            return (
                <RouteSummaryDrawerContent
                    route={placesSearch.route}
                    onStartNavigation={handleStartNavigation}
                    onSaveRoute={handleSaveRoute}
                />
            )
        }

        return (
            <DestinationsDrawerContent onSelectDestination={handleSelectQuickDestination}/>
        )
    }

    return (
        <View style={styles.container}>
            <StatusBar style='dark' translucent backgroundColor='transparent'/>

            {/* Map */}
            <MapView ref={mapRef}
                     style={styles.map}
                     provider={PROVIDER}
                     initialRegion={INITIAL_REGION}
                     showsUserLocation
                     showsMyLocationButton>
                {/* Closure Markers */}
                {
                    MOCK_CLOSURES.map((closure) => (
                        <Marker
                            key={closure.id}
                            coordinate={closure.coordinate}
                            title={closure.title}
                            description={closure.description}
                            pinColor={CLOSURE_TYPE_COLORS[closure.type]}
                            tracksViewChanges={false}
                        />
                    ))
                }

                {/* Selected Start Marker (when not using current location) */}
                {
                    placesSearch.selectedStart && !placesSearch.isUsingCurrentLocation && (
                        <Marker coordinate={placesSearch.selectedStart.coordinate}
                                title={placesSearch.selectedStart.label}
                                description="Startpunkt"
                                pinColor='#2563eb'/>
                    )
                }

                {/* Selected Destination Marker */}
                {
                    placesSearch.selectedDestination && (
                        <Marker coordinate={placesSearch.selectedDestination.coordinate}
                                title={placesSearch.selectedDestination.label}
                                description={placesSearch.selectedDestination.subtitle}
                                pinColor='#111111'/>
                    )
                }

                {/* Route Polyline */}
                {
                    placesSearch.route && (
                        <Polyline
                            coordinates={placesSearch.route.coordinates}
                            strokeColor={placesSearch.route.isBlocked ? '#ef4444' : '#22c55e'}
                            strokeWidth={5}
                            lineDashPattern={[0]}
                        />
                    )
                }

                {/* Closed Area Polygon */}
                <Polygon coordinates={CLOSED_AREA_POLYGON}
                         fillColor='rgba(220, 38, 38, 0.2)'
                         strokeColor='#dc2626'
                         strokeWidth={2}/>
            </MapView>

            {/* Search Bar (collapsed state) */}
            {
                !routeOverlay.isVisible && (
                    <SearchBar topOffset={insets.top + 12}
                               label={placesSearch.selectedDestination?.label}
                               onPress={handleOpenOverlay}/>
                )
            }

            {/* Route Overlay (expanded state) */}
            {
                routeOverlay.isVisible && (
                    <View style={StyleSheet.absoluteFill} pointerEvents='box-none'>
                        <RouteInputPanel translateY={routeOverlay.panelTranslateY}
                                         paddingTop={insets.top + 12}
                                         startValue={placesSearch.startValue}
                                         destinationValue={placesSearch.destinationValue}
                                         activeInput={placesSearch.activeInput}
                                         suggestions={placesSearch.suggestions}
                                         isLoading={placesSearch.isLoading}
                                         isUsingCurrentLocation={placesSearch.isUsingCurrentLocation}
                                         isSearchingRoute={placesSearch.isSearchingRoute}
                                         route={placesSearch.route}
                                         selectedStart={placesSearch.selectedStart}
                                         selectedDestination={placesSearch.selectedDestination}
                                         onStartChange={placesSearch.setStartValue}
                                         onDestinationChange={placesSearch.setDestinationValue}
                                         onInputFocus={placesSearch.setActiveInput}
                                         onInputBlur={placesSearch.blurInput}
                                         onSuggestionSelect={placesSearch.selectPrediction}
                                         onUseCurrentLocation={placesSearch.useCurrentLocation}
                                         onClearStart={placesSearch.clearStart}
                                         onClearDestination={placesSearch.clearDestination}
                                         onClose={handleCloseOverlay}/>

                        <Drawer ref={routeOverlay.drawerRef}
                                snapPoints={drawerSnapPoints}
                                initialSnapIndex={0}
                                visible={routeOverlay.drawerVisible}
                                onClose={routeOverlay.handleDrawerClose}
                                showBackdrop={false}
                                enableClose={false}
                                style={styles.drawer}>

                            <AnimatedDrawerContentSwitcher activeKey={activeDrawerKey}>
                                {
                                    renderDrawerContent()
                                }
                            </AnimatedDrawerContentSwitcher>
                        </Drawer>
                    </View>
                )
            }
        </View>
    )
}

// Sub-component for Search Bar
interface SearchBarProps {
    topOffset: number
    label?: string
    onPress: () => void
}

const SearchBar: React.FC<SearchBarProps> = ({topOffset, label, onPress}) => (
    <Pressable style={[styles.searchBar, {top: topOffset}]} onPress={onPress}>
        <Search size={22} color='#9ca3af'/>
        <Text style={styles.searchBarText} numberOfLines={1}>
            {label ?? 'Ort, Straße oder Route prüfen'}
        </Text>
    </Pressable>
)

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    searchBar: {
        position: 'absolute',
        left: 16,
        right: 16,
        height: 52,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 12,
        shadowColor: '#000000',
        shadowOpacity: 0.1,
        shadowRadius: 12,
        shadowOffset: {width: 0, height: 4},
        elevation: 6,
    },
    searchBarText: {
        flex: 1,
        fontSize: 15,
        color: '#6b7280',
    },
    drawer: {
        zIndex: 20,
    },
})

export default MapScreen
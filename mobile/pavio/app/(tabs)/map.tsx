import React, {useRef, useEffect, useMemo, useState, useCallback} from 'react'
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
import ClusteredMapView from 'react-native-map-clustering'
import {
    Marker,
    Polygon,
    Polyline,
    PROVIDER_GOOGLE,
    PROVIDER_DEFAULT,
} from 'react-native-maps'
import type MapView from 'react-native-maps'
import {Crosshair, Search} from 'lucide-react-native'
import {Drawer, SnapPoint} from '../../components/ui/drawer/drawer'
import useRouteOverlay from '../../hooks/useRouteOverlay'
import usePlacesSearch from '../../hooks/usePlaceSearch'
import {
    CLOSED_AREA_POLYGON,
    INITIAL_REGION,
    MOCK_CLOSURES
} from '../../shared/constants/mapConstants'
import {RouteInputPanel} from '../../components/form/map/routeInputPanel'
import {DestinationsDrawerContent} from '../../components/form/map/destinationsDrawerContent'
import {RouteHazardDrawerContent} from "../../components/form/map/routeHazardDrawerContent"
import {RouteSummaryDrawerContent} from "../../components/form/map/routeSummaryDrawerContent"
import {AnimatedDrawerContentSwitcher} from "../../components/form/map/animatedDrawerContentSwitcher"
import {Closure} from "../../shared/types/closure"
import {ClosureMarker} from "../../components/ui/map/marker/closureMarker"
import {ClusterMarker} from "../../components/ui/map/marker/clusterMarker"

import {useUserLocation} from '../../hooks/useUserLocation'
import LocationPermissionModal from '../../components/ui/modal/LocationPermissionModal'
import {subscribeToClosures} from '../../lib/collections/closures'
import {useTheme, useThemedStyles} from "../../shared/theme/themeProvider";
import {AppText} from "../../components/form/appText";
import {darkMapStyle} from '../../shared/theme/darkMapStyle'
import {RouteInfo} from "../../shared/types/routeInfo";
import {Theme} from "../../shared/theme/types";
import {useRouteNotifications} from "../../hooks/useRouteClosureNotification";
import {showInAppNotification} from "../../lib/notifications";
import {ClosureDoc, UserRouteDoc} from '../../shared/utils/routeClosureCheck'

import {auth, db} from "../../lib/firebase"
import {collection, getDocs, query, where} from "firebase/firestore";
import NotificationModal from "../../components/ui/banner/notificationBanner";
import {googlePlacesService} from "../../lib/googlePlacesService";
import {getClosuresAffectingRoute} from "../../shared/utils/routeHazards";
import {useFocusEffect} from "@react-navigation/native";
import {
    addUserRouteHistoryEntry,
    getUserRouteHistory,
    UserRouteHistoryEntry
} from "../../lib/collections/user_route_history";
import {PlaceSuggestion} from "../../shared/types/placesSearch";

// Radius für "in der Nähe" in Metern
const NEARBY_RADIUS_METERS = 2_000

// Haversine Distanzberechnung
const getDistanceFromLatLonInMeters = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number => {
    const R = 6371000 // Erdradius in Metern
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT

const MINIMAL_MAP_STYLE_LIGHT = [
    {featureType: 'poi', elementType: 'labels', stylers: [{visibility: 'off'}]},
    {featureType: 'poi.business', stylers: [{visibility: 'off'}]},
    {featureType: 'poi.park', elementType: 'labels', stylers: [{visibility: 'off'}]},
    {featureType: 'transit', elementType: 'labels.icon', stylers: [{visibility: 'off'}]},
    {featureType: 'road', elementType: 'labels.icon', stylers: [{visibility: 'off'}]},
    {featureType: 'administrative.land_parcel', stylers: [{visibility: 'off'}]},
    {featureType: 'administrative.neighborhood', stylers: [{visibility: 'off'}]},
]

const MINIMAL_MAP_STYLE_DARK = [
    ...MINIMAL_MAP_STYLE_LIGHT,
    {elementType: 'geometry', stylers: [{color: '#1d1f27'}]},
    {elementType: 'labels.text.fill', stylers: [{color: '#8a8fa3'}]},
    {elementType: 'labels.text.stroke', stylers: [{color: '#1d1f27'}]},
    {featureType: 'road', elementType: 'geometry', stylers: [{color: '#2c2f3a'}]},
    {featureType: 'road.highway', elementType: 'geometry', stylers: [{color: '#3a3d4a'}]},
    {featureType: 'water', elementType: 'geometry', stylers: [{color: '#0e1116'}]},
    {featureType: 'administrative', elementType: 'geometry', stylers: [{color: '#3a3d4a'}]},
]

const MapScreen = () => {

    const navigation = useNavigation()
    const insets = useSafeAreaInsets()
    const mapRef = useRef<MapView | null>(null)

    const [selectedClosure, setSelectedClosure] = useState<Closure | null>(null)
    const [closures, setClosures] = useState<Closure[]>([])
    const [recentDestinations, setRecentDestinations] = useState<UserRouteHistoryEntry[]>([])

    const [displayedAlternativeRoute, setDisplayedAlternativeRoute] = useState<
        { latitude: number; longitude: number }[] | null
    >(null)

    type RouteNotification = {
        routeId: string
        title: string
        body: string
        preview?: { label: string; coordinates: { latitude: number; longitude: number }[] } | null
        isBlocked?: boolean
    }

    const [notificationQueue, setNotificationQueue] = useState<RouteNotification[]>([])
    const activeNotification = notificationQueue[0] ?? null

    const {region: userRegion, permissionDenied, loading: locationLoading, retryPermission} = useUserLocation()

    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const loadRouteHistory = useCallback(async () => {
        const userId = auth.currentUser?.uid

        if (!userId) return

        const history = await getUserRouteHistory(userId)
        setRecentDestinations(history)
    }, [])

    const handleRouteResolved = useCallback(async (destination: PlaceSuggestion) => {
        const userId = auth.currentUser?.uid

        if (!userId) return

        const nextHistory = await addUserRouteHistoryEntry(userId, destination)
        setRecentDestinations(nextHistory)
    }, [])

    useEffect(() => {
        loadRouteHistory()
    }, [loadRouteHistory])

    const visibleClosures = useMemo(() => {
        const now = new Date()

        return closures.filter((closure) => {
            return !(closure.endDate && closure.endDate < now);
        })
    }, [closures])

    // Closures in der Nähe des aktuellen Standorts
    const nearbyClosures = useMemo(() => {
        if (!userRegion) return []

        return visibleClosures.filter((closure) => {
            const distance = getDistanceFromLatLonInMeters(
                userRegion.latitude,
                userRegion.longitude,
                closure.latitude,
                closure.longitude
            )

            return distance <= NEARBY_RADIUS_METERS
        })
    }, [visibleClosures, userRegion])

    // Custom hooks for clean separation of concerns
    const routeOverlay = useRouteOverlay()

    const placesSearch = usePlacesSearch({
        mapRef,
        closures: visibleClosures,
        onRouteResolved: handleRouteResolved,
    })

    /**
     * CHECK FOR CLOSURES ON USER ROUTE -------------------------------------------------------------------------------
     */
    useEffect(() => {
        return subscribeToClosures(
            setClosures,
            (error) => {
                console.error('[Closures] Fehler beim Laden der Sperren:', error)
            },
        )
    }, [])

    // gespeicherte Routen des Users laden
    const [myRoutes, setMyRoutes] = useState<(UserRouteDoc & { id: string })[]>([])

    useFocusEffect(
        useCallback(() => {
            async function loadMyRoutes() {
                const userId = auth.currentUser?.uid
                if (!userId) return

                const routesSnap = await getDocs(
                    query(collection(db, 'user_routes'), where('userId', '==', userId))
                )
                setMyRoutes(
                    routesSnap.docs.map((d) => ({id: d.id, ...(d.data() as UserRouteDoc)}))
                )
            }

            loadMyRoutes()
        }, [])
    )


// Adapter: Closure (App-Typ) -> ClosureDoc (für den Geo-Check)
    function toClosureDoc(closure: Closure): ClosureDoc {
        return {
            latitude: closure.latitude,
            longitude: closure.longitude,
            geometryType: closure.geometryType === 'polygon' ? 'polygon' : undefined,
            coordinates: closure.polygon?.map((p) => ({
                latitude: p.latitude,
                longitude: p.longitude
            })),
            source: closure.source,
            alternativeRoute: closure.alternativeRoute
                ? {
                    coordinates: closure.alternativeRoute.coordinates,
                    description: closure.alternativeRoute.description,
                }
                : undefined,
        }
    }

    // find alternative route

    async function findAlternativeRoute(route: UserRouteDoc & { id: string }) {
        if (!route.origin || !route.destination) return

        const alternatives = await googlePlacesService.getDirectionsAlternatives(
            {latitude: route.origin.latitude, longitude: route.origin.longitude},
            {latitude: route.destination.latitude, longitude: route.destination.longitude}
        )

        if (alternatives.length === 0) {
            setNotificationQueue((queue) =>
                queue.map((item) =>
                    item.routeId === route.id
                        ? {...item, preview: {label: 'Keine Umfahrung verfügbar', coordinates: []}}
                        : item
                )
            )
            return
        }

        // Routen nach Anzahl betroffener Sperren bewerten, am wenigsten betroffene zuerst
        const ranked = alternatives
            .map((alt) => ({
                alt,
                affectedCount: getClosuresAffectingRoute(alt.coordinates, visibleClosures).length,
            }))
            .sort((a, b) => a.affectedCount - b.affectedCount)

        const best = ranked[0]
        const isFree = best.affectedCount === 0

        setNotificationQueue((queue) =>
            queue.map((item) =>
                item.routeId === route.id
                    ? {
                        ...item,
                        preview: {
                            label: isFree
                                ? `Umfahrung (${best.alt.duration})`
                                : `Schnellste Route (${best.alt.duration})`,
                            coordinates: best.alt.coordinates,
                        },
                        isBlocked: !isFree,
                    }
                    : item
            )
        )
    }


    const closureDocsForCheck = useMemo(() => {
        return visibleClosures.map(toClosureDoc)
    }, [visibleClosures])

    useRouteNotifications({
        routes: myRoutes,
        closures: closureDocsForCheck,
        onNotify: (route, closure, title, body) => {
            if (closure.alternativeRoute?.coordinates?.length) {
                setNotificationQueue((queue) => [
                    ...queue,
                    {
                        routeId: route.id,
                        title,
                        body,
                        preview: {
                            label: closure.alternativeRoute!.description ?? 'Umfahrung verfügbar',
                            coordinates: closure.alternativeRoute!.coordinates
                        },
                    },
                ])
            } else {
                setNotificationQueue((queue) => [
                    ...queue,
                    {
                        routeId: route.id,
                        title,
                        body,
                        preview: null
                    }
                ])
                findAlternativeRoute(route)
            }
        },
    })

    const activeDrawerKey = useMemo(() => {
        if (!placesSearch.route) return 'destinations'

        if ((placesSearch.route.affectedClosures?.length ?? 0) > 0) {
            return 'routeHazard'
        }

        return 'routeSummary'
    }, [placesSearch.route])

    const drawerSnapPoints = useMemo<SnapPoint[]>(() => {
        if (activeDrawerKey === 'routeHazard' || activeDrawerKey === 'routeSummary') return ['10%', '45%', '95%']

        return ['20%', '45%', '95%']
    }, [activeDrawerKey])

    // Hide/Show Tab Bar based on route overlay visibility
    useEffect(() => {
        navigation.setOptions({
            tabBarStyle: routeOverlay.isVisible
                ? {display: 'none'}
                : {
                    backgroundColor: theme.colors.surface,
                    borderTopColor: theme.colors.border,
                },
        })
    }, [routeOverlay.isVisible, navigation, theme])

    // permission
    useEffect(() => {
        if (!locationLoading) {
            mapRef.current?.animateToRegion(userRegion, 500)
        }
    }, [locationLoading, userRegion])

    useEffect(() => {
        if (displayedAlternativeRoute && displayedAlternativeRoute.length > 0) {
            mapRef.current?.fitToCoordinates(displayedAlternativeRoute, {
                edgePadding: {top: 200, right: 50, bottom: 200, left: 50},
                animated: true,
            })
        }
    }, [displayedAlternativeRoute])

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

    const handleClosurePress = useCallback((closure: Closure) => {
        setSelectedClosure(closure)
    }, [])

    // Handler to center map on user location
    const handleCenterOnUser = useCallback(() => {
        if (userRegion)
            mapRef.current?.animateToRegion(userRegion, 500)

    }, [userRegion])

    // Custom cluster render function
    const renderCluster = useCallback((cluster: any) => {
        const {id, geometry, properties} = cluster
        const {point_count: pointCount} = properties

        return (
            <ClusterMarker
                key={`cluster-${id}`}
                coordinate={{
                    latitude: geometry.coordinates[1],
                    longitude: geometry.coordinates[0],
                }}
                pointCount={pointCount}
                onPress={() => {
                    // Zoom in auf den Cluster
                    const region = {
                        latitude: geometry.coordinates[1],
                        longitude: geometry.coordinates[0],
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }
                    mapRef.current?.animateToRegion(region, 300)
                }}
            />
        )
    }, [])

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
            <DestinationsDrawerContent recentDestinations={recentDestinations}
                                       onSelectDestination={handleSelectQuickDestination}/>
        )
    }


    return (
        <View style={styles.container}>
            <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} translucent backgroundColor='transparent'/>

            {/* Clustered Map */}
            <ClusteredMapView ref={mapRef}
                              style={styles.map}
                              provider={PROVIDER}
                              customMapStyle={theme.mode === 'dark' ? MINIMAL_MAP_STYLE_DARK : MINIMAL_MAP_STYLE_LIGHT}
                              initialRegion={INITIAL_REGION}
                              showsUserLocation
                              showsMyLocationButton={false}
                              showsCompass={false}
                              showsScale={false}
                              showsBuildings={false}
                              showsTraffic={false}
                              showsIndoors={false}
                              showsIndoorLevelPicker={false}
                              showsPointsOfInterest={false}
                              toolbarEnabled={false}
                              loadingEnabled={false}
                // Clustering-Optionen
                              clusterColor="#0D0221"
                              clusterTextColor="#ffffff"
                              clusterFontFamily="System"
                              radius={13}
                              maxZoom={20}
                              minZoom={1}
                              minPoints={2}
                              extent={512}
                              nodeSize={64}
                              renderCluster={renderCluster}
                              animationEnabled={true}
                              preserveClusterPressBehavior={false}>
                {/* Closure Markers */}
                {
                    visibleClosures.map((closure) => (
                        <ClosureMarker key={closure.id}
                                       closure={closure}
                                       coordinate={{latitude: closure.latitude, longitude: closure.longitude}}
                                       isSelected={selectedClosure?.id === closure.id}
                                       onPress={handleClosurePress}/>
                    ))
                }

                {/* Closure Lines */}
                {
                    visibleClosures
                        .filter((closure) => closure.geometryType === 'line' && (closure.coordinates?.length ?? 0) > 1)
                        .map((closure) => (
                            <Polyline
                                key={`closure-line-${closure.id}`}
                                coordinates={closure.coordinates!}
                                strokeColor='#dc2626'
                                strokeWidth={5}
                                lineDashPattern={[8, 6]}
                            />
                        ))
                }

                {/* Closure Polygons */}
                {
                    visibleClosures
                        .filter((closure) => closure.geometryType === 'polygon' && (closure.polygon?.length ?? 0) > 2)
                        .map((closure) => (
                            <Polygon
                                key={`closure-polygon-${closure.id}`}
                                coordinates={closure.polygon!}
                                fillColor='rgba(220, 38, 38, 0.22)'
                                strokeColor='#dc2626'
                                strokeWidth={2}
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
                            strokeColor={placesSearch.route.isBlocked ? theme.colors.error : theme.colors.success}
                            strokeWidth={5}
                            lineDashPattern={[0]}
                        />
                    )
                }

                {/* Angezeigte Alternativroute (aus Notification "Alternative ansehen") */}
                {
                    displayedAlternativeRoute && displayedAlternativeRoute.length > 0 && (
                        <Polyline
                            coordinates={displayedAlternativeRoute}
                            strokeColor={theme.colors.success}
                            strokeWidth={5}
                            lineDashPattern={[4, 4]}
                        />
                    )
                }
            </ClusteredMapView>

            {/* Nearby Closures Badge */}
            {
                !routeOverlay.isVisible && nearbyClosures.length > 0 && (
                    <Pressable style={[styles.nearbyBadge, {top: insets.top + 76}]}>
                        <View style={styles.nearbyDot}/>
                        <Text style={styles.nearbyText}>
                            {nearbyClosures.length} in Nähe
                        </Text>
                    </Pressable>
                )
            }

            {/* Center on User Location Button */}
            {
                !routeOverlay.isVisible && (
                    <Pressable style={[styles.centerButton, {backgroundColor: theme.colors.surface}]}
                               onPress={handleCenterOnUser}>
                        <Crosshair size={22} color='#2563eb' strokeWidth={2}/>
                    </Pressable>
                )
            }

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
                                visible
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

            {/* Sperren-Detail-Drawer (beim Antippen eines Sperren-Markers) */}
            {
                selectedClosure && !routeOverlay.isVisible && (
                    <Drawer snapPoints={['45%', '90%']}
                            initialSnapIndex={0}
                            visible
                            onClose={() => setSelectedClosure(null)}
                            showBackdrop
                            enableClose>
                        <AnimatedDrawerContentSwitcher activeKey={selectedClosure?.id ?? 'empty'}>
                            <RouteHazardDrawerContent
                                route={{affectedClosures: [selectedClosure]} as unknown as RouteInfo}
                            />
                        </AnimatedDrawerContentSwitcher>
                    </Drawer>
                )
            }

            {/* Blocking modal when location permission is denied - app requires location to function */}
            <LocationPermissionModal visible={permissionDenied} onRetry={retryPermission}/>

            <NotificationModal
                visible={!!activeNotification}
                title={activeNotification?.title ?? ''}
                body={activeNotification?.body ?? ''}
                preview={activeNotification?.preview}
                isBlocked={activeNotification?.isBlocked}
                onConfirm={() => {
                    if (activeNotification?.preview?.coordinates?.length) {
                        setDisplayedAlternativeRoute(activeNotification.preview.coordinates)
                    }
                    setNotificationQueue((q) => q.slice(1))
                }}
                onDismiss={() => setNotificationQueue((q) => q.slice(1))}
            />
        </View>
    )
}

// Sub-component for Search Bar
interface SearchBarProps {
    topOffset: number
    label?: string
    onPress: () => void
}

const SearchBar: React.FC<SearchBarProps> = ({topOffset, label, onPress}) => {

    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Pressable style={[
            styles.searchBar,
            {top: topOffset, backgroundColor: theme.colors.surface},
        ]} onPress={onPress}>
            <Search size={22} color={theme.colors.iconMuted}/>
            <AppText
                variant="body"
                color={theme.colors.textSecondary}
                style={styles.searchBarText}
                numberOfLines={1}
            >
                {label ?? 'Ort, Straße oder Route prüfen'}
            </AppText>
        </Pressable>)

}


const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {flex: 1},
        map: {flex: 1},

        nearbyBadge: {
            position: 'absolute',
            left: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: theme.colors.background,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 20,
            shadowColor: '#000000',
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: {width: 0, height: 2},
            elevation: 4,
        },
        nearbyDot: {
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: theme.colors.error,
        },
        nearbyText: {
            fontSize: 14,
            fontWeight: '700',
            color: theme.colors.text,
        },
        centerButton: {
            position: 'absolute',
            right: 20,
            bottom: 25,
            width: 48,
            height: 48,
            borderRadius: 24,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000000',
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: {width: 0, height: 2},
            elevation: 4,
        },
        searchBar: {
            position: 'absolute',
            left: 16,
            right: 16,
            height: 52,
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
        searchBarText: {flex: 1, fontSize: 15},
        drawer: {zIndex: 20},
    })

export default MapScreen
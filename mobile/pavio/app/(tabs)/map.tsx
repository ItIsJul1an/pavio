/**
 * @fileoverview Hauptkarten-Screen mit Sperrenanzeige und Routenplanung
 *
 * Der zentrale Screen der Pavio App, der eine interaktive Karte mit:
 * - Echtzeit-Anzeige aller Straßensperren (Marker, Linien, Polygone)
 * - Routenplanung mit Start- und Zieleingabe
 * - Prüfung auf Sperren entlang der Route
 * - Benachrichtigungen bei Sperren auf gespeicherten Routen
 * - Marker-Clustering für bessere Performance
 *
 * @module app/(tabs)/map
 *
 * @example
 * ```typescript
 * // Automatisch als Tab unter /map verfügbar
 * // Hauptinteraktionspunkt für Benutzer
 * ```
 */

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

// Components
import {Drawer, SnapPoint} from '../../components/ui/drawer/drawer'
import {RouteInputPanel} from '../../components/form/map/routeInputPanel'
import {DestinationsDrawerContent} from '../../components/form/map/destinationsDrawerContent'
import {RouteHazardDrawerContent} from "../../components/form/map/routeHazardDrawerContent"
import {RouteSummaryDrawerContent} from "../../components/form/map/routeSummaryDrawerContent"
import {AnimatedDrawerContentSwitcher} from "../../components/form/map/animatedDrawerContentSwitcher"
import {ClusterMarker} from "../../components/ui/map/marker/closureMarker"
import {ClosureMarker} from "../../components/ui/map/marker/clusterMarker"
import LocationPermissionModal from '../../components/ui/modal/LocationPermissionModal'
import NotificationModal from "../../components/ui/banner/notificationBanner"
import {AppText} from "../../components/form/appText"

// Hooks
import useRouteOverlay from '../../hooks/useRouteOverlay'
import usePlacesSearch from '../../hooks/usePlaceSearch'
import {useUserLocation} from '../../hooks/useUserLocation'
import {useRouteNotifications} from "../../hooks/useRouteClosureNotification"

// Utils & Types
import {INITIAL_REGION} from '../../shared/constants/mapConstants'
import {subscribeToClosures} from '../../lib/collections/closures'
import {useTheme, useThemedStyles} from "../../shared/theme/themeProvider"
import {darkMapStyle} from '../../shared/theme/darkMapStyle'
import {ClosureDoc, UserRouteDoc, toClosureDoc} from '../../shared/utils/routeClosureCheck'
import {getClosuresAffectingRoute} from "../../shared/utils/routeHazards"
import {googlePlacesService} from "../../lib/googlePlacesService"
import {
    addUserRouteHistoryEntry,
    getUserRouteHistory,
    UserRouteHistoryEntry
} from "../../lib/collections/user_route_history"

import type {Closure} from "../../shared/types/closure"
import type {RouteInfo} from "../../shared/types/routeInfo"
import type {PlaceSuggestion} from "../../shared/types/placesSearch"
import type {Theme} from "../../shared/theme/types"

import {auth, db} from "../../lib/firebase"
import {collection, getDocs, query, where} from "firebase/firestore"
import {useFocusEffect} from "@react-navigation/native"

/**
 * Radius in Metern für die "In der Nähe"-Anzeige.
 * Sperren innerhalb dieses Radius werden im Badge gezählt.
 * @constant {number}
 */
const NEARBY_RADIUS_METERS = 2_000

/**
 * Berechnet die Distanz zwischen zwei Koordinaten mittels Haversine-Formel.
 *
 * @param lat1 - Breitengrad Punkt 1
 * @param lon1 - Längengrad Punkt 1
 * @param lat2 - Breitengrad Punkt 2
 * @param lon2 - Längengrad Punkt 2
 * @returns Distanz in Metern
 *
 * @internal
 */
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

/** Map Provider basierend auf Plattform */
const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT

/**
 * Minimaler Kartenstil für Light Mode.
 * Blendet unnötige POIs und Labels aus.
 * @constant
 */
const MINIMAL_MAP_STYLE_LIGHT = [
    {featureType: 'poi', elementType: 'labels', stylers: [{visibility: 'off'}]},
    {featureType: 'poi.business', stylers: [{visibility: 'off'}]},
    {featureType: 'poi.park', elementType: 'labels', stylers: [{visibility: 'off'}]},
    {featureType: 'transit', elementType: 'labels.icon', stylers: [{visibility: 'off'}]},
    {featureType: 'road', elementType: 'labels.icon', stylers: [{visibility: 'off'}]},
    {featureType: 'administrative.land_parcel', stylers: [{visibility: 'off'}]},
    {featureType: 'administrative.neighborhood', stylers: [{visibility: 'off'}]},
]

/**
 * Minimaler Kartenstil für Dark Mode.
 * Erweitert Light-Stil um dunkle Farbpalette.
 * @constant
 */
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

/**
 * Typ für Routen-Benachrichtigungen in der Warteschlange.
 * @internal
 */
type RouteNotification = {
    /** ID der betroffenen Route */
    routeId: string
    /** Benachrichtigungstitel */
    title: string
    /** Benachrichtigungstext */
    body: string
    /** Vorschau der Alternativroute */
    preview?: {
        label: string
        coordinates: { latitude: number; longitude: number }[]
    } | null
    /** Ist die Route blockiert? */
    isBlocked?: boolean
}

/**
 * Hauptkarten-Screen der Pavio App.
 *
 * Zeigt eine interaktive Karte mit allen Straßensperren,
 * ermöglicht Routenplanung und prüft Routen auf Sperren.
 *
 * **Features:**
 * - Clustering von Sperren-Markern für bessere Performance
 * - Echtzeit-Updates der Sperren via Firestore-Subscription
 * - Routenplanung mit Google Places Autocomplete
 * - Automatische Prüfung auf Sperren entlang der Route
 * - Push-Benachrichtigungen für gespeicherte Routen
 * - Anzeige von Alternativrouten bei Sperren
 *
 * @returns React-Komponente für den Karten-Screen
 */
const MapScreen = () => {
    const navigation = useNavigation()
    const insets = useSafeAreaInsets()
    const mapRef = useRef<MapView | null>(null)

    // ═══════════════════════════════════════════════════════════
    // State
    // ═══════════════════════════════════════════════════════════

    /** Aktuell ausgewählte Sperre für Detail-Drawer */
    const [selectedClosure, setSelectedClosure] = useState<Closure | null>(null)

    /** Alle geladenen Sperren aus Firestore */
    const [closures, setClosures] = useState<Closure[]>([])

    /** Zuletzt besuchte Ziele des Benutzers */
    const [recentDestinations, setRecentDestinations] = useState<UserRouteHistoryEntry[]>([])

    /** Angezeigte Alternativroute (aus Benachrichtigung) */
    const [displayedAlternativeRoute, setDisplayedAlternativeRoute] = useState<
        { latitude: number; longitude: number }[] | null
    >(null)

    /** Warteschlange für Routen-Benachrichtigungen */
    const [notificationQueue, setNotificationQueue] = useState<RouteNotification[]>([])

    /** Aktuell angezeigte Benachrichtigung */
    const activeNotification = notificationQueue[0] ?? null

    // ═══════════════════════════════════════════════════════════
    // Hooks
    // ═══════════════════════════════════════════════════════════

    const {
        region: userRegion,
        permissionDenied,
        loading: locationLoading,
        retryPermission
    } = useUserLocation()

    /** Aktuelles Theme für Farben und Styling */
    const theme = useTheme()

    /** Themenabhängige Styles für diese Komponente */
    const styles = useThemedStyles(createStyles)

// ═══════════════════════════════════════════════════════════════════════════
// ROUTE HISTORY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Lädt die Routen-Historie des aktuellen Benutzers.
     *
     * Wird beim Mount der Komponente aufgerufen, um die zuletzt
     * besuchten Ziele für die Schnellauswahl anzuzeigen.
     */
    const loadRouteHistory = useCallback(async () => {
        const userId = auth.currentUser?.uid

        if (!userId) return

        const history = await getUserRouteHistory(userId)
        setRecentDestinations(history)
    }, [])

    /**
     * Speichert ein neues Ziel in der Routen-Historie.
     *
     * Wird aufgerufen, wenn eine Route erfolgreich berechnet wurde.
     * Aktualisiert die lokale Liste der zuletzt besuchten Ziele.
     *
     * @param destination - Das ausgewählte Ziel mit Koordinaten und Label
     */
    const handleRouteResolved = useCallback(async (destination: PlaceSuggestion) => {
        const userId = auth.currentUser?.uid

        if (!userId) return

        const nextHistory = await addUserRouteHistoryEntry(userId, destination)
        setRecentDestinations(nextHistory)
    }, [])

    /**
     * Effect: Lädt die Routen-Historie beim Mount.
     */
    useEffect(() => {
        loadRouteHistory()
    }, [loadRouteHistory])

// ═══════════════════════════════════════════════════════════════════════════
// CLOSURE FILTERING
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Gefilterte Liste der aktuell sichtbaren Sperren.
     *
     * Entfernt abgelaufene Sperren (endDate < jetzt) aus der Anzeige,
     * behält aber Sperren ohne Enddatum bei.
     */
    const visibleClosures = useMemo(() => {
        const now = new Date()

        return closures.filter((closure) => {
            // Behalte Sperren ohne Enddatum oder mit zukünftigem Enddatum
            return !(closure.endDate && closure.endDate < now);
        })
    }, [closures])

    /**
     * Sperren in der Nähe des aktuellen Benutzerstandorts.
     *
     * Filtert alle sichtbaren Sperren nach Entfernung zum aktuellen
     * Standort. Wird für das "X in Nähe"-Badge verwendet.
     *
     * @see NEARBY_RADIUS_METERS - Definiert den Radius (2km)
     */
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

// ═══════════════════════════════════════════════════════════════════════════
// CUSTOM HOOKS
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Hook für die Routen-Overlay-Steuerung.
     * Verwaltet das Öffnen/Schließen des Routenplaners.
     */
    const routeOverlay = useRouteOverlay()

    /**
     * Hook für die Ortssuche und Routenberechnung.
     * Integriert Google Places Autocomplete und Directions API.
     */
    const placesSearch = usePlacesSearch({
        mapRef,
        closures: visibleClosures,
        onRouteResolved: handleRouteResolved,
    })

// ═══════════════════════════════════════════════════════════════════════════
// CLOSURE SUBSCRIPTION
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Effect: Abonniert Echtzeit-Updates für Sperren aus Firestore.
     *
     * Stellt eine Listener-Verbindung her, die bei jeder Änderung
     * in der closures-Collection automatisch aktualisiert wird.
     * Der Listener wird beim Unmount automatisch entfernt.
     */
    useEffect(() => {
        return subscribeToClosures(
            setClosures,
            (error) => {
                console.error('[Closures] Fehler beim Laden der Sperren:', error)
            },
        )
    }, [])

// ═══════════════════════════════════════════════════════════════════════════
// USER ROUTES MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

    /** Gespeicherte Routen des aktuellen Benutzers */
    const [myRoutes, setMyRoutes] = useState<(UserRouteDoc & { id: string })[]>([])

    /**
     * Effect: Lädt die gespeicherten Routen bei Screen-Focus.
     *
     * Verwendet useFocusEffect, um bei jedem Fokus des Screens
     * die aktuellen Routen zu laden. Stellt sicher, dass neue
     * Routen sofort angezeigt werden.
     */
    useFocusEffect(
        useCallback(() => {
            /**
             * Lädt alle Routen des aktuellen Benutzers aus Firestore.
             */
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

// ═══════════════════════════════════════════════════════════════════════════
// ALTERNATIVE ROUTE FINDING
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Sucht eine Alternativroute für eine gesperrte Benutzerroute.
     *
     * Wird aufgerufen, wenn eine gespeicherte Route von einer Sperre
     * betroffen ist und keine vordefinierte Umfahrung existiert.
     *
     * **Algorithmus:**
     * 1. Holt alternative Routen von der Directions API
     * 2. Bewertet jede Alternative nach Anzahl betroffener Sperren
     * 3. Wählt die Route mit den wenigsten Sperren
     * 4. Aktualisiert die Notification mit der besten Alternative
     *
     * @param route - Die betroffene Benutzerroute mit Origin und Destination
     */
    async function findAlternativeRoute(route: UserRouteDoc & { id: string }) {
        // Validierung: Origin und Destination müssen vorhanden sein
        if (!route.origin || !route.destination) return

        // Alternative Routen von Google Directions API abrufen
        const alternatives = await googlePlacesService.getDirectionsAlternatives(
            {latitude: route.origin.latitude, longitude: route.origin.longitude},
            {latitude: route.destination.latitude, longitude: route.destination.longitude}
        )

        // Keine Alternativen gefunden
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

        // Routen nach Anzahl betroffener Sperren bewerten
        // Am wenigsten betroffene Route zuerst
        const ranked = alternatives
            .map((alt) => ({
                alt,
                affectedCount: getClosuresAffectingRoute(alt.coordinates, visibleClosures).length,
            }))
            .sort((a, b) => a.affectedCount - b.affectedCount)

        const best = ranked[0]
        const isFree = best.affectedCount === 0

        // Notification mit bester Alternative aktualisieren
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

// ═══════════════════════════════════════════════════════════════════════════
// ROUTE NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Konvertierte Closure-Dokumente für die Sperren-Prüfung.
     *
     * Transformiert die vollständigen Closure-Objekte in das
     * vereinfachte ClosureDoc-Format für die Prüffunktionen.
     */
    const closureDocsForCheck = useMemo(() => {
        return visibleClosures.map(toClosureDoc)
    }, [visibleClosures])

    /**
     * Hook: Überwacht gespeicherte Routen auf Sperren.
     *
     * Prüft automatisch, ob eine der gespeicherten Benutzerrouten
     * von einer Sperre betroffen ist und löst ggf. eine
     * Benachrichtigung aus.
     *
     * Bei Sperren mit vordefinierter Alternativroute wird diese
     * direkt angezeigt. Andernfalls wird {@link findAlternativeRoute}
     * aufgerufen, um eine Umfahrung zu suchen.
     */
    useRouteNotifications({
        routes: myRoutes,
        closures: closureDocsForCheck,
        onNotify: (route, closure, title, body) => {
            // Sperre hat vordefinierte Alternativroute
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
                // Keine vordefinierte Alternative -> selbst suchen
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

// ═══════════════════════════════════════════════════════════════════════════
// DRAWER STATE MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Bestimmt den aktiven Drawer-Inhalt basierend auf dem Routenstatus.
     *
     * - `'destinations'`: Kein Route berechnet -> Zielauswahl anzeigen
     * - `'routeHazard'`: Route mit Sperren -> Warnungs-Drawer anzeigen
     * - `'routeSummary'`: Route ohne Sperren -> Zusammenfassung anzeigen
     */
    const activeDrawerKey = useMemo(() => {
        if (!placesSearch.route) return 'destinations'

        if ((placesSearch.route.affectedClosures?.length ?? 0) > 0) {
            return 'routeHazard'
        }

        return 'routeSummary'
    }, [placesSearch.route])

    /**
     * Snap-Points für den Drawer basierend auf dem Inhalt.
     *
     * Bei Routen-Ansichten (Hazard/Summary) wird ein kleinerer
     * initialer Snap-Point verwendet, um mehr Karte zu zeigen.
     */
    const drawerSnapPoints = useMemo<SnapPoint[]>(() => {
        if (activeDrawerKey === 'routeHazard' || activeDrawerKey === 'routeSummary') {
            return ['10%', '45%', '95%']
        }

        return ['20%', '45%', '95%']
    }, [activeDrawerKey])

// ═══════════════════════════════════════════════════════════════════════════
// TAB BAR VISIBILITY
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Effect: Steuert die Sichtbarkeit der Tab-Bar.
     *
     * Versteckt die Tab-Bar wenn das Routen-Overlay geöffnet ist,
     * um mehr Platz für die Routenplanung zu bieten.
     */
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

// ═══════════════════════════════════════════════════════════════════════════
// MAP POSITIONING
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Effect: Zentriert die Karte auf den Benutzerstandort.
     *
     * Wird ausgeführt, sobald die Standort-Ermittlung abgeschlossen ist.
     * Animiert die Karte sanft zur neuen Position.
     */
    useEffect(() => {
        if (!locationLoading) {
            mapRef.current?.animateToRegion(userRegion, 500)
        }
    }, [locationLoading, userRegion])

    /**
     * Effect: Passt die Karte an die Alternativroute an.
     *
     * Wird ausgelöst, wenn eine Alternativroute aus einer
     * Benachrichtigung angezeigt werden soll. Zoomt die Karte
     * so, dass die gesamte Route sichtbar ist.
     */
    useEffect(() => {
        if (displayedAlternativeRoute && displayedAlternativeRoute.length > 0) {
            mapRef.current?.fitToCoordinates(displayedAlternativeRoute, {
                edgePadding: {top: 200, right: 50, bottom: 200, left: 50},
                animated: true,
            })
        }
    }, [displayedAlternativeRoute])

// ═══════════════════════════════════════════════════════════════════════════
// EVENT HANDLERS
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Öffnet das Routen-Overlay für die Routenplanung.
     * Löscht vorher eventuell vorhandene Vorschläge.
     */
    const handleOpenOverlay = () => {
        placesSearch.clearSuggestions()
        routeOverlay.openOverlay()
    }

    /**
     * Schließt das Routen-Overlay und setzt den Zustand zurück.
     * Löscht Vorschläge und die aktuelle Route.
     */
    const handleCloseOverlay = () => {
        placesSearch.clearSuggestions()
        placesSearch.clearRoute()
        routeOverlay.closeOverlay()
    }

    /**
     * Handler für die Auswahl eines Schnellziels.
     *
     * @param place - Das ausgewählte Ziel aus den Vorschlägen
     */
    const handleSelectQuickDestination = (place: Parameters<typeof placesSearch.selectQuickDestination>[0]) => {
        placesSearch.selectQuickDestination(place)
    }

    /**
     * Startet die Navigation zur berechneten Route.
     * @todo Integration mit nativer Navigation (Google Maps, Apple Maps)
     */
    const handleStartNavigation = () => {
        console.log('[Navigation] Start navigation')
    }

    /**
     * Startet die Navigation zur Alternativroute.
     * @todo Integration mit nativer Navigation
     */
    const handleStartAlternativeNavigation = () => {
        console.log('[Navigation] Start alternative navigation')
    }

    /**
     * Speichert die aktuelle Route als Benutzerroute.
     * @todo Navigation zu Route-Create-Screen mit vorausgefüllten Daten
     */
    const handleSaveRoute = () => {
        console.log('[Route] Save route')
    }

    /**
     * Handler für das Antippen einer Sperre auf der Karte.
     * Öffnet den Detail-Drawer für die ausgewählte Sperre.
     *
     * @param closure - Die angeklickte Sperre
     */
    const handleClosurePress = useCallback((closure: Closure) => {
        setSelectedClosure(closure)
    }, [])

    /**
     * Zentriert die Karte auf den aktuellen Benutzerstandort.
     */
    const handleCenterOnUser = useCallback(() => {
        if (userRegion)
            mapRef.current?.animateToRegion(userRegion, 500)
    }, [userRegion])

// ═══════════════════════════════════════════════════════════════════════════
// RENDER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

    /**
     * Rendert einen Cluster-Marker für gruppierte Sperren.
     *
     * Wird von der ClusteredMapView aufgerufen, wenn mehrere
     * Marker zu einem Cluster zusammengefasst werden.
     *
     * @param cluster - Cluster-Objekt mit Geometrie und Eigenschaften
     * @returns ClusterMarker-Komponente
     */
    const renderCluster = useCallback((cluster: any) => {
        const {id, geometry, properties} = cluster
        const {point_count: pointCount} = properties

        return (
            <ClusterMarker key={`cluster-${id}`}
                           coordinate={{
                               latitude: geometry.coordinates[1],
                               longitude: geometry.coordinates[0],
                           }}
                           pointCount={pointCount}
                           onPress={() => {
                               // Bei Klick auf Cluster: In den Cluster hineinzoomen
                               const region = {
                                   latitude: geometry.coordinates[1],
                                   longitude: geometry.coordinates[0],
                                   latitudeDelta: 0.01,
                                   longitudeDelta: 0.01,
                               }

                               mapRef.current?.animateToRegion(region, 300)
                           }}/>
        )
    }, [])

    /**
     * Rendert den passenden Drawer-Inhalt basierend auf dem Zustand.
     *
     * - Route mit Sperren -> RouteHazardDrawerContent
     * - Route ohne Sperren -> RouteSummaryDrawerContent
     * - Keine Route -> DestinationsDrawerContent
     *
     * @returns Die entsprechende Drawer-Content-Komponente
     */
    const renderDrawerContent = () => {
        // Route berechnet und Sperren vorhanden
        if (placesSearch.route && activeDrawerKey === 'routeHazard') {
            return (
                <RouteHazardDrawerContent route={placesSearch.route}
                                          onStartAlternativeNavigation={handleStartAlternativeNavigation}
                                          onSaveRoute={handleSaveRoute}/>
            )
        }

        // Route berechnet, keine Sperren
        if (placesSearch.route && activeDrawerKey === 'routeSummary') {
            return (
                <RouteSummaryDrawerContent route={placesSearch.route}
                                           onStartNavigation={handleStartNavigation}
                                           onSaveRoute={handleSaveRoute}/>
            )
        }

        // Keine Route -> Zielauswahl anzeigen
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

// ═══════════════════════════════════════════════════════════════════
// Sub-Components
// ═══════════════════════════════════════════════════════════════════

/**
 * Props für die SearchBar-Komponente.
 * @interface SearchBarProps
 */
interface SearchBarProps {
    /** Abstand von oben in Pixeln */
    topOffset: number
    /** Angezeigter Text (Zielname oder Placeholder) */
    label?: string
    /** Callback beim Antippen */
    onPress: () => void
}

/**
 * Collapsed-Suchleiste am oberen Bildschirmrand.
 *
 * Zeigt entweder ein ausgewähltes Ziel oder einen Placeholder an.
 * Beim Antippen wird das Routen-Overlay geöffnet.
 *
 * @param props - SearchBar Properties
 * @returns React-Komponente für die Suchleiste
 */
const SearchBar = ({topOffset, label, onPress}: SearchBarProps) => {
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Pressable style={[
            styles.searchBar,
            {top: topOffset, backgroundColor: theme.colors.surface},
        ]}
                   onPress={onPress}>

            <Search size={22} color={theme.colors.iconMuted}/>

            <AppText variant="body"
                     color={theme.colors.textSecondary}
                     style={styles.searchBarText}
                     numberOfLines={1}>
                {label ?? 'Ort, Straße oder Route prüfen'}
            </AppText>
        </Pressable>
    )
}

/**
 * Stylesheet-Factory für den Timeline-Screen.
 *
 * @param theme - Aktuelles Theme-Objekt
 * @returns StyleSheet für den Timeline-Screen
 */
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
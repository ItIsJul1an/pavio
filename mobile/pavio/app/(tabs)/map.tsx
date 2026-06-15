import {useCallback, useMemo, useRef, useState} from 'react';
import {
    Animated,
    Dimensions,
    Keyboard,
    PanResponder,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
    ActivityIndicator,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
    Bike,
    Briefcase,
    Building2,
    Car,
    Clock3,
    Home,
    MapPin,
    Navigation,
    Search,
    UserRound,
    X,
} from 'lucide-react-native';
import MapView, {
    PROVIDER_GOOGLE,
    PROVIDER_DEFAULT,
    Marker,
    Polygon,
    type Region,
    type LatLng,
} from 'react-native-maps';

const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;
const {height: SCREEN_HEIGHT} = Dimensions.get('window');

// Google Places API Key from environment
const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ?? '';

const INITIAL_REGION: Region = {
    latitude: 48.3675,
    longitude: 14.5155,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
};

type ClosureType = 'construction' | 'event' | 'market' | 'other';

type Closure = {
    id: string;
    title: string;
    description: string;
    type: ClosureType;
    coordinate: LatLng;
};

type TravelMode = 'car' | 'bike' | 'walk';

type PlaceSuggestion = {
    id: string;
    label: string;
    subtitle?: string;
    coordinate: LatLng;
};

type GooglePlacePrediction = {
    place_id: string;
    description: string;
    structured_formatting: {
        main_text: string;
        secondary_text?: string;
    };
};

const TYPE_COLOR: Record<ClosureType, string> = {
    construction: '#f59e0b',
    event: '#8b5cf6',
    market: '#10b981',
    other: '#6b7280',
};

const CLOSURES: Closure[] = [
    {
        id: '1',
        title: 'Construction near Softwarepark',
        description: 'Road resurfacing, approx. 3 more weeks',
        type: 'construction',
        coordinate: {latitude: 48.3696, longitude: 14.5128},
    },
    {
        id: '2',
        title: 'Hagenberg town festival',
        description: 'Town center closed, Sat + Sun',
        type: 'event',
        coordinate: {latitude: 48.3641, longitude: 14.5192},
    },
    {
        id: '3',
        title: 'Farmers market',
        description: 'Every Friday morning',
        type: 'market',
        coordinate: {latitude: 48.3668, longitude: 14.5168},
    },
];

const CLOSED_AREA: LatLng[] = [
    {latitude: 48.3672, longitude: 14.514},
    {latitude: 48.3672, longitude: 14.5162},
    {latitude: 48.3686, longitude: 14.5162},
    {latitude: 48.3686, longitude: 14.514},
];

const QUICK_DESTINATIONS: PlaceSuggestion[] = [
    {
        id: 'home',
        label: 'Zuhause',
        subtitle: 'Gespeicherte Adresse',
        coordinate: {latitude: 48.3654, longitude: 14.5137},
    },
    {
        id: 'work',
        label: 'Arbeit',
        subtitle: 'Softwarepark Hagenberg',
        coordinate: {latitude: 48.3696, longitude: 14.5128},
    },
    {
        id: 'school',
        label: 'Schule',
        subtitle: 'FH Hagenberg',
        coordinate: {latitude: 48.3687, longitude: 14.5164},
    },
];

const RECENT_DESTINATIONS: PlaceSuggestion[] = [
    {
        id: 'hauptplatz',
        label: 'Hauptplatz',
        subtitle: 'Baden bei Wien',
        coordinate: {latitude: 48.0056, longitude: 16.2306},
    },
    {
        id: 'bahnhof',
        label: 'Bahnhof',
        subtitle: 'Baden',
        coordinate: {latitude: 48.0089, longitude: 16.2358},
    },
];

const TRAVEL_MODES: { id: TravelMode; label: string }[] = [
    {id: 'car', label: 'Auto'},
    {id: 'bike', label: 'Rad'},
    {id: 'walk', label: 'Fuß'},
];

// Drawer snap points
const DRAWER_EXPANDED_RATIO = 0.58;

// Debounce helper
function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useMemo(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
    }, [value, delay]);

    return debouncedValue;
}

const MapScreen = () => {
    const insets = useSafeAreaInsets();
    const mapRef = useRef<MapView | null>(null);

    const [routeOverlayVisible, setRouteOverlayVisible] = useState(false);
    const [start, setStart] = useState('Aktueller Standort');
    const [destination, setDestination] = useState('Volksschule Baden');
    const [selectedTravelMode, setSelectedTravelMode] = useState<TravelMode>('car');
    const [selectedDestination, setSelectedDestination] = useState<PlaceSuggestion | null>(null);

    // Google Places state
    const [activeInput, setActiveInput] = useState<'start' | 'destination' | null>(null);
    const [placeSuggestions, setPlaceSuggestions] = useState<GooglePlacePrediction[]>([]);
    const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);

    // Debounced search queries
    const debouncedStart = useDebounce(start, 300);
    const debouncedDestination = useDebounce(destination, 300);

    // Drawer animation
    const drawerHeight = SCREEN_HEIGHT * DRAWER_EXPANDED_RATIO;
    const drawerTranslateY = useRef(new Animated.Value(drawerHeight)).current;
    const lastGestureY = useRef(0);

    // Fetch Google Places suggestions
    const fetchPlaceSuggestions = useCallback(async (query: string) => {
        if (!query.trim() || query.length < 2 || !GOOGLE_PLACES_API_KEY) {
            setPlaceSuggestions([]);
            return;
        }

        setIsLoadingPlaces(true);
        try {
            const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
                query
            )}&key=${GOOGLE_PLACES_API_KEY}&language=de&components=country:at|country:de`;

            const response = await fetch(url);
            const data = await response.json();

            if (data.status === 'OK' && data.predictions) {
                setPlaceSuggestions(data.predictions.slice(0, 5));
            } else {
                setPlaceSuggestions([]);
            }
        } catch (error) {
            console.error('Error fetching places:', error);
            setPlaceSuggestions([]);
        } finally {
            setIsLoadingPlaces(false);
        }
    }, []);

    // Fetch place details (coordinates)
    const fetchPlaceDetails = useCallback(async (placeId: string): Promise<LatLng | null> => {
        if (!GOOGLE_PLACES_API_KEY) return null;

        try {
            const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=geometry&key=${GOOGLE_PLACES_API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.status === 'OK' && data.result?.geometry?.location) {
                return {
                    latitude: data.result.geometry.location.lat,
                    longitude: data.result.geometry.location.lng,
                };
            }
        } catch (error) {
            console.error('Error fetching place details:', error);
        }
        return null;
    }, []);

    // Effect to fetch suggestions when input changes
    useMemo(() => {
        if (activeInput === 'start' && debouncedStart !== 'Aktueller Standort') {
            fetchPlaceSuggestions(debouncedStart);
        } else if (activeInput === 'destination') {
            fetchPlaceSuggestions(debouncedDestination);
        }
    }, [debouncedStart, debouncedDestination, activeInput, fetchPlaceSuggestions]);

    const openDrawer = useCallback(() => {
        Animated.spring(drawerTranslateY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 65,
            friction: 11,
        }).start();
    }, [drawerTranslateY]);

    const closeDrawer = useCallback(() => {
        Keyboard.dismiss();
        Animated.spring(drawerTranslateY, {
            toValue: drawerHeight,
            useNativeDriver: true,
            tension: 65,
            friction: 11,
        }).start();
    }, [drawerTranslateY, drawerHeight]);

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponder: (_, gestureState) =>
                    Math.abs(gestureState.dy) > 5,
                onPanResponderGrant: () => {
                    // @ts-ignore
                    lastGestureY.current = drawerTranslateY._value;
                },
                onPanResponderMove: (_, gestureState) => {
                    const newY = Math.max(0, Math.min(drawerHeight, lastGestureY.current + gestureState.dy));
                    drawerTranslateY.setValue(newY);
                },
                onPanResponderRelease: (_, gestureState) => {
                    const velocity = gestureState.vy;
                    // @ts-ignore
                    const currentY = drawerTranslateY._value;

                    if (velocity > 0.5 || (velocity >= 0 && currentY > drawerHeight / 2)) {
                        closeDrawer();
                    } else {
                        openDrawer();
                    }
                },
            }),
        [drawerTranslateY, drawerHeight, openDrawer, closeDrawer]
    );

    const openRouteOverlay = () => {
        setRouteOverlayVisible(true);
        setActiveInput(null);
        setPlaceSuggestions([]);
        setTimeout(openDrawer, 50);
    };

    const closeRouteOverlay = () => {
        closeDrawer();
        setActiveInput(null);
        setPlaceSuggestions([]);
        setTimeout(() => setRouteOverlayVisible(false), 300);
    };

    const focusMapOnDestination = (place: PlaceSuggestion) => {
        setSelectedDestination(place);
        setDestination(place.label);
        setActiveInput(null);
        setPlaceSuggestions([]);
        closeRouteOverlay();

        mapRef.current?.animateToRegion(
            {
                ...place.coordinate,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            },
            700
        );
    };

    const selectGooglePlace = async (prediction: GooglePlacePrediction, inputType: 'start' | 'destination') => {
        const coordinate = await fetchPlaceDetails(prediction.place_id);

        if (inputType === 'start') {
            setStart(prediction.structured_formatting.main_text);
        } else {
            setDestination(prediction.structured_formatting.main_text);

            if (coordinate) {
                const place: PlaceSuggestion = {
                    id: prediction.place_id,
                    label: prediction.structured_formatting.main_text,
                    subtitle: prediction.structured_formatting.secondary_text,
                    coordinate,
                };
                setSelectedDestination(place);

                mapRef.current?.animateToRegion(
                    {
                        ...coordinate,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    },
                    700
                );
            }
        }

        setActiveInput(null);
        setPlaceSuggestions([]);
        Keyboard.dismiss();
    };

    // Backdrop opacity based on drawer position
    const backdropOpacity = drawerTranslateY.interpolate({
        inputRange: [0, drawerHeight],
        outputRange: [0.38, 0],
        extrapolate: 'clamp',
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent"/>

            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER}
                initialRegion={INITIAL_REGION}
                showsUserLocation
                showsMyLocationButton
            >
                {CLOSURES.map((c) => (
                    <Marker
                        key={c.id}
                        coordinate={c.coordinate}
                        title={c.title}
                        description={c.description}
                        pinColor={TYPE_COLOR[c.type]}
                        tracksViewChanges={false}
                    />
                ))}

                {selectedDestination && (
                    <Marker
                        coordinate={selectedDestination.coordinate}
                        title={selectedDestination.label}
                        description={selectedDestination.subtitle}
                        pinColor="#2563eb"
                    />
                )}

                <Polygon
                    coordinates={CLOSED_AREA}
                    fillColor="rgba(220, 38, 38, 0.2)"
                    strokeColor="#dc2626"
                    strokeWidth={2}
                />
            </MapView>

            {/* Search Bar - Always visible on top */}
            {!routeOverlayVisible && (
                <Pressable
                    style={[styles.searchBar, {top: insets.top + 12}]}
                    onPress={openRouteOverlay}
                >
                    <Search size={22} color="#9ca3af"/>
                    <Text style={styles.searchBarText} numberOfLines={1}>
                        {selectedDestination?.label ?? 'Ort, Straße oder Route prüfen'}
                    </Text>
                </Pressable>
            )}

            {/* Route Overlay */}
            {routeOverlayVisible && (
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                    {/* Animated backdrop */}
                    <Animated.View
                        style={[styles.backdrop, {opacity: backdropOpacity}]}
                        pointerEvents="none"
                    />

                    {/* Top Panel - Fixed above notch */}
                    <View style={[styles.routePanel, {paddingTop: insets.top + 12}]}>
                        <View style={styles.routeHeader}>
                            <Pressable style={styles.backButton} onPress={closeRouteOverlay}>
                                <Text style={styles.backButtonText}>←</Text>
                            </Pressable>
                            <Text style={styles.routeTitle}>Route prüfen</Text>
                        </View>

                        <View style={styles.routeInputsRow}>
                            <View style={styles.routeTimeline}>
                                <View style={styles.startDot}/>
                                <View style={styles.timelineLine}/>
                                <View style={styles.destinationDot}/>
                            </View>

                            <View style={styles.inputStack}>
                                <View style={[
                                    styles.locationInputWrapper,
                                    activeInput === 'start' && styles.activeInputWrapper
                                ]}>
                                    <Navigation size={18} color="#2563eb"/>
                                    <TextInput
                                        style={styles.locationInput}
                                        value={start}
                                        onChangeText={setStart}
                                        placeholder="Startpunkt"
                                        placeholderTextColor="#9ca3af"
                                        onFocus={() => setActiveInput('start')}
                                    />
                                    {activeInput === 'start' && start !== 'Aktueller Standort' && (
                                        <Pressable onPress={() => setStart('Aktueller Standort')}>
                                            <X size={18} color="#9ca3af"/>
                                        </Pressable>
                                    )}
                                </View>

                                <View style={[
                                    styles.locationInputWrapper,
                                    styles.destinationInputWrapper,
                                    activeInput === 'destination' && styles.activeInputWrapper
                                ]}>
                                    <MapPin size={18} color="#111111"/>
                                    <TextInput
                                        style={styles.locationInput}
                                        value={destination}
                                        onChangeText={setDestination}
                                        placeholder="Wohin möchtest du?"
                                        placeholderTextColor="#9ca3af"
                                        returnKeyType="search"
                                        onFocus={() => setActiveInput('destination')}
                                    />

                                    {!!destination && (
                                        <Pressable onPress={() => setDestination('')}>
                                            <X size={18} color="#9ca3af"/>
                                        </Pressable>
                                    )}
                                </View>
                            </View>
                        </View>

                        {/* Google Places Suggestions */}
                        {activeInput && placeSuggestions.length > 0 && (
                            <View style={styles.suggestionsContainer}>
                                {isLoadingPlaces && (
                                    <View style={styles.loadingContainer}>
                                        <ActivityIndicator size="small" color="#2563eb"/>
                                    </View>
                                )}
                                {placeSuggestions.map((prediction) => (
                                    <Pressable
                                        key={prediction.place_id}
                                        style={styles.suggestionItem}
                                        onPress={() => selectGooglePlace(prediction, activeInput)}
                                    >
                                        <MapPin size={16} color="#8b8b8b"/>
                                        <View style={styles.suggestionTextContainer}>
                                            <Text style={styles.suggestionTitle}>
                                                {prediction.structured_formatting.main_text}
                                            </Text>
                                            {prediction.structured_formatting.secondary_text && (
                                                <Text style={styles.suggestionSubtitle}>
                                                    {prediction.structured_formatting.secondary_text}
                                                </Text>
                                            )}
                                        </View>
                                    </Pressable>
                                ))}
                            </View>
                        )}

                        <View style={styles.travelModeContainer}>
                            {TRAVEL_MODES.map((mode) => {
                                const active = selectedTravelMode === mode.id;

                                return (
                                    <Pressable
                                        key={mode.id}
                                        style={[styles.travelModeButton, active && styles.travelModeButtonActive]}
                                        onPress={() => setSelectedTravelMode(mode.id)}
                                    >
                                        {mode.id === 'car' && (
                                            <Car size={18} color={active ? '#111111' : '#8b8b8b'}/>
                                        )}
                                        {mode.id === 'bike' && (
                                            <Bike size={18} color={active ? '#111111' : '#8b8b8b'}/>
                                        )}
                                        {mode.id === 'walk' && (
                                            <UserRound size={18} color={active ? '#111111' : '#8b8b8b'}/>
                                        )}
                                        <Text
                                            style={[styles.travelModeText, active && styles.travelModeTextActive]}
                                        >
                                            {mode.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>

                    {/* Bottom Drawer */}
                    <Animated.View
                        style={[
                            styles.drawer,
                            {
                                height: drawerHeight,
                                paddingBottom: insets.bottom + 20,
                                transform: [{translateY: drawerTranslateY}],
                            },
                        ]}
                    >
                        {/* Drag Handle */}
                        <View {...panResponder.panHandlers} style={styles.drawerHandleArea}>
                            <View style={styles.drawerHandle}/>
                        </View>

                        <ScrollView
                            style={styles.drawerContent}
                            contentContainerStyle={styles.drawerContentContainer}
                            showsVerticalScrollIndicator={false}
                            bounces={true}
                        >
                            <Text style={styles.sectionLabel}>SCHNELLWAHL</Text>
                            <View style={styles.quickGrid}>
                                {QUICK_DESTINATIONS.map((item) => (
                                    <Pressable
                                        key={item.id}
                                        style={styles.quickButton}
                                        onPress={() => focusMapOnDestination(item)}
                                    >
                                        {item.id === 'home' && <Home size={18} color="#6b7280"/>}
                                        {item.id === 'work' && <Building2 size={18} color="#6b7280"/>}
                                        {item.id === 'school' && <Briefcase size={18} color="#6b7280"/>}
                                        <Text style={styles.quickButtonText}>{item.label}</Text>
                                    </Pressable>
                                ))}
                            </View>

                            <Text style={[styles.sectionLabel, styles.historyLabel]}>LETZTE ZIELE</Text>
                            {RECENT_DESTINATIONS.map((item) => (
                                <Pressable
                                    key={item.id}
                                    style={styles.historyItem}
                                    onPress={() => focusMapOnDestination(item)}
                                >
                                    <View style={styles.historyIcon}>
                                        <Clock3 size={20} color="#6b7280"/>
                                    </View>
                                    <View>
                                        <Text style={styles.historyTitle}>{item.label}</Text>
                                        {!!item.subtitle && (
                                            <Text style={styles.historySubtitle}>{item.subtitle}</Text>
                                        )}
                                    </View>
                                </Pressable>
                            ))}
                        </ScrollView>
                    </Animated.View>
                </View>
            )}
        </View>
    );
};

export default MapScreen;

const styles = StyleSheet.create({
    container: {flex: 1},
    map: {width: '100%', height: '100%'},
    searchBar: {
        position: 'absolute',
        left: 22,
        right: 22,
        minHeight: 58,
        borderRadius: 18,
        backgroundColor: '#ffffff',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        gap: 12,
        shadowColor: '#000000',
        shadowOpacity: 0.13,
        shadowRadius: 18,
        shadowOffset: {width: 0, height: 8},
        elevation: 7,
    },
    searchBarText: {
        flex: 1,
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '600',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000000',
    },
    routePanel: {
        backgroundColor: '#ffffff',
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingHorizontal: 22,
        paddingBottom: 22,
        shadowColor: '#000000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: {width: 0, height: 4},
        elevation: 5,
        zIndex: 10,
    },
    routeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        gap: 14,
    },
    backButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
    },
    backButtonText: {
        fontSize: 28,
        lineHeight: 30,
        color: '#111111',
    },
    routeTitle: {
        fontSize: 20,
        fontWeight: '900',
        color: '#111111',
    },
    routeInputsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    routeTimeline: {
        width: 18,
        alignItems: 'center',
        alignSelf: 'stretch',
        paddingTop: 20,
        paddingBottom: 20,
    },
    startDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 2,
        borderColor: '#2563eb',
        backgroundColor: '#ffffff',
    },
    timelineLine: {
        flex: 1,
        width: 1,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: '#d4d4d4',
        marginVertical: 4,
    },
    destinationDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#111111',
    },
    inputStack: {
        flex: 1,
        gap: 14,
    },
    locationInputWrapper: {
        height: 56,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        backgroundColor: '#f8fbff',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        gap: 10,
    },
    destinationInputWrapper: {
        borderColor: '#d1d5db',
        backgroundColor: '#ffffff',
    },
    activeInputWrapper: {
        borderColor: '#2563eb',
        borderWidth: 2,
        backgroundColor: '#ffffff',
    },
    locationInput: {
        flex: 1,
        fontSize: 16,
        color: '#111111',
        fontWeight: '600',
    },
    suggestionsContainer: {
        marginTop: 12,
        backgroundColor: '#ffffff',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        overflow: 'hidden',
    },
    loadingContainer: {
        padding: 12,
        alignItems: 'center',
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f1f1',
    },
    suggestionTextContainer: {
        flex: 1,
    },
    suggestionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111111',
    },
    suggestionSubtitle: {
        marginTop: 2,
        fontSize: 13,
        color: '#8b8b8b',
    },
    travelModeContainer: {
        marginTop: 20,
        height: 52,
        borderRadius: 16,
        backgroundColor: '#f7f7f7',
        flexDirection: 'row',
        padding: 5,
    },
    travelModeButton: {
        flex: 1,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
    },
    travelModeButtonActive: {
        backgroundColor: '#ffffff',
        shadowColor: '#000000',
        shadowOpacity: 0.07,
        shadowRadius: 8,
        shadowOffset: {width: 0, height: 3},
        elevation: 2,
    },
    travelModeText: {
        fontSize: 15,
        color: '#8b8b8b',
        fontWeight: '700',
    },
    travelModeTextActive: {
        color: '#111111',
    },
    drawer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 34,
        borderTopRightRadius: 34,
        shadowColor: '#000000',
        shadowOpacity: 0.15,
        shadowRadius: 20,
        shadowOffset: {width: 0, height: -8},
        elevation: 10,
    },
    drawerHandleArea: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    drawerHandle: {
        width: 60,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#e5e5e5',
    },
    drawerContent: {
        flex: 1,
    },
    drawerContentContainer: {
        paddingHorizontal: 28,
        paddingBottom: 20,
    },
    sectionLabel: {
        fontSize: 14,
        letterSpacing: 1.2,
        color: '#b0b0b0',
        fontWeight: '900',
        marginBottom: 16,
    },
    quickGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    quickButton: {
        height: 50,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#e5e5e5',
        paddingHorizontal: 18,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#ffffff',
    },
    quickButtonText: {
        fontSize: 16,
        fontWeight: '800',
        color: '#555555',
    },
    historyLabel: {
        marginTop: 36,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    historyIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#f5f5f5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    historyTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#111111',
    },
    historySubtitle: {
        marginTop: 2,
        fontSize: 14,
        color: '#777777',
    },
});
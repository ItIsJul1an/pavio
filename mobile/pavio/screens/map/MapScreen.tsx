import { Platform, StyleSheet, View } from 'react-native';
import MapView, {
    PROVIDER_GOOGLE,
    PROVIDER_DEFAULT,
    Marker,
    Polygon,
    type Region,
    type LatLng,
} from 'react-native-maps';

// Map provider per platform: Android -> Google Maps. iOS -> Apple Maps,
// because Google Maps on iOS needs a dev build + API key (in Expo Go only
// Apple Maps is available there). This keeps the screen working everywhere.
const PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

// Start: Hagenberg im Muehlkreis (between the town center and Softwarepark/FH).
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

// Color per closure type (matches the marker types from the concept).
const TYPE_COLOR: Record<ClosureType, string> = {
    construction: '#f59e0b', // orange
    event: '#8b5cf6', // violet
    market: '#10b981', // green
    other: '#6b7280', // gray
};

// Sample data (will later come from Firestore) - around Hagenberg.
const CLOSURES: Closure[] = [
    {
        id: '1',
        title: 'Construction near Softwarepark',
        description: 'Road resurfacing, approx. 3 more weeks',
        type: 'construction',
        coordinate: { latitude: 48.3696, longitude: 14.5128 },
    },
    {
        id: '2',
        title: 'Hagenberg town festival',
        description: 'Town center closed, Sat + Sun',
        type: 'event',
        coordinate: { latitude: 48.3641, longitude: 14.5192 },
    },
    {
        id: '3',
        title: 'Farmers market',
        description: 'Every Friday morning',
        type: 'market',
        coordinate: { latitude: 48.3668, longitude: 14.5168 },
    },
];

// Example of an area closure drawn by a municipality.
const CLOSED_AREA: LatLng[] = [
    { latitude: 48.3672, longitude: 14.5140 },
    { latitude: 48.3672, longitude: 14.5162 },
    { latitude: 48.3686, longitude: 14.5162 },
    { latitude: 48.3686, longitude: 14.5140 },
];

const MapScreen = () => {
    return (
        <View style={styles.container}>
            <MapView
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

                <Polygon
                    coordinates={CLOSED_AREA}
                    fillColor="rgba(220, 38, 38, 0.2)"
                    strokeColor="#dc2626"
                    strokeWidth={2}
                />
            </MapView>
        </View>
    );
}

export default MapScreen;

const styles = StyleSheet.create({
    container: { flex: 1 },
    // Important: MapView needs an explicit size, otherwise the screen stays blank.
    map: { width: '100%', height: '100%' },
});

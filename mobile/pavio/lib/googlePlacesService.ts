import type {LatLng} from 'react-native-maps'
import {GooglePlacePrediction, PlaceSuggestion} from '../shared/types/placesSearch'
import {RouteInfo} from "../shared/types/routeInfo";

const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ?? ''
const BASE_URL = 'https://maps.googleapis.com/maps/api/place'
const DIRECTIONS_URL = 'https://maps.googleapis.com/maps/api/directions/json'

interface AutocompleteResponse {
    status: string
    predictions?: GooglePlacePrediction[]
}

interface PlaceDetailsResponse {
    status: string
    result?: {
        geometry?: {
            location?: {
                lat: number
                lng: number
            }
        }
    }
}

interface DirectionsResponse {
    status: string
    routes?: Array<{
        overview_polyline: {
            points: string
        }
        legs: Array<{
            distance: { text: string; value: number }
            duration: { text: string; value: number }
            start_address: string
            end_address: string
        }>
    }>
}


class GooglePlacesService {

    private readonly apiKey: string

    constructor(apiKey: string) {
        this.apiKey = apiKey
    }

    get isConfigured(): boolean {
        return Boolean(this.apiKey)
    }

    async searchPlaces(
        query: string,
        options: { language?: string; countries?: string[] } = {}
    ): Promise<GooglePlacePrediction[]> {
        if (!this.isConfigured || !query.trim() || query.length < 2) return []

        const {language = 'de', countries = ['at', 'de']} = options
        const components = countries.map((c) => `country:${c}`).join('|')

        try {
            const url = `${BASE_URL}/autocomplete/json?input=${encodeURIComponent(
                query
            )}&key=${this.apiKey}&language=${language}&components=${components}`

            const response = await fetch(url)
            const data: AutocompleteResponse = await response.json()

            if (data.status === 'OK' && data.predictions) return data.predictions.slice(0, 5)

            return []
        } catch (error) {
            console.error('[GooglePlacesService] Error fetching suggestions:', error)
            return []
        }
    }

    async getPlaceCoordinates(placeId: string): Promise<LatLng | null> {
        if (!this.isConfigured) return null

        try {
            const url = `${BASE_URL}/details/json?place_id=${placeId}&fields=geometry&key=${this.apiKey}`
            const response = await fetch(url)
            const data: PlaceDetailsResponse = await response.json()

            if (data.status === 'OK' && data.result?.geometry?.location) {
                return {
                    latitude: data.result.geometry.location.lat,
                    longitude: data.result.geometry.location.lng,
                }
            }

            return null
        } catch (error) {
            console.error('[GooglePlacesService] Error fetching place details:', error)
            return null
        }
    }

    async predictionToSuggestion(
        prediction: GooglePlacePrediction
    ): Promise<PlaceSuggestion | null> {
        const coordinate = await this.getPlaceCoordinates(prediction.place_id)

        if (!coordinate) return null

        return {
            id: prediction.place_id,
            label: prediction.structured_formatting.main_text,
            subtitle: prediction.structured_formatting.secondary_text,
            coordinate,
        }
    }

    /**
     * Decode Google's encoded polyline format to array of coordinates
     */
    private decodePolyline(encoded: string): LatLng[] {
        const coordinates: LatLng[] = []
        let index = 0
        let lat = 0
        let lng = 0

        while (index < encoded.length) {
            let shift = 0
            let result = 0
            let byte: number

            do {
                byte = encoded.charCodeAt(index++) - 63
                result |= (byte & 0x1f) << shift
                shift += 5
            } while (byte >= 0x20)

            const deltaLat = result & 1 ? ~(result >> 1) : result >> 1
            lat += deltaLat

            shift = 0
            result = 0

            do {
                byte = encoded.charCodeAt(index++) - 63
                result |= (byte & 0x1f) << shift
                shift += 5
            } while (byte >= 0x20)

            const deltaLng = result & 1 ? ~(result >> 1) : result >> 1
            lng += deltaLng

            coordinates.push({
                latitude: lat / 1e5,
                longitude: lng / 1e5,
            })
        }

        return coordinates
    }

    /**
     * Get directions/route between two points
     */
    async getDirections(
        origin: LatLng | string,
        destination: LatLng | string,
        options: { mode?: 'driving' | 'walking' | 'bicycling' | 'transit'; language?: string } = {}
    ): Promise<RouteInfo | null> {
        if (!this.isConfigured) {
            console.error('[GooglePlacesService] API key not configured')
            return null
        }

        const {mode = 'driving', language = 'de'} = options

        const originParam = typeof origin === 'string'
            ? encodeURIComponent(origin)
            : `${origin.latitude},${origin.longitude}`

        const destinationParam = typeof destination === 'string'
            ? encodeURIComponent(destination)
            : `${destination.latitude},${destination.longitude}`

        try {
            const url = `${DIRECTIONS_URL}?origin=${originParam}&destination=${destinationParam}&mode=${mode}&language=${language}&key=${this.apiKey}`

            console.log('[GooglePlacesService] Fetching directions...')

            const response = await fetch(url)
            const data: DirectionsResponse = await response.json()

            console.log('[GooglePlacesService] Directions response status:', data.status)

            if (data.status === 'OK' && data.routes && data.routes.length > 0) {
                const route = data.routes[0]
                const leg = route.legs[0]

                const coordinates = this.decodePolyline(route.overview_polyline.points)
                console.log('[GooglePlacesService] Decoded', coordinates.length, 'coordinates')

                return {
                    coordinates,
                    distance: leg.distance.text,
                    duration: leg.duration.text,
                    startAddress: leg.start_address,
                    endAddress: leg.end_address,
                }
            }

            console.error('[GooglePlacesService] Directions failed:', data.status)
            return null
        } catch (error) {
            console.error('[GooglePlacesService] Error fetching directions:', error)
            return null
        }
    }

    // get alternative routes when a closure takes place on a user route

    async getDirectionsAlternatives(
        origin: LatLng | string,
        destination: LatLng | string,
        options: { mode?: 'driving' | 'walking' | 'bicycling' | 'transit'; language?: string } = {}
    ): Promise<RouteInfo[]> {
        if (!this.isConfigured) {
            console.error('[GooglePlacesService] API key not configured')
            return []
        }

        const {mode = 'driving', language = 'de'} = options

        const originParam = typeof origin === 'string'
            ? encodeURIComponent(origin)
            : `${origin.latitude},${origin.longitude}`

        const destinationParam = typeof destination === 'string'
            ? encodeURIComponent(destination)
            : `${destination.latitude},${destination.longitude}`

        try {
            const url = `${DIRECTIONS_URL}?origin=${originParam}&destination=${destinationParam}&mode=${mode}&language=${language}&alternatives=true&key=${this.apiKey}`

            console.log('[GooglePlacesService] Fetching alternative directions...')

            const response = await fetch(url)
            const data: DirectionsResponse = await response.json()

            if (data.status === 'OK' && data.routes && data.routes?.length > 0) {
                console.log('Anzahl Routen von Google:', data.routes.length)
                return data.routes.map((route) => {
                    const leg = route.legs[0]
                    const coordinates = this.decodePolyline(route.overview_polyline.points)

                    return {
                        coordinates,
                        distance: leg.distance.text,
                        duration: leg.duration.text,
                        startAddress: leg.start_address,
                        endAddress: leg.end_address,
                    }
                })
            }

            console.error('[GooglePlacesService] Directions failed:', data.status)
            return []
        } catch (error) {
            console.error('[GooglePlacesService] Error fetching alternatives:', error)
            return []
        }
    }

}

export const googlePlacesService = new GooglePlacesService(GOOGLE_PLACES_API_KEY)
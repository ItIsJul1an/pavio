import type {LatLng} from 'react-native-maps'
import {GooglePlacePrediction, PlaceSuggestion} from '../shared/types/placesSearch'

const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ?? ''
const BASE_URL = 'https://maps.googleapis.com/maps/api/place'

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
}

export const googlePlacesService = new GooglePlacesService(GOOGLE_PLACES_API_KEY)
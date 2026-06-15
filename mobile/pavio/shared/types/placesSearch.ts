import type {LatLng} from 'react-native-maps'

interface PlaceSuggestion {
    id: string
    label: string
    subtitle?: string
    coordinate: LatLng
}

interface GooglePlacePrediction {
    place_id: string
    description: string
    structured_formatting: {
        main_text: string
        secondary_text?: string
    }
}

type InputField = 'start' | 'destination'

export {
    PlaceSuggestion,
    GooglePlacePrediction,
    InputField
}
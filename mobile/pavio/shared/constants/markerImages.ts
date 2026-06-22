import {ClosureType} from '../types/closure'
import {ImageURISource} from 'react-native'

const MARKER_IMAGES: Record<ClosureType, ImageURISource> = {
    // Bau / Verkehrsführung (amber) -> Baustellen-Marker
    construction: require('../../assets/markers/marker-construction.png'),
    maintenance: require('../../assets/markers/marker-construction.png'),
    alternating_traffic: require('../../assets/markers/marker-construction.png'),
    traffic_lights: require('../../assets/markers/marker-construction.png'),

    // Sperre / Gefahr / Stau (rot) -> Notfall-/Warn-Marker
    road_closure: require('../../assets/markers/marker-emergency.png'),
    congestion: require('../../assets/markers/marker-emergency.png'),
    hazard: require('../../assets/markers/marker-emergency.png'),

    // Veranstaltungen (lila) -> eigene Marker
    event: require('../../assets/markers/marker-event.png'),
    market: require('../../assets/markers/marker-market.png'),
    procession: require('../../assets/markers/marker-parade.png'),

    // Sonstiges (grau)
    other: require('../../assets/markers/marker-other.png'),
}

export {
    MARKER_IMAGES
}
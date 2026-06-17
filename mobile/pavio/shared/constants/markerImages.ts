import {ClosureType} from '../types/closures'
import {ImageURISource} from 'react-native'

const MARKER_IMAGES: Record<ClosureType, ImageURISource> = {
    construction: require('../../assets/markers/marker-construction.png'),
    event: require('../../assets/markers/marker-event.png'),
    market: require('../../assets/markers/marker-market.png'),
    parade: require('../../assets/markers/marker-parade.png'),
    protest: require('../../assets/markers/marker-protest.png'),
    filming: require('../../assets/markers/marker-filming.png'),
    emergency: require('../../assets/markers/marker-emergency.png'),
    other: require('../../assets/markers/marker-other.png'),
}

export {
    MARKER_IMAGES
}
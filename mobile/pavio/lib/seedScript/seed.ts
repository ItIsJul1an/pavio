import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as fs from 'fs'
import * as ngeohash from 'ngeohash'
import {ClosureType} from "../../shared/types/closure";

initializeApp({
    credential: cert('../../scripts/pavio-ccb49-firebase-adminsdk-fbsvc-726ce2c9c2.json'),
})

const db = getFirestore()

const raw = fs.readFileSync('../../scripts/OOE_20260604_155802_EventsPlannedGeoJson_1.0_AT-4_live.json', 'utf-8')
const json = JSON.parse(raw)
const features = json.features


const categoryMap: Record<string, ClosureType> = {
    'Bauarbeiten': 'construction',
    'Instandhaltungsarbeiten': 'maintenance',
    'Wechselseitige Anhaltungen': 'alternating_traffic',
    'Straßensperre': 'road_closure',
    'Ampelregelung': 'traffic_lights',
    'Überlastung': 'congestion',
    'Veranstaltung': 'event',
    'Gefährliche Fahrbedingungen': 'hazard',
}

async function seed() {
    // loop through every entry in the JSON file
    for (const feature of features) {

        // shortcut to properties and coordinates
        const props = feature.properties
        const coords = feature.geometry.coordinates[0][0]

        // GeoJSON is always [longitude, latitude]
        const longitude = coords[0]
        const latitude = coords[1]

        // map german category to our ClosureType, fallback to 'other'
        const type = categoryMap[props.category] ?? 'other'


        // debug
        if (!latitude || !longitude) {
            console.log('Skipping:', props.title, '— no coordinates')
            continue
        }

        // build the object we want to store in Firestore
        const closure = {
            title: props.title,
            description: props.description ?? '',  // ?? '' means: if null, use empty string
            type,
            latitude,
            longitude,
            geohash: ngeohash.encode(latitude, longitude, 7),  // 7 = ~150m precision
            startDate: new Date(props['start-time']),  // convert string to Date
            endDate: new Date(props['stop-time']),
            source: props.source ?? '',
        }

        // write to Firestore and log the title so we can see progress
        await db.collection('closures').add(closure)
        console.log(`✓ ${closure.title}`)
    }

    console.log('Done!')
}

// run the function
seed()


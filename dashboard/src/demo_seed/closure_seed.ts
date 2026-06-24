/**
 * Seed-Script: erstellt Demo-Sperren für alle Gemeinden.
 *
 * Voraussetzungen:
 *   - Gemeinden müssen bereits mit gemeinde_seed.ts angelegt sein.
 *   - serviceAccountKey.json liegt im dashboard-Verzeichnis.
 *
 * Ausführen:
 *   npx tsx src/demo_seed/closure_seed.ts
 *
 * Hinweis:
 *   Dieses Script ist absichtlich nicht vollständig idempotent,
 *   weil bei jedem Lauf neue zufällige Demo-Sperren entstehen.
 */

import {cert, initializeApp, type ServiceAccount} from 'firebase-admin/app'
import {FieldValue, getFirestore, Timestamp} from 'firebase-admin/firestore'
import {readFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

type Coordinate = {
    lat: number
    lng: number
}

type GeometryType = 'point' | 'line' | 'polygon'

type ClosureType =
    | 'construction'
    | 'maintenance'
    | 'alternating_traffic'
    | 'road_closure'
    | 'traffic_lights'
    | 'congestion'
    | 'event'
    | 'market'
    | 'procession'
    | 'hazard'
    | 'other'

type Municipality = {
    id: string
    name: string
    slug: string
    bezirk: string
    bundesland: string
    plz: string
    contactEmail: string
    authUid: string
    location: {
        latitude: number
        longitude: number
    }
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const serviceAccountPath = resolve(__dirname, '../../serviceAccountKey.json')
const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8')) as ServiceAccount

const firebaseConfig = {
    credential: cert(serviceAccount),
    projectId: serviceAccount.projectId,
}

const app = initializeApp(firebaseConfig)

const db = getFirestore(app)

const closureTypes: ClosureType[] = [
    'construction',
    'maintenance',
    'alternating_traffic',
    'road_closure',
    'traffic_lights',
    'congestion',
    'event',
    'market',
    'procession',
    'hazard',
    'other',
]

const geometryTypes: GeometryType[] = [
    'point',
    'line',
    'polygon',
]

const affectedModes = [
    'car',
    'bike',
    'walk',
]

const titleByType: Record<ClosureType, string[]> = {
    construction: [
        'Baustelle im Ortsgebiet',
        'Sanierung der Fahrbahn',
        'Leitungsarbeiten',
        'Asphaltierungsarbeiten',
    ],
    maintenance: [
        'Wartungsarbeiten an der Straße',
        'Instandhaltung im Straßenraum',
        'Reinigung und Wartung',
    ],
    alternating_traffic: [
        'Wechselverkehr wegen Arbeiten',
        'Einspurige Verkehrsführung',
        'Ampelgeregelter Wechselverkehr',
    ],
    road_closure: [
        'Temporäre Straßensperre',
        'Vollsperre im Ortsgebiet',
        'Sperre wegen Bauarbeiten',
    ],
    traffic_lights: [
        'Mobile Ampelregelung',
        'Temporäre Ampelanlage',
        'Ampelregelung wegen Engstelle',
    ],
    congestion: [
        'Verkehrsbehinderung',
        'Staugefahr im Ortsgebiet',
        'Behinderung durch hohes Verkehrsaufkommen',
    ],
    event: [
        'Veranstaltung im Zentrum',
        'Sperre wegen Gemeindeveranstaltung',
        'Straßensperre für Event',
    ],
    market: [
        'Wochenmarkt',
        'Markttag im Ortszentrum',
        'Sperre wegen Marktbereich',
    ],
    procession: [
        'Prozession im Ortsgebiet',
        'Umzug mit Straßensperren',
        'Festzug im Zentrum',
    ],
    hazard: [
        'Gefahrenstelle',
        'Beschädigte Fahrbahn',
        'Gefahr durch Hindernis',
    ],
    other: [
        'Sonstige Sperre',
        'Kurzfristige Verkehrsmaßnahme',
        'Lokale Einschränkung',
    ],
}

const descriptionByType: Record<ClosureType, string[]> = {
    construction: [
        'Aufgrund von Bauarbeiten kommt es in diesem Bereich zu Einschränkungen. Bitte die Beschilderung vor Ort beachten.',
        'Die Fahrbahn wird abschnittsweise saniert. Es kann zu Wartezeiten kommen.',
        'Wegen Leitungs- und Grabungsarbeiten ist mit Behinderungen zu rechnen.',
    ],
    maintenance: [
        'Im betroffenen Bereich finden Wartungs- und Instandhaltungsarbeiten statt.',
        'Die Gemeinde führt planmäßige Arbeiten im Straßenraum durch.',
    ],
    alternating_traffic: [
        'Der Verkehr wird wechselweise geführt. Bitte auf die temporäre Regelung achten.',
        'Aufgrund einer Engstelle ist nur ein Fahrstreifen befahrbar.',
    ],
    road_closure: [
        'Der Abschnitt ist vorübergehend gesperrt. Eine Zufahrt ist nur für Berechtigte möglich.',
        'Die Straße ist im markierten Bereich vollständig gesperrt.',
    ],
    traffic_lights: [
        'Eine mobile Ampelanlage regelt den Verkehr im betroffenen Bereich.',
        'Bitte längere Wartezeiten durch die temporäre Ampelregelung einplanen.',
    ],
    congestion: [
        'In diesem Bereich kann es zu Verzögerungen und Rückstau kommen.',
        'Bitte den Bereich nach Möglichkeit großräumig umfahren.',
    ],
    event: [
        'Wegen einer Veranstaltung kommt es zu temporären Straßensperren.',
        'Während der Veranstaltung ist mit erhöhtem Fußgängeraufkommen zu rechnen.',
    ],
    market: [
        'Der Bereich wird für den Marktverkehr gesperrt.',
        'Zufahrt und Parken sind während des Marktes eingeschränkt.',
    ],
    procession: [
        'Während des Umzugs kommt es zu kurzzeitigen Sperren entlang der Route.',
        'Bitte den Anweisungen der Einsatzkräfte und Ordner folgen.',
    ],
    hazard: [
        'Im markierten Bereich besteht eine Gefahrenstelle. Bitte vorsichtig fahren.',
        'Die Gefahrenstelle wurde gemeldet und wird von der Gemeinde geprüft.',
    ],
    other: [
        'Es kommt zu einer lokalen Einschränkung im Straßenraum.',
        'Bitte die örtliche Beschilderung beachten.',
    ],
}

const streetHints = [
    'Hauptstraße',
    'Bahnhofstraße',
    'Marktplatz',
    'Kirchenplatz',
    'Schulstraße',
    'Linzer Straße',
    'Gewerbepark',
    'Parkstraße',
    'Feldgasse',
    'Ringstraße',
]

const randomInt = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

const randomItem = <T>(items: T[]) => {
    return items[Math.floor(Math.random() * items.length)]
}

const randomSubset = <T>(items: T[], min: number, max: number) => {
    const shuffled = [...items].sort(() => Math.random() - 0.5)

    return shuffled.slice(0, randomInt(min, Math.min(max, items.length)))
}

/**
 * Erzeugt kleine zufällige Offsets nahe am Gemeindezentrum.
 * 0.002 bis 0.009 Grad entsprechen grob einigen hundert Metern.
 */
const randomCoordinateNear = (center: Coordinate, maxOffset = 0.009): Coordinate => {
    const latOffset = (Math.random() - 0.5) * maxOffset
    const lngOffset = (Math.random() - 0.5) * maxOffset

    return {
        lat: Number((center.lat + latOffset).toFixed(6)),
        lng: Number((center.lng + lngOffset).toFixed(6)),
    }
}

const buildLineCoordinates = (center: Coordinate): Coordinate[] => {
    const start = randomCoordinateNear(center, 0.007)
    const pointCount = randomInt(2, 4)

    const coordinates: Coordinate[] = [start]

    for (let i = 1; i < pointCount; i += 1) {
        const previous = coordinates[i - 1]

        coordinates.push({
            lat: Number((previous.lat + (Math.random() - 0.5) * 0.003).toFixed(6)),
            lng: Number((previous.lng + (Math.random() - 0.5) * 0.003).toFixed(6)),
        })
    }

    return coordinates
}

const buildPolygonCoordinates = (center: Coordinate): Coordinate[] => {
    const polygonCenter = randomCoordinateNear(center, 0.006)
    const radiusLat = 0.001 + Math.random() * 0.0018
    const radiusLng = 0.001 + Math.random() * 0.0018

    return [
        {
            lat: Number((polygonCenter.lat + radiusLat).toFixed(6)),
            lng: Number((polygonCenter.lng - radiusLng).toFixed(6)),
        },
        {
            lat: Number((polygonCenter.lat + radiusLat).toFixed(6)),
            lng: Number((polygonCenter.lng + radiusLng).toFixed(6)),
        },
        {
            lat: Number((polygonCenter.lat - radiusLat).toFixed(6)),
            lng: Number((polygonCenter.lng + radiusLng).toFixed(6)),
        },
        {
            lat: Number((polygonCenter.lat - radiusLat).toFixed(6)),
            lng: Number((polygonCenter.lng - radiusLng).toFixed(6)),
        },
    ]
}

const buildClosureCoordinates = (geometryType: GeometryType, center: Coordinate): Coordinate[] => {
    if (geometryType === 'point') return [randomCoordinateNear(center)]

    if (geometryType === 'line') return buildLineCoordinates(center)

    return buildPolygonCoordinates(center)
}

const buildAlternativeRoute = (center: Coordinate, closureCoordinates: Coordinate[]) => {
    const shouldAddAlternativeRoute = Math.random() < 0.48

    if (!shouldAddAlternativeRoute) {
        return null
    }

    const routeStart = closureCoordinates[0] ?? randomCoordinateNear(center)
    const routeEnd = closureCoordinates[closureCoordinates.length - 1] ?? randomCoordinateNear(center)

    const viaOne = randomCoordinateNear(center, 0.014)
    const viaTwo = Math.random() < 0.55 ? randomCoordinateNear(center, 0.014) : null

    return {
        description: randomItem([
            'Empfohlene Umfahrung über die ausgeschilderte Nebenroute.',
            'Bitte die lokale Umleitung über Nebenstraßen nutzen.',
            'Die Gemeinde empfiehlt, den gesperrten Bereich kleinräumig zu umfahren.',
            'Umleitung ist vor Ort beschildert.',
        ]),
        coordinates: viaTwo
            ? [routeStart, viaOne, viaTwo, routeEnd]
            : [routeStart, viaOne, routeEnd],
        verifiedByMunicipality: Math.random() < 0.82,
    }
}

const buildDateRange = () => {
    const now = new Date()

    const start = new Date(now)
    start.setDate(now.getDate() + randomInt(-8, 18))
    start.setHours(randomInt(6, 10), randomItem([0, 15, 30, 45]), 0, 0)

    const end = new Date(start)
    end.setDate(start.getDate() + randomInt(1, 28))
    end.setHours(randomInt(15, 20), randomItem([0, 15, 30, 45]), 0, 0)

    return {
        startDate: Timestamp.fromDate(start),
        endDate: Timestamp.fromDate(end),
    }
}

const buildClosure = (municipality: Municipality) => {
    const center: Coordinate = {
        lat: municipality.location.latitude,
        lng: municipality.location.longitude,
    }

    const geometryType = randomItem(geometryTypes)
    const type = randomItem(closureTypes)
    const coordinates = buildClosureCoordinates(geometryType, center)
    const primaryCoordinate = coordinates[0]
    const street = randomItem(streetHints)
    const {startDate, endDate} = buildDateRange()
    const alternativeRoute = buildAlternativeRoute(center, coordinates)

    return {
        address: `${street}, ${municipality.plz} ${municipality.name}, Österreich`,
        affectedModes: randomSubset(affectedModes, 1, 3),
        alternativeRoute,
        coordinates,
        createdAt: FieldValue.serverTimestamp(),
        createdBy: municipality.authUid,
        createdByEmail: municipality.contactEmail,
        description: randomItem(descriptionByType[type]),
        endDate,
        gemeindeId: municipality.slug,
        gemeindeName: municipality.name,
        geometryType,
        latitude: primaryCoordinate.lat,
        longitude: primaryCoordinate.lng,
        photoUrls: [],
        source: `Gemeinde ${municipality.name}`,
        startDate,
        title: randomItem(titleByType[type]),
        type,
        updatedAt: FieldValue.serverTimestamp(),
    }
}

const seed = async () => {
    const municipalitySnapshot = await db.collection('municipality').get()

    if (municipalitySnapshot.empty) {
        console.log('Keine Gemeinden gefunden. Bitte zuerst gemeinde_seed.ts ausführen.')
        return
    }

    const municipalities = municipalitySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    })) as Municipality[]

    console.log(`Erstelle Demo-Sperren fuer ${municipalities.length} Gemeinden...\n`)

    let totalClosures = 0
    let batch = db.batch()
    let batchOperations = 0

    for (const municipality of municipalities) {
        if (!municipality.authUid || !municipality.location) {
            console.log(`  ! ${municipality.name} übersprungen: authUid oder location fehlt.`)
            continue
        }

        const closureCount = randomInt(2, 5)

        for (let i = 0; i < closureCount; i += 1) {
            const closureRef = db.collection('closures').doc()
            const closure = buildClosure(municipality)

            batch.set(closureRef, closure)

            batchOperations += 1
            totalClosures += 1

            if (batchOperations >= 450) {
                await batch.commit()
                batch = db.batch()
                batchOperations = 0
            }
        }

        console.log(`  ✓ ${municipality.name.padEnd(24)} ${closureCount} Sperren`)
    }

    if (batchOperations > 0) await batch.commit()

    console.log(`\nFertig. ${totalClosures} Demo-Sperren erstellt.`)
}

seed()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('\nSeeding fehlgeschlagen:', err)
        process.exit(1)
    })
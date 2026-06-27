/**
 * @fileoverview Typdefinitionen für Straßensperren und Verkehrshindernisse
 *
 * Dieses Modul definiert alle Typen rund um Closures (Sperren), die in der App
 * verwendet werden. Closures können verschiedene Arten von Verkehrsbehinderungen
 * darstellen, von Baustellen über Veranstaltungen bis hin zu Gefahrenstellen.
 *
 * @module types/closure
 */

/**
 * Art der Straßensperre oder Verkehrsbehinderung.
 *
 * Wird zur Kategorisierung und visuellen Darstellung verwendet.
 *
 * @typedef {string} ClosureType
 *
 * @example
 * ```typescript
 * const closure: Closure = {
 *   type: 'construction', // Baustelle
 *   // ...
 * };
 * ```
 */
type ClosureType =
    | 'construction'        // Baustelle
    | 'maintenance'         // Wartungsarbeiten
    | 'alternating_traffic' // Wechselverkehr / Einbahnregelung
    | 'road_closure'        // Vollständige Straßensperre
    | 'traffic_lights'      // Ampelregelung
    | 'congestion'          // Stau / Verkehrsüberlastung
    | 'event'               // Veranstaltung (allgemein)
    | 'market'              // Markt (z.B. Wochenmarkt)
    | 'procession'          // Umzug / Prozession
    | 'hazard'              // Gefahrenstelle
    | 'other'               // Sonstige Behinderung

/**
 * Status der Befahrbarkeit für ein bestimmtes Verkehrsmittel.
 *
 * Gibt an, wie stark ein Verkehrsmittel von einer Sperre betroffen ist.
 *
 * @typedef {string} ImpactStatus
 *
 * - `'blocked'` - Vollständig gesperrt, Durchfahrt nicht möglich
 * - `'limited'` - Eingeschränkt befahrbar (z.B. Umleitung, Wartezeit)
 * - `'free'` - Nicht betroffen, normale Durchfahrt möglich
 */
type ImpactStatus = 'blocked' | 'limited' | 'free'

/**
 * Unterstützte Verkehrsmittel für die Impact-Analyse.
 *
 * @typedef {string} TransportMode
 *
 * - `'car'` - PKW / Auto
 * - `'bike'` - Fahrrad
 * - `'walk'` - Fußgänger
 */
type TransportMode = 'car' | 'bike' | 'walk'

/**
 * Auswirkung einer Sperre auf ein bestimmtes Verkehrsmittel.
 *
 * Ermöglicht differenzierte Darstellung der Betroffenheit
 * (z.B. Straße für Autos gesperrt, aber Radweg offen).
 *
 * @interface ClosureImpact
 *
 * @example
 * ```typescript
 * const impacts: ClosureImpact[] = [
 *   { mode: 'car', label: 'PKW', status: 'blocked' },
 *   { mode: 'bike', label: 'Fahrrad', status: 'free' },
 *   { mode: 'walk', label: 'Fußgänger', status: 'limited' },
 * ];
 * ```
 */
interface ClosureImpact {
    /** Betroffenes Verkehrsmittel */
    mode: TransportMode
    /** Anzeige-Label für das Verkehrsmittel (lokalisiert) */
    label: string
    /** Befahrbarkeitsstatus für dieses Verkehrsmittel */
    status: ImpactStatus
}

/**
 * Vollständige Datenstruktur einer Straßensperre.
 *
 * Repräsentiert alle Informationen zu einer Verkehrsbehinderung,
 * wie sie aus Firestore geladen und in der App angezeigt wird.
 *
 * @interface Closure
 *
 * @example
 * ```typescript
 * const baustelle: Closure = {
 *   id: 'closure_123',
 *   title: 'Kanalsanierung Hauptstraße',
 *   description: 'Vollsperre wegen Kanalarbeiten',
 *   type: 'construction',
 *   latitude: 48.2082,
 *   longitude: 16.3738,
 *   geometryType: 'point',
 *   dateRange: '15.03. – 30.04.2024',
 *   startDate: new Date('2024-03-15'),
 *   endDate: new Date('2024-04-30'),
 *   source: 'Gemeinde-Dashboard',
 *   geohash: 'u2edk5',
 *   impacts: [
 *     { mode: 'car', label: 'PKW', status: 'blocked' },
 *     { mode: 'bike', label: 'Fahrrad', status: 'limited' },
 *   ],
 *   alternativeRoute: {
 *     description: 'Umfahrung über Nebenstraße',
 *     coordinates: [...],
 *     verifiedByMunicipality: true
 *   }
 * };
 * ```
 */
interface Closure {
    /** Eindeutige ID der Sperre (Firestore Document ID) */
    id: string
    /** Kurztitel der Sperre für Listenansichten und Marker */
    title: string
    /** Ausführliche Beschreibung der Sperre */
    description: string
    /** Kategorie/Art der Sperre */
    type: ClosureType
    /** Breitengrad des Mittelpunkts (WGS84) */
    latitude: number
    /** Längengrad des Mittelpunkts (WGS84) */
    longitude: number
    /**
     * Polygon-Koordinaten für flächige Sperren.
     * Wird bei `geometryType: 'polygon'` verwendet.
     */
    polygon?: LatLng[]
    /**
     * Linien-Koordinaten für Straßen-/Routensperren.
     * Wird bei `geometryType: 'line'` verwendet.
     */
    coordinates?: LatLng[]
    /**
     * Geometrietyp der Sperre.
     * - `'point'`: Einzelner Punkt (Standard)
     * - `'line'`: Linie/Straßenabschnitt
     * - `'polygon'`: Fläche/Bereich
     */
    geometryType?: 'point' | 'line' | 'polygon'
    /** Formatierter Datumsbereich für Anzeige (z.B. "15.03. – 30.04.") */
    dateRange?: string
    /** Startdatum der Sperre */
    startDate?: Date
    /** Enddatum der Sperre */
    endDate?: Date
    /** Anzeigetext für verbleibende Zeit (z.B. "Noch 5 Tage") */
    remainingLabel?: string
    /** Datenquelle der Sperre (z.B. "Gemeinde-Dashboard", "ASFINAG") */
    source?: string
    /** Detaillierte Auswirkungen auf verschiedene Verkehrsmittel */
    impacts?: ClosureImpact[]
    /** Foto-URLs von der Gemeinde für visuelle Dokumentation */
    photoUrls?: string[]
    /** Handelt es sich um ein wiederkehrendes Ereignis? */
    isRecurring?: boolean
    /** Wiederholungsmuster (z.B. 'weekly', 'monthly') */
    recurrencePattern?: string
    /**
     * Empfohlene Alternativroute zur Umfahrung.
     * Wird typischerweise von Gemeinden bereitgestellt.
     */
    alternativeRoute?: {
        /** Textuelle Beschreibung der Umfahrung */
        description?: string
        /** Koordinatenpunkte der Umfahrungsroute */
        coordinates: LatLng[]
        /** Wurde die Route von der Gemeinde verifiziert? */
        verifiedByMunicipality?: boolean
    }
    /** Geohash für räumliche Indexierung und schnelle Abfragen */
    geohash: string
}

/**
 * Geografische Koordinate im WGS84-Format.
 *
 * Standard-Koordinatenformat für alle geografischen Punkte in der App.
 *
 * @interface LatLng
 *
 * @example
 * ```typescript
 * const wien: LatLng = {
 *   latitude: 48.2082,
 *   longitude: 16.3738
 * };
 * ```
 */
interface LatLng {
    /** Breitengrad in Dezimalgrad (-90 bis +90) */
    latitude: number
    /** Längengrad in Dezimalgrad (-180 bis +180) */
    longitude: number
}

/**
 * Konfiguration für die Darstellung eines Closure-Markers auf der Karte.
 *
 * Definiert das visuelle Erscheinungsbild basierend auf dem Closure-Typ.
 *
 * @interface ClosureMarkerConfig
 *
 * @example
 * ```typescript
 * const constructionConfig: ClosureMarkerConfig = {
 *   type: 'construction',
 *   icon: 'construction',
 *   color: '#ffffff',
 *   backgroundColor: '#f59e0b',
 *   borderColor: '#d97706',
 *   label: 'Baustelle'
 * };
 * ```
 */
interface ClosureMarkerConfig {
    /** Closure-Typ für den diese Konfiguration gilt */
    type: ClosureType
    /** Icon-Name (z.B.: Lucide-Icon) */
    icon: string
    /** Icon-Farbe (Hex) */
    color: string
    /** Hintergrundfarbe des Markers (Hex) */
    backgroundColor: string
    /** Rahmenfarbe des Markers (Hex) */
    borderColor: string
    /** Anzeige-Label für die Legende */
    label: string
}

export {
    ClosureType,
    ImpactStatus,
    TransportMode,
    ClosureImpact,
    Closure,
    ClosureMarkerConfig,
    LatLng
}
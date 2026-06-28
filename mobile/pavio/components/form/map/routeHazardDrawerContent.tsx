/**
 * @fileoverview Drawer-Inhalt für Routengefahren und Sperren.
 *
 * Diese Komponente zeigt detaillierte Informationen zu Straßensperren,
 * Baustellen und anderen Hindernissen auf einer Route an. Sie wird
 * im unteren Drawer auf dem Kartenscreen angezeigt, wenn eine Route
 * von Sperren betroffen ist.
 *
 * Features:
 * - **Mehrere Sperren**: Pagination bei mehreren betroffenen Sperren
 * - **Gemeinde-Sperren**: Erweiterte Infos mit Fotos und Umfahrungsempfehlungen
 * - **ASFINAG-Sperren**: Basis-Informationen aus offiziellen Quellen
 * - **Teilen**: Sperren können mit anderen geteilt werden
 * - **Aktionen**: Alternative Navigation starten oder Route speichern
 *
 * @module components/form/map/RouteHazardDrawerContent
 */

import React, {useState} from 'react'
import {View, Text, Pressable, StyleSheet, Alert, Share, ScrollView, Image, Dimensions} from 'react-native'
import {
    Bookmark,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Navigation,
    Route,
    Share2,
    ShieldCheck,
    AlertTriangle,
    Info,
} from 'lucide-react-native'
import type {RouteInfo} from '../../../shared/types/routeInfo'
import type {ClosureType} from '../../../shared/types/closure'
import {
    buildRouteHazardShareMessage,
    buildRouteHazardShareTitle,
    getRouteHazardShareUrl
} from '../../../shared/utils/routeHazardShare'
import {formatDistanceToNow, isFuture} from 'date-fns'
import {de} from 'date-fns/locale'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import type {Theme} from "../../../shared/theme/types";

/**
 * Props für die RouteHazardDrawerContent-Komponente.
 */
interface RouteHazardDrawerContentProps {
    /** Die aktuelle Route mit allen betroffenen Sperren */
    route: RouteInfo
    /** Optional: Callback zum Starten einer alternativen Navigation */
    onStartAlternativeNavigation?: () => void
    /** Optional: Callback zum Speichern der Route */
    onSaveRoute?: () => void
}

/**
 * Berechnet das verbleibende Zeit-Label für eine Sperre.
 *
 * Verwendet date-fns für lokalisierte, relative Zeitangaben.
 * Gibt null zurück, wenn kein Enddatum vorhanden oder bereits vergangen.
 *
 * @param endDate - Enddatum der Sperre (optional)
 * @returns Lokalisierter String wie "Noch 2 Tage" oder null
 *
 * @example
 * calculateRemainingLabel(new Date('2024-12-31'))
 * // => "Noch 3 Tage" (abhängig vom aktuellen Datum)
 */
const calculateRemainingLabel = (endDate?: Date): string | null => {
    if (!endDate) return null

    const end = new Date(endDate)
    if (!isFuture(end)) return null

    return `Noch ${formatDistanceToNow(end, {locale: de})}`
}

/**
 * Mapping von Sperren-Typen zu deutschen Labels.
 * Wird für die Anzeige im Typ-Badge verwendet.
 */
const TYPE_LABELS: Record<ClosureType, string> = {
    construction: 'Baustelle',
    maintenance: 'Wartung',
    alternating_traffic: 'Wechselverkehr',
    road_closure: 'Straßensperre',
    traffic_lights: 'Ampelregelung',
    congestion: 'Stau',
    event: 'Veranstaltung',
    market: 'Markt',
    procession: 'Umzug',
    hazard: 'Gefahr',
    other: 'Hinweis',
}

/**
 * Farbschema für verschiedene Sperren-Typen.
 * Definiert Hintergrund- und Textfarbe für das Typ-Badge.
 *
 * - Gelb: Bauarbeiten, Wartung, Wechselverkehr, Ampelregelung
 * - Rot: Vollsperren, Stau, Gefahren
 * - Violett: Veranstaltungen, Märkte, Umzüge
 * - Grau: Sonstige Hinweise
 */
const TYPE_COLORS: Record<ClosureType, { bg: string; text: string }> = {
    construction: {bg: '#fef3c7', text: '#b45309'},
    maintenance: {bg: '#fef3c7', text: '#b45309'},
    alternating_traffic: {bg: '#fef3c7', text: '#b45309'},
    road_closure: {bg: '#fee2e2', text: '#dc2626'},
    traffic_lights: {bg: '#fef3c7', text: '#b45309'},
    congestion: {bg: '#fee2e2', text: '#dc2626'},
    event: {bg: '#ede9fe', text: '#7c3aed'},
    market: {bg: '#ede9fe', text: '#7c3aed'},
    procession: {bg: '#ede9fe', text: '#7c3aed'},
    hazard: {bg: '#fee2e2', text: '#dc2626'},
    other: {bg: '#f3f4f6', text: '#6b7280'},
}

/**
 * Mapping von Geometrie-Typen zu deutschen Labels.
 * Erklärt dem Benutzer die räumliche Ausdehnung der Sperre.
 */
const GEOMETRY_LABELS: Record<string, string> = {
    point: 'Punkt',
    line: 'Straßenstück',
    polygon: 'Fläche',
}

/** Bildschirmbreite für Foto-Größenberechnung */
const {width: SCREEN_WIDTH} = Dimensions.get('window')

/** Breite der Fotos im horizontalen Scroll-Container */
const PHOTO_WIDTH = SCREEN_WIDTH - 44 - 16 // container padding - gap

/**
 * Drawer-Inhalt zur Anzeige von Routengefahren und Sperren.
 *
 * Diese Komponente zeigt alle relevanten Informationen zu Sperren
 * auf der aktuellen Route an. Bei mehreren Sperren kann zwischen
 * diesen navigiert werden.
 *
 * Die Darstellung unterscheidet zwischen:
 * - **Gemeinde-Sperren**: Reichhaltige Infos mit Fotos, Beschreibung,
 *   Umfahrungsempfehlung und verifiziertem Badge
 * - **ASFINAG-Sperren**: Basis-Informationen (Titel, Zeitraum, Typ)
 *
 * @param props - Komponenten-Props
 * @returns Der Drawer-Inhalt oder null wenn keine Sperren vorhanden
 *
 * @example
 * ```tsx
 * <RouteHazardDrawerContent
 *   route={currentRoute}
 *   onStartAlternativeNavigation={() => navigation.startAlternative()}
 *   onSaveRoute={() => saveRouteToFirestore()}
 * />
 * ```
 */
const RouteHazardDrawerContent = ({
                                      route,
                                      onStartAlternativeNavigation,
                                      onSaveRoute,
                                  }: RouteHazardDrawerContentProps) => {

    /** Liste aller Sperren, die diese Route betreffen */
    const affectedClosures = route.affectedClosures ?? []

    /** Index der aktuell angezeigten Sperre (für Pagination) */
    const [currentIndex, setCurrentIndex] = useState(0)

    // Keine Sperren = nichts anzeigen
    if (affectedClosures.length === 0) return null

    /** Die aktuell angezeigte Sperre */
    const closure = affectedClosures[currentIndex]

    /** Ob mehrere Sperren vorhanden sind (für Pagination-UI) */
    const hasMultipleClosures = affectedClosures.length > 1

    /** Farbschema für den Sperren-Typ */
    const typeColors = TYPE_COLORS[closure.type] ?? TYPE_COLORS.other

    /** Verbleibende Zeit bis zum Ende der Sperre */
    const remainingLabel = calculateRemainingLabel(closure.endDate)

    /** Ob es sich um eine Gemeinde-Sperre mit erweiterten Infos handelt */
    const isMunicipalityClosure = typeof closure.source === 'string' && closure.source.startsWith('Gemeinde')

    /** Ob Fotos verfügbar sind */
    const hasPhotos = (closure.photoUrls?.length ?? 0) > 0

    /** Ob eine Umfahrungsempfehlung verfügbar ist */
    const hasAlternativeRoute = closure.alternativeRoute && closure.alternativeRoute.coordinates.length > 0

    /** Ob Auswirkungen auf Verkehrsmodi dokumentiert sind */
    const hasImpacts = (closure.impacts?.length ?? 0) > 0

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /**
     * Navigiert zur vorherigen Sperre in der Liste.
     * Springt am Anfang zum Ende (zirkulär).
     */
    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev > 0 ? prev - 1 : affectedClosures.length - 1))
    }

    /**
     * Navigiert zur nächsten Sperre in der Liste.
     * Springt am Ende zum Anfang (zirkulär).
     */
    const handleNext = () => {
        setCurrentIndex((prev) => (prev < affectedClosures.length - 1 ? prev + 1 : 0))
    }

    /**
     * Teilt die aktuelle Sperre über die native Share-API.
     *
     * Erstellt eine formatierte Nachricht mit allen relevanten
     * Informationen und einem Link zur App.
     */
    const handleShareClosure = async () => {
        try {
            await Share.share({
                title: buildRouteHazardShareTitle(closure),
                message: buildRouteHazardShareMessage({
                    route,
                    closure,
                    affectedClosuresCount: affectedClosures.length,
                }),
                url: getRouteHazardShareUrl(),
            })
        } catch {
            Alert.alert(
                'Teilen nicht möglich',
                'Die Blockade konnte gerade nicht geteilt werden. Bitte versuche es erneut.'
            )
        }
    }

    return (
        <View style={styles.container}>

            {/* ==================== Pagination für mehrere Sperren ==================== */}
            {
                hasMultipleClosures && (
                    <View style={styles.paginationContainer}>
                        <Pressable style={styles.paginationButton}
                                   hitSlop={8}
                                   onPress={handlePrevious}
                                   accessibilityLabel='Vorherige Sperre'>
                            <ChevronLeft size={20} color='#374151'/>
                        </Pressable>

                        <View style={styles.paginationInfo}>
                            <AlertTriangle size={14} color='#b45309'/>
                            <Text style={styles.paginationText}>
                                Sperre {currentIndex + 1} von {affectedClosures.length}
                            </Text>
                        </View>

                        <Pressable style={styles.paginationButton}
                                   hitSlop={8}
                                   onPress={handleNext}
                                   accessibilityLabel='Nächste Sperre'>
                            <ChevronRight size={20} color='#374151'/>
                        </Pressable>
                    </View>
                )
            }

            {/* ==================== Header mit Badges und Share-Button ==================== */}
            <View style={styles.headerRow}>
                <View style={styles.badgesRow}>
                    {/* Typ-Badge (z.B. "Baustelle", "Straßensperre") */}
                    <View style={[styles.typeBadge, {backgroundColor: typeColors.bg}]}>
                        <Text style={[styles.typeBadgeText, {color: typeColors.text}]}>
                            {TYPE_LABELS[closure.type] ?? 'Hinweis'}
                        </Text>
                    </View>

                    {/* Verifizierungs-Badge (Gemeinde oder ASFINAG) */}
                    <View style={styles.verifiedBadge}>
                        <ShieldCheck size={12} color='#059669'/>
                        <Text style={styles.verifiedBadgeText}>
                            {isMunicipalityClosure ? 'Gemeinde-Sperre' : 'ASFINAG'}
                        </Text>
                    </View>
                </View>

                {/* Share-Button */}
                <Pressable style={styles.shareButton}
                           hitSlop={10}
                           onPress={handleShareClosure}
                           accessibilityRole='button'
                           accessibilityLabel='Blockade teilen'>
                    <Share2 size={18} color='#6b7280'/>
                </Pressable>
            </View>

            {/* ==================== Titel der Sperre ==================== */}
            <Text style={styles.title}>{closure.title}</Text>

            {/* ==================== Meta-Informationen (Datum, Geometrie, etc.) ==================== */}
            <View style={styles.metaRow}>
                {/* Zeitraum-Chip */}
                {
                    closure.dateRange && (
                        <View style={styles.metaChip}>
                            <CalendarDays size={14} color='#6b7280'/>
                            <Text style={styles.metaChipText}>{closure.dateRange}</Text>
                        </View>
                    )
                }

                {/* Verbleibende Zeit-Chip (rot hervorgehoben) */}
                {
                    remainingLabel && (
                        <View style={styles.remainingChip}>
                            <Text style={styles.remainingChipText}>{remainingLabel}</Text>
                        </View>
                    )
                }

                {/* Geometrie-Typ-Chip (Punkt, Linie, Fläche) */}
                {
                    closure.geometryType && (
                        <View style={styles.metaChip}>
                            <MapPin size={14} color='#6b7280'/>
                            <Text style={styles.metaChipText}>
                                {GEOMETRY_LABELS[closure.geometryType] ?? closure.geometryType}
                            </Text>
                        </View>
                    )
                }
            </View>

            {/* ==================== Beschreibung ==================== */}
            {
                closure.description ? (
                    <Text style={styles.description}>{closure.description}</Text>
                ) : (
                    <Text style={styles.noDescription}>Keine Beschreibung verfügbar.</Text>
                )
            }

            {/* ==================== Quellenangabe ==================== */}
            {
                closure.source && (
                    <Text style={styles.source}>Quelle: {closure.source}</Text>
                )
            }

            {/* ==================== Fotos (nur bei Gemeinde-Sperren) ==================== */}
            {
                hasPhotos && (
                    <View style={styles.photosSection}>
                        <Text style={styles.sectionLabel}>FOTOS</Text>
                        <ScrollView horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.photosContainer}>
                            {
                                closure.photoUrls!.map((photoUrl, index) => (
                                    <Image key={`photo-${index}`}
                                           source={{uri: photoUrl}}
                                           style={styles.photo}
                                           resizeMode='cover'/>
                                ))
                            }
                        </ScrollView>
                    </View>
                )
            }

            {/* ==================== Umfahrungsempfehlung (nur bei Gemeinde-Sperren) ==================== */}
            {
                hasAlternativeRoute && (
                    <View style={styles.alternativeRouteSection}>
                        <View style={styles.alternativeRouteHeader}>
                            <Route size={16} color='#059669'/>
                            <Text style={styles.alternativeRouteTitle}>Empfohlene Umfahrung</Text>
                            {/* Verifiziert-Badge wenn von Gemeinde bestätigt */}
                            {
                                closure.alternativeRoute!.verifiedByMunicipality && (
                                    <View style={styles.verifiedSmallBadge}>
                                        <ShieldCheck size={10} color='#059669'/>
                                    </View>
                                )
                            }
                        </View>

                        {/* Beschreibung der Umfahrung */}
                        {
                            closure.alternativeRoute!.description && (
                                <Text style={styles.alternativeRouteDescription}>
                                    {closure.alternativeRoute!.description}
                                </Text>
                            )
                        }

                        {/* Anzahl der Wegpunkte */}
                        <View style={styles.alternativeRouteInfo}>
                            <MapPin size={14} color='#6b7280'/>
                            <Text style={styles.alternativeRouteInfoText}>
                                {closure.alternativeRoute!.coordinates.length} Wegpunkte
                            </Text>
                        </View>
                    </View>
                )
            }

            {/* ==================== Hinweis für minimale Sperren (z.B. ASFINAG) ==================== */}
            {
                !isMunicipalityClosure && !hasImpacts && !hasAlternativeRoute && (
                    <View style={styles.minimalInfoNotice}>
                        <Info size={16} color='#6b7280'/>
                        <Text style={styles.minimalInfoText}>
                            Diese Meldung enthält nur Basisinformationen.
                        </Text>
                    </View>
                )
            }

            {/* ==================== Aktions-Buttons ==================== */}
            {
                (onStartAlternativeNavigation || onSaveRoute) && (
                    <>
                        <View style={styles.divider}/>
                        <View style={styles.actions}>
                            {/* Alternative Navigation starten */}
                            {
                                onStartAlternativeNavigation && (
                                    <Pressable style={styles.primaryButton} onPress={onStartAlternativeNavigation}>
                                        <Navigation size={18} color='#ffffff'/>
                                        <Text style={styles.primaryButtonText}>Alternative Navigation starten</Text>
                                    </Pressable>
                                )
                            }

                            {/* Route speichern */}
                            {
                                onSaveRoute && (
                                    <Pressable style={styles.secondaryButton} onPress={onSaveRoute}>
                                        <Bookmark size={18} color='#111111'/>
                                        <Text style={styles.secondaryButtonText}>Route speichern</Text>
                                    </Pressable>
                                )
                            }
                        </View>
                    </>
                )
            }
        </View>
    )
}

/**
 * StyleSheet für die RouteHazardDrawerContent-Komponente.
 *
 * Organisiert in logische Gruppen:
 * - Container & Layout
 * - Pagination
 * - Header & Badges
 * - Meta-Informationen
 * - Inhaltsbereich (Beschreibung, Fotos, etc.)
 * - Aktions-Buttons
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
    // ==================== Container & Layout ====================

    /** Scroll-Container für den gesamten Inhalt */
    scrollContainer: {
        flex: 1,
    },

    /** Haupt-Container mit Padding */
    container: {
        paddingHorizontal: 22,
        paddingTop: 4,
        paddingBottom: 28,
    },

    // ==================== Pagination ====================

    /** Container für die Sperren-Navigation bei mehreren Sperren */
    paginationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fffbeb',
        borderRadius: 12,
        padding: 10,
        marginBottom: 16,
    },

    /** Vor/Zurück-Buttons in der Pagination */
    paginationButton: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },

    /** Container für "Sperre X von Y" Anzeige */
    paginationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    /** Text-Style für Pagination-Info */
    paginationText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#92400e',
    },

    // ==================== Header & Badges ====================

    /** Header-Zeile mit Badges links und Share-Button rechts */
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },

    /** Container für die Badge-Reihe */
    badgesRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
    },

    /** Typ-Badge (z.B. "Baustelle") */
    typeBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },

    /** Text im Typ-Badge */
    typeBadgeText: {
        fontSize: 12,
        fontWeight: '800',
    },

    /** Verifizierungs-Badge (grün) */
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#d1fae5',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 10,
    },

    /** Text im Verifizierungs-Badge */
    verifiedBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#059669',
    },

    /** Runder Share-Button */
    shareButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f9fafb',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // ==================== Titel ====================

    /** Haupttitel der Sperre */
    title: {
        fontSize: 24,
        fontWeight: '900',
        color: theme.colors.text,
        lineHeight: 30,
    },

    // ==================== Meta-Informationen ====================

    /** Container für Meta-Chips (Datum, Geometrie, etc.) */
    metaRow: {
        marginTop: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
    },

    /** Standard Meta-Chip */
    metaChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: theme.colors.surface,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 10,
    },

    /** Text in Meta-Chips */
    metaChipText: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        fontWeight: '600',
    },

    /** Verbleibende-Zeit-Chip (rot/rosa Hintergrund) */
    remainingChip: {
        backgroundColor: theme.colors.surface,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 10,
    },

    /** Text im Verbleibende-Zeit-Chip */
    remainingChipText: {
        fontSize: 12,
        color: theme.colors.error,
        fontWeight: '800',
    },

    // ==================== Beschreibung & Quelle ====================

    /** Beschreibungstext */
    description: {
        fontSize: 14,
        lineHeight: 22,
        color: theme.colors.textSecondary,
        marginTop: 18,
    },

    /** Platzhalter wenn keine Beschreibung vorhanden */
    noDescription: {
        fontSize: 14,
        lineHeight: 22,
        color: theme.colors.text,
        fontStyle: 'italic',
        marginTop: 18,
    },

    /** Quellenangabe */
    source: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 8,
    },

    // ==================== Fotos-Sektion ====================

    /** Container für den Fotos-Bereich */
    photosSection: {
        marginTop: 20,
    },

    /** Überschrift für Sektionen (z.B. "FOTOS") */
    sectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: 1,
        marginBottom: 12,
    },

    /** Horizontaler Scroll-Container für Fotos */
    photosContainer: {
        gap: 10,
    },

    /** Einzelnes Foto */
    photo: {
        width: PHOTO_WIDTH * 0.7,
        height: 140,
        borderRadius: 12,
        backgroundColor: theme.colors.surface,
    },

    // ==================== Impacts-Sektion (falls vorhanden) ====================

    /** Container für den Impacts-Bereich */
    impactsSection: {
        marginTop: 20,
    },

    /** Grid-Layout für Impact-Karten */
    impactGrid: {
        flexDirection: 'row',
        gap: 8,
    },

    /** Einzelne Impact-Karte */
    impactCard: {
        flex: 1,
        minHeight: 82,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },

    /** Impact-Karte: Gesperrt (rot) */
    impactBlocked: {
        backgroundColor: theme.colors.error,
        borderColor: theme.colors.border,
    },

    /** Impact-Karte: Eingeschränkt (orange) */
    impactLimited: {
        backgroundColor: theme.colors.warning,
        borderColor: theme.colors.border,
    },

    /** Impact-Karte: Frei (weiß) */
    impactFree: {
        backgroundColor: theme.colors.warning,
        borderColor: theme.colors.border,
    },

    /** Label in Impact-Karten */
    impactLabel: {
        marginTop: 5,
        fontSize: 11,
        color: '#6b7280',
        fontWeight: '600',
    },

    /** Status-Text in Impact-Karten */
    impactStatus: {
        marginTop: 2,
        fontSize: 12,
        fontWeight: '900',
    },

    /** Status-Text: Gesperrt */
    impactStatusBlocked: {
        color: '#dc2626',
    },

    /** Status-Text: Eingeschränkt */
    impactStatusLimited: {
        color: '#b45309',
    },

    /** Status-Text: Frei */
    impactStatusFree: {
        color: '#374151',
    },

    // ==================== Umfahrungsempfehlung ====================

    /** Container für die Umfahrungsempfehlung (grüner Hintergrund) */
    alternativeRouteSection: {
        marginTop: 20,
        backgroundColor: '#ecfdf5',
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: '#d1fae5',
    },

    /** Header der Umfahrungssektion */
    alternativeRouteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    /** Titel "Empfohlene Umfahrung" */
    alternativeRouteTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#065f46',
        flex: 1,
    },

    /** Kleines Verifiziert-Badge */
    verifiedSmallBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#d1fae5',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /** Beschreibungstext der Umfahrung */
    alternativeRouteDescription: {
        fontSize: 13,
        lineHeight: 20,
        color: '#047857',
        marginTop: 10,
    },

    /** Info-Zeile (Wegpunkte) */
    alternativeRouteInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10,
    },

    /** Text in der Info-Zeile */
    alternativeRouteInfoText: {
        fontSize: 12,
        color: '#6b7280',
        fontWeight: '600',
    },

    // ==================== Hinweis für minimale Sperren ====================

    /** Container für den "Nur Basisinformationen" Hinweis */
    minimalInfoNotice: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#f9fafb',
        borderRadius: 12,
        padding: 12,
    },

    /** Text im Hinweis-Container */
    minimalInfoText: {
        flex: 1,
        fontSize: 13,
        color: '#6b7280',
        fontWeight: '500',
    },

    // ==================== Aktions-Buttons ====================

    /** Trennlinie über den Buttons */
    divider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginTop: 24,
        marginBottom: 18,
    },

    /** Container für die Aktions-Buttons */
    actions: {
        gap: 12,
    },

    /** Primärer Button (dunkel, z.B. "Navigation starten") */
    primaryButton: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#111111',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
    },

    /** Text im primären Button */
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '800',
    },

    /** Sekundärer Button (hell mit Border, z.B. "Route speichern") */
    secondaryButton: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
    },

    /** Text im sekundären Button */
    secondaryButtonText: {
        color: '#111111',
        fontSize: 15,
        fontWeight: '700',
    },
})

export {
    RouteHazardDrawerContent
}
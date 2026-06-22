import React, {useState} from 'react'
import {View, Text, Pressable, StyleSheet, Alert, Share, ScrollView, Image, Dimensions} from 'react-native'
import {
    Bookmark,
    CalendarDays,
    Car,
    ChevronLeft,
    ChevronRight,
    Construction,
    Footprints,
    Bike,
    MapPin,
    Navigation,
    Route,
    Share2,
    ShieldCheck,
    AlertTriangle,
    Info,
} from 'lucide-react-native'
import type {RouteInfo} from '../../../shared/types/routeInfo'
import type {ClosureType, Closure, TransportMode} from '../../../shared/types/closure'
import {
    buildRouteHazardShareMessage,
    buildRouteHazardShareTitle,
    getRouteHazardShareUrl
} from '../../../shared/utils/routeHazardShare'
import {formatDistanceToNow, isFuture} from 'date-fns'
import {de} from 'date-fns/locale'

interface RouteHazardDrawerContentProps {
    route: RouteInfo
    onStartAlternativeNavigation?: () => void
    onSaveRoute?: () => void
}

// Helper function to calculate remaining time using date-fns
const calculateRemainingLabel = (endDate?: Date): string | null => {
    if (!endDate) return null

    const end = new Date(endDate)
    if (!isFuture(end)) return null

    return `Noch ${formatDistanceToNow(end, {locale: de})}`
}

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

const GEOMETRY_LABELS: Record<string, string> = {
    point: 'Punkt',
    line: 'Straßenstück',
    polygon: 'Fläche',
}

const {width: SCREEN_WIDTH} = Dimensions.get('window')
const PHOTO_WIDTH = SCREEN_WIDTH - 44 - 16 // container padding - gap

const RouteHazardDrawerContent = ({
                                      route,
                                      onStartAlternativeNavigation,
                                      onSaveRoute,
                                  }: RouteHazardDrawerContentProps) => {

    const affectedClosures = route.affectedClosures ?? []
    const [currentIndex, setCurrentIndex] = useState(0)
    console.log('RouteHazardDrawerContent', route.affectedClosures?.length)
    console.log('RouteHazardDrawerContent', route.affectedClosures)
    if (affectedClosures.length === 0) return null

    const closure = affectedClosures[currentIndex]
    const hasMultipleClosures = affectedClosures.length > 1
    const typeColors = TYPE_COLORS[closure.type] ?? TYPE_COLORS.other

    // Calculate remaining time dynamically
    const remainingLabel = calculateRemainingLabel(closure.endDate)

    // Check if this is a "rich" closure from the municipality dashboard
    const isMunicipalityClosure = closure.source === 'Gemeinde-Dashboard'
    const hasPhotos = (closure.photoUrls?.length ?? 0) > 0
    const hasAlternativeRoute = closure.alternativeRoute && closure.alternativeRoute.coordinates.length > 0
    const hasImpacts = (closure.impacts?.length ?? 0) > 0

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev > 0 ? prev - 1 : affectedClosures.length - 1))
    }

    const handleNext = () => {
        setCurrentIndex((prev) => (prev < affectedClosures.length - 1 ? prev + 1 : 0))
    }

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

            {/* Multiple Closures Navigation */}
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

            {/* Header Row */}
            <View style={styles.headerRow}>
                <View style={styles.badgesRow}>
                    <View style={[styles.typeBadge, {backgroundColor: typeColors.bg}]}>
                        <Text style={[styles.typeBadgeText, {color: typeColors.text}]}>
                            {TYPE_LABELS[closure.type] ?? 'Hinweis'}
                        </Text>
                    </View>

                    <View style={styles.verifiedBadge}>
                        <ShieldCheck size={12} color='#059669'/>
                        <Text style={styles.verifiedBadgeText}>
                            {isMunicipalityClosure ? 'Gemeinde-Sperre' : 'ASFINAG'}
                        </Text>
                    </View>
                </View>

                <Pressable style={styles.shareButton}
                           hitSlop={10}
                           onPress={handleShareClosure}
                           accessibilityRole='button'
                           accessibilityLabel='Blockade teilen'>
                    <Share2 size={18} color='#6b7280'/>
                </Pressable>
            </View>

            {/* Title */}
            <Text style={styles.title}>{closure.title}</Text>

            {/* Meta Information */}
            <View style={styles.metaRow}>
                {
                    closure.dateRange && (
                        <View style={styles.metaChip}>
                            <CalendarDays size={14} color='#6b7280'/>
                            <Text style={styles.metaChipText}>{closure.dateRange}</Text>
                        </View>
                    )
                }

                {
                    remainingLabel && (
                        <View style={styles.remainingChip}>
                            <Text style={styles.remainingChipText}>{remainingLabel}</Text>
                        </View>
                    )
                }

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

            {/* Description */}
            {
                closure.description ? (
                    <Text style={styles.description}>{closure.description}</Text>
                ) : (
                    <Text style={styles.noDescription}>Keine Beschreibung verfügbar.</Text>
                )
            }

            {/* Source */}
            {
                closure.source && (
                    <Text style={styles.source}>Quelle: {closure.source}</Text>
                )
            }

            {/* Photos Section (Municipality only) */}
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

            {/* Alternative Route Section (Municipality only) */}
            {
                hasAlternativeRoute && (
                    <View style={styles.alternativeRouteSection}>
                        <View style={styles.alternativeRouteHeader}>
                            <Route size={16} color='#059669'/>
                            <Text style={styles.alternativeRouteTitle}>Empfohlene Umfahrung</Text>
                            {
                                closure.alternativeRoute!.verifiedByMunicipality && (
                                    <View style={styles.verifiedSmallBadge}>
                                        <ShieldCheck size={10} color='#059669'/>
                                    </View>
                                )
                            }
                        </View>

                        {
                            closure.alternativeRoute!.description && (
                                <Text style={styles.alternativeRouteDescription}>
                                    {closure.alternativeRoute!.description}
                                </Text>
                            )
                        }

                        <View style={styles.alternativeRouteInfo}>
                            <MapPin size={14} color='#6b7280'/>
                            <Text style={styles.alternativeRouteInfoText}>
                                {closure.alternativeRoute!.coordinates.length} Wegpunkte
                            </Text>
                        </View>
                    </View>
                )
            }

            {/* Additional Info for minimal closures (e.g., ASFINAG) */}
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

            {
                (onStartAlternativeNavigation || onSaveRoute) && (
                    <>
                        <View style={styles.divider}/>
                        <View style={styles.actions}>
                            {
                                onStartAlternativeNavigation && (
                                    <Pressable style={styles.primaryButton} onPress={onStartAlternativeNavigation}>
                                        <Navigation size={18} color='#ffffff'/>
                                        <Text style={styles.primaryButtonText}>Alternative Navigation starten</Text>
                                    </Pressable>
                                )
                            }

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

const styles = StyleSheet.create({
    scrollContainer: {
        flex: 1,
    },
    container: {
        paddingHorizontal: 22,
        paddingTop: 4,
        paddingBottom: 28,
    },
    paginationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fffbeb',
        borderRadius: 12,
        padding: 10,
        marginBottom: 16,
    },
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
    paginationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    paginationText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#92400e',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    badgesRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
    },
    typeBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    typeBadgeText: {
        fontSize: 12,
        fontWeight: '800',
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#d1fae5',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 10,
    },
    verifiedBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#059669',
    },
    shareButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f9fafb',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: '900',
        color: '#111111',
        lineHeight: 30,
    },
    metaRow: {
        marginTop: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
    },
    metaChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#f9fafb',
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 10,
    },
    metaChipText: {
        fontSize: 12,
        color: '#374151',
        fontWeight: '600',
    },
    remainingChip: {
        backgroundColor: '#fff1f2',
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 10,
    },
    remainingChipText: {
        fontSize: 12,
        color: '#be123c',
        fontWeight: '800',
    },
    description: {
        fontSize: 14,
        lineHeight: 22,
        color: '#4b5563',
        marginTop: 18,
    },
    noDescription: {
        fontSize: 14,
        lineHeight: 22,
        color: '#9ca3af',
        fontStyle: 'italic',
        marginTop: 18,
    },
    source: {
        fontSize: 12,
        color: '#9ca3af',
        marginTop: 8,
    },
    photosSection: {
        marginTop: 20,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: '#9ca3af',
        letterSpacing: 1,
        marginBottom: 12,
    },
    photosContainer: {
        gap: 10,
    },
    photo: {
        width: PHOTO_WIDTH * 0.7,
        height: 140,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
    },
    impactsSection: {
        marginTop: 20,
    },
    impactGrid: {
        flexDirection: 'row',
        gap: 8,
    },
    impactCard: {
        flex: 1,
        minHeight: 82,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    impactBlocked: {
        backgroundColor: '#fef2f2',
        borderColor: '#fee2e2',
    },
    impactLimited: {
        backgroundColor: '#fff7ed',
        borderColor: '#ffedd5',
    },
    impactFree: {
        backgroundColor: '#ffffff',
        borderColor: '#e5e7eb',
    },
    impactLabel: {
        marginTop: 5,
        fontSize: 11,
        color: '#6b7280',
        fontWeight: '600',
    },
    impactStatus: {
        marginTop: 2,
        fontSize: 12,
        fontWeight: '900',
    },
    impactStatusBlocked: {
        color: '#dc2626',
    },
    impactStatusLimited: {
        color: '#b45309',
    },
    impactStatusFree: {
        color: '#374151',
    },
    alternativeRouteSection: {
        marginTop: 20,
        backgroundColor: '#ecfdf5',
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: '#d1fae5',
    },
    alternativeRouteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    alternativeRouteTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#065f46',
        flex: 1,
    },
    verifiedSmallBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#d1fae5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    alternativeRouteDescription: {
        fontSize: 13,
        lineHeight: 20,
        color: '#047857',
        marginTop: 10,
    },
    alternativeRouteInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10,
    },
    alternativeRouteInfoText: {
        fontSize: 12,
        color: '#6b7280',
        fontWeight: '600',
    },
    minimalInfoNotice: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#f9fafb',
        borderRadius: 12,
        padding: 12,
    },
    minimalInfoText: {
        flex: 1,
        fontSize: 13,
        color: '#6b7280',
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginTop: 24,
        marginBottom: 18,
    },
    actions: {
        gap: 12,
    },
    primaryButton: {
        height: 54,
        borderRadius: 16,
        backgroundColor: '#111111',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '800',
    },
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
    secondaryButtonText: {
        color: '#111111',
        fontSize: 15,
        fontWeight: '700',
    },
})

export {
    RouteHazardDrawerContent
}
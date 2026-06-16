import React from 'react'
import {View, Text, Pressable, StyleSheet, Alert, Share} from 'react-native'
import {Bookmark, CalendarDays, Construction, MapPin, Navigation, Share2} from 'lucide-react-native'
import type {RouteInfo} from '../../../shared/types/routeInfo'
import type {ClosureType, Closures} from '../../../shared/types/closures'
import {
    buildRouteHazardShareMessage,
    buildRouteHazardShareTitle,
    getRouteHazardShareUrl
} from '../../../shared/utils/routeHazardShare';

interface RouteHazardDrawerContentProps {
    route: RouteInfo
    onStartAlternativeNavigation: () => void
    onSaveRoute: () => void
}

const TYPE_LABELS: Record<ClosureType, string> = {
    construction: 'Baustelle',
    event: 'Veranstaltung',
    market: 'Markt',
    other: 'Hinweis',
}

const STATUS_LABELS = {
    blocked: 'Gesperrt',
    limited: 'Erschwert',
    free: 'Frei',
}

const getPrimaryClosure = (route: RouteInfo): Closures | null => {
    return route.affectedClosures?.[0] ?? null
}

const RouteHazardDrawerContent = ({
                                      route,
                                      onStartAlternativeNavigation,
                                      onSaveRoute,
                                  }: RouteHazardDrawerContentProps) => {
    const closure = getPrimaryClosure(route)

    if (!closure) return null

    const affectedClosuresCount = route.affectedClosures?.length ?? 0
    const hasMultipleClosures = affectedClosuresCount > 1

    const handleShareClosure = async () => {
        try {
            await Share.share({
                title: buildRouteHazardShareTitle(closure),
                message: buildRouteHazardShareMessage({
                    route,
                    closure,
                    affectedClosuresCount,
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
            <View style={styles.headerRow}>
                <Text style={styles.typeBadge}>{TYPE_LABELS[closure.type]}</Text>

                <Pressable style={styles.shareButton}
                           hitSlop={10}
                           onPress={handleShareClosure}
                           accessibilityRole='button'
                           accessibilityLabel='Blockade teilen'>
                    <Share2 size={18} color='#6b7280'/>
                </Pressable>
            </View>

            <Text style={styles.title}>{closure.title}</Text>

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
                    closure.remainingLabel && (
                        <View style={styles.remainingChip}>
                            <Text style={styles.remainingChipText}>{closure.remainingLabel}</Text>
                        </View>
                    )
                }
            </View>

            <Text style={styles.description}>{closure.description}</Text>

            {
                closure.source && (
                    <Text style={styles.source}>Quelle: {closure.source}</Text>
                )
            }

            {
                hasMultipleClosures && (
                    <View style={styles.multipleNotice}>
                        <MapPin size={16} color='#b45309'/>
                        <Text style={styles.multipleNoticeText}>
                            Zusätzlich gibt es weitere Hindernisse auf deiner Route.
                        </Text>
                    </View>
                )
            }

            {
                closure.impacts && closure.impacts.length > 0 && (
                    <View style={styles.impactsSection}>
                        <Text style={styles.sectionLabel}>BETROFFENE VERKEHRSMITTEL</Text>

                        <View style={styles.impactGrid}>
                            {
                                closure.impacts.map((impact) => (
                                    <View
                                        key={`${impact.label}-${impact.status}`}
                                        style={[
                                            styles.impactCard,
                                            impact.status === 'blocked' && styles.impactBlocked,
                                            impact.status === 'limited' && styles.impactLimited,
                                            impact.status === 'free' && styles.impactFree,
                                        ]}
                                    >
                                        <Construction
                                            size={18}
                                            color={
                                                impact.status === 'blocked'
                                                    ? '#dc2626'
                                                    : impact.status === 'limited'
                                                        ? '#b45309'
                                                        : '#374151'
                                            }
                                        />
                                        <Text style={styles.impactLabel}>{impact.label}</Text>
                                        <Text
                                            style={[
                                                styles.impactStatus,
                                                impact.status === 'blocked' && styles.impactStatusBlocked,
                                                impact.status === 'limited' && styles.impactStatusLimited,
                                                impact.status === 'free' && styles.impactStatusFree,
                                            ]}
                                        >
                                            {STATUS_LABELS[impact.status]}
                                        </Text>
                                    </View>
                                ))
                            }
                        </View>
                    </View>
                )
            }

            <View style={styles.divider}/>

            <View style={styles.actions}>
                <Pressable style={styles.primaryButton} onPress={onStartAlternativeNavigation}>
                    <Navigation size={18} color='#ffffff'/>
                    <Text style={styles.primaryButtonText}>Alternative Navigation starten</Text>
                </Pressable>

                <Pressable style={styles.secondaryButton} onPress={onSaveRoute}>
                    <Bookmark size={18} color='#111111'/>
                    <Text style={styles.secondaryButtonText}>Route speichern</Text>
                </Pressable>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 22,
        paddingTop: 4,
        paddingBottom: 28,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    typeBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#fee2e2',
        color: '#dc2626',
        fontSize: 12,
        fontWeight: '800',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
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
        fontSize: 25,
        fontWeight: '900',
        color: '#111111',
        lineHeight: 30,
    },
    metaRow: {
        marginTop: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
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
        marginTop: 20,
    },
    source: {
        fontSize: 12,
        color: '#9ca3af',
        marginTop: 8,
    },
    multipleNotice: {
        marginTop: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#fffbeb',
        borderRadius: 14,
        padding: 12,
    },
    multipleNoticeText: {
        flex: 1,
        fontSize: 13,
        color: '#92400e',
        fontWeight: '600',
    },
    impactsSection: {
        marginTop: 24,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#9ca3af',
        letterSpacing: 1,
        marginBottom: 14,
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
    divider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginTop: 28,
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
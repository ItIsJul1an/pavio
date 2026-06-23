import React, {useCallback, useEffect, useMemo, useState} from 'react'
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Text,
} from 'react-native'
import {format, differenceInDays, differenceInMonths} from 'date-fns'
import {de} from 'date-fns/locale'
import {useSafeAreaInsets} from 'react-native-safe-area-context'

import {Closure, ClosureType} from '../../shared/types/closure'
import {fetchUpcomingClosuresPage} from '../../lib/collections/closures'
import type {QueryDocumentSnapshot} from 'firebase/firestore'
import {Drawer} from "../../components/ui/drawer/drawer";
import {RouteHazardDrawerContent} from "../../components/form/map/routeHazardDrawerContent";
import {RouteInfo} from "../../shared/types/routeInfo";
import {AnimatedDrawerContentSwitcher} from "../../components/form/map/animatedDrawerContentSwitcher";
import {useTheme, useThemedStyles} from "../../shared/theme/themeProvider";
import {Theme} from "../../shared/theme/types";

type FilterType = 'all' | 'running' | 'routes' | 'construction'

const typeLabels: Record<ClosureType, string> = {
    construction: 'Baustelle',
    maintenance: 'Instandhaltung',
    alternating_traffic: 'Wechselverkehr',
    road_closure: 'Straßensperre',
    traffic_lights: 'Ampelregelung',
    congestion: 'Stau',
    event: 'Veranstaltung',
    market: 'Markt',
    procession: 'Umzug',
    hazard: 'Gefahrenstelle',
    other: 'Hinweis',
}

const typeColors: Record<ClosureType, string> = {
    construction: '#C8443D',
    maintenance: '#E67E22',
    alternating_traffic: '#F39C12',
    road_closure: '#C8443D',
    traffic_lights: '#F39C12',
    congestion: '#E67E22',
    event: '#9B59B6',
    market: '#3498DB',
    procession: '#9B59B6',
    hazard: '#C8443D',
    other: '#95A5A6',
}

const formatDuration = (startDate?: Date, endDate?: Date): string => {
    if (!startDate || !endDate) return ''

    const days = differenceInDays(endDate, startDate) + 1
    const months = differenceInMonths(endDate, startDate)

    if (months >= 1) {
        return `${months} Monat${months > 1 ? 'e' : ''}`
    }

    return `${days} Tag${days > 1 ? 'e' : ''}`
}

interface GroupedClosures {
    month: string
    year: number
    monthIndex: number
    items: Closure[]
}

const groupClosuresByMonth = (closures: Closure[]): GroupedClosures[] => {
    // Filter out closures without startDate first
    const closuresWithDates = closures.filter((closure) => closure.startDate != null)

    // Sort by startDate (create new array to avoid mutation)
    const sorted = [...closuresWithDates].sort((a, b) => {
        return a.startDate!.getTime() - b.startDate!.getTime()
    })

    const groups: Map<string, GroupedClosures> = new Map()

    for (const closure of sorted) {
        const startDate = closure.startDate!
        const year = startDate.getFullYear()
        const monthIndex = startDate.getMonth()
        const key = `${year}-${monthIndex}`

        if (groups.has(key)) {
            groups.get(key)!.items.push(closure)
        } else {
            const monthName = format(startDate, 'MMMM', {locale: de}).toUpperCase()
            groups.set(key, {
                month: monthName,
                year,
                monthIndex,
                items: [closure],
            })
        }
    }

    // Convert to array and sort by year/month
    return Array.from(groups.values()).sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year
        return a.monthIndex - b.monthIndex
    })
}

export default function Timeline() {

    const PAGE_SIZE = 15

    const insets = useSafeAreaInsets()

    const [activeFilter, setActiveFilter] = useState<FilterType>('all')
    const [closures, setClosures] = useState<Closure[]>([])
    const [selectedClosure, setSelectedClosure] = useState<Closure | null>(null)

    const [cursor, setCursor] = useState<QueryDocumentSnapshot | null>(null)
    const [hasMore, setHasMore] = useState(true)
    const [isLoading, setIsLoading] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState<string | null>(null)

    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const loadInitial = useCallback(async (isRefresh = false) => {
        try {
            setError(null)

            if (!isRefresh) setIsLoading(true)

            const page = await fetchUpcomingClosuresPage(PAGE_SIZE, null)

            setClosures(page.closures)
            setCursor(page.nextCursor)
            setHasMore(page.hasMore)
        } catch (err) {
            console.error('Error loading closures:', err)
            setError('Fehler beim Laden der Daten')
        } finally {
            setIsLoading(false)
            setRefreshing(false)
        }
    }, [])

    const loadMore = useCallback(async () => {
        if (!hasMore || isLoadingMore || isLoading) return

        try {
            setIsLoadingMore(true)

            const page = await fetchUpcomingClosuresPage(PAGE_SIZE, cursor)

            setClosures((prev) => [...prev, ...page.closures])
            setCursor(page.nextCursor)
            setHasMore(page.hasMore)
        } catch (err) {
            console.error('Error loading more closures:', err)
        } finally {
            setIsLoadingMore(false)
        }
    }, [cursor, hasMore, isLoadingMore, isLoading])

    useEffect(() => {
        loadInitial()
    }, [loadInitial])

    const onRefresh = useCallback(() => {
        setRefreshing(true)
        loadInitial(true)
    }, [loadInitial])

    const filteredClosures = useMemo(() => {
        if (activeFilter === 'all') return closures
        if (activeFilter === 'construction')
            return closures.filter((c) => c.type === 'construction')

        return closures
    }, [activeFilter, closures])

    const groupedClosures = useMemo(() => {
        return groupClosuresByMonth(filteredClosures)
    }, [filteredClosures])

    const filters: { key: FilterType; label: string }[] = [
        {key: 'all', label: 'Alle Zukünftigen'},
        {key: 'running', label: 'Laufende'},
        {key: 'routes', label: 'Meine Routen'},
        {key: 'construction', label: 'Baustellen'},
    ]

    const renderContent = () => {
        if (isLoading && !refreshing) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0D0221"/>
                    <Text style={styles.loadingText}>Lade Ereignisse...</Text>
                </View>
            )
        }

        if (error) {
            return (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
                        <Text style={styles.retryButtonText}>Erneut versuchen</Text>
                    </TouchableOpacity>
                </View>
            )
        }

        if (groupedClosures.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>
                        Keine bevorstehenden Ereignisse.
                    </Text>
                </View>
            )
        }

        return groupedClosures.map((group) => (
            <View key={`${group.year}-${group.monthIndex}`} style={styles.monthSection}>
                <Text style={styles.monthLabel}>{group.month} {group.year}</Text>

                <View style={styles.timelineContainer}>
                    <View style={styles.timelineLine}/>

                    {
                        group.items.map((closure) => {
                            const dayNumber = closure.startDate
                                ? format(closure.startDate, 'dd')
                                : '--'
                            const dotColor = typeColors[closure.type] || '#95A5A6'

                            return (
                                <View key={closure.id} style={styles.closureItem}>
                                    <View style={styles.railColumn}>
                                        <View style={[styles.dayCircle, {backgroundColor: dotColor}]}>
                                            <Text style={styles.dayCircleText}>{dayNumber}.</Text>
                                        </View>
                                    </View>

                                    <View style={styles.cardContainer}>
                                        <TouchableOpacity style={styles.card}
                                                          activeOpacity={0.7}
                                                          onPress={() => setSelectedClosure(closure)}>
                                            <View style={[styles.cardColorBar, {backgroundColor: dotColor}]}/>

                                            <View style={styles.cardContent}>
                                                <View style={styles.cardHeader}>
                                                    <Text style={styles.typeLabel}>
                                                        {typeLabels[closure.type]}
                                                    </Text>

                                                    <View style={styles.durationBadge}>
                                                        <Text style={styles.durationText}>
                                                            {formatDuration(closure.startDate, closure.endDate)}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <Text style={styles.cardTitle}>{closure.title}</Text>
                                                <Text style={styles.cardDescription} numberOfLines={2}>
                                                    {closure.description}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )
                        })
                    }
                </View>
            </View>
        ))
    }

    return (
        <View style={[styles.screen, {paddingTop: insets.top}]}>
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#0D0221"
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.heading}>Was kommt auf{'\n'}dich zu?</Text>
                    <Text style={styles.subtitle}>
                        Vorschau: Nächste 6 Monate im Umkreis von 20km
                    </Text>
                </View>

                {/* Filter Buttons */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterContainer}
                >
                    {filters.map((filter) => (
                        <TouchableOpacity
                            key={filter.key}
                            style={[
                                styles.filterButton,
                                activeFilter === filter.key && styles.filterButtonActive,
                            ]}
                            onPress={() => setActiveFilter(filter.key)}
                            activeOpacity={0.7}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    activeFilter === filter.key && styles.filterTextActive,
                                ]}
                            >
                                {filter.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Timeline Content */}
                {renderContent()}

                {/* Load More controls */}
                {
                    !error && hasMore && (
                        <TouchableOpacity style={styles.loadMoreButton}
                                          onPress={loadMore}
                                          disabled={isLoadingMore}
                                          activeOpacity={0.7}>
                            {
                                isLoadingMore
                                    ? <ActivityIndicator size="small" color="#0D0221"/>
                                    : <Text style={styles.loadMoreText}>Mehr laden</Text>
                            }
                        </TouchableOpacity>
                    )
                }
            </ScrollView>

            {
                selectedClosure !== null && (
                    <Drawer snapPoints={['60%', '95%']}
                            initialSnapIndex={0}
                            visible
                            onClose={() => setSelectedClosure(null)}
                            showBackdrop
                            enableClose>
                        <AnimatedDrawerContentSwitcher activeKey={selectedClosure?.id ?? 'empty'}>
                            <RouteHazardDrawerContent
                                route={{affectedClosures: [selectedClosure]} as unknown as RouteInfo}/>
                        </AnimatedDrawerContentSwitcher>
                    </Drawer>
                )
            }
        </View>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingBottom: 32,
    },
    header: {
        paddingTop: 24,
        paddingBottom: 16,
    },
    heading: {
        fontSize: 28,
        fontWeight: '700',
        color: theme.colors.text,
    },
    subtitle: {
        marginTop: 4,
        fontSize: 15,
        color: theme.colors.textSecondary,
        lineHeight: 20,
    },
    filterContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 24,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    filterButtonActive: {
        backgroundColor: theme.colors.accentSoftBg,
        borderColor: theme.colors.tertiaryAction,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
    },
    filterTextActive: {
        color: theme.colors.text
    },
    monthSection: {
        marginBottom: 24,
    },
    monthLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.textSecondary,
        letterSpacing: 1.5,
        marginBottom: 12,
        marginLeft: 56,
    },
    timelineContainer: {
        position: 'relative',
    },
    timelineLine: {
        position: 'absolute',
        left: 21,
        top: 8,
        bottom: 8,
        width: 2,
        backgroundColor: theme.colors.textSecondary,
        borderRadius: 1,
    },
    closureItem: {
        flexDirection: 'row',
        marginBottom: 16,
        alignItems: 'flex-start',
        gap: 12,
    },
    railColumn: {
        width: 44,
        alignItems: 'center',
        paddingTop: 6,
    },
    dayCircle: {
        width: 30,
        height: 30,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: theme.colors.border,
        zIndex: 1,
    },
    dayCircleText: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.text,
    },
    cardContainer: {
        flex: 1,
    },
    card: {
        backgroundColor: theme.colors.background,
        borderRadius: 14,
        flexDirection: 'row',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.colors.border,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    cardColorBar: {
        width: 4,
    },
    cardContent: {
        flex: 1,
        padding: 14,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 6,
    },
    typeLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: theme.colors.textSecondary,
    },
    durationBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: theme.colors.background,
        borderColor: theme.colors.border,
        borderWidth: 1
    },
    durationText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.text,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.text,
        marginBottom: 4,
    },
    cardDescription: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        lineHeight: 20,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 64,
    },
    emptyText: {
        fontSize: 15,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 64,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 15,
        color: theme.colors.text,
    },
    errorContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 64,
        paddingHorizontal: 16,
    },
    errorText: {
        fontSize: 15,
        color: theme.colors.error,
        textAlign: 'center',
        marginBottom: 12,
    },
    retryButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 14,
        backgroundColor: theme.colors.background,
    },
    retryButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
    },
    loadMoreButton: {
        alignSelf: 'center',
        marginTop: 8,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 999,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        minWidth: 140,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadMoreText: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.text,
    },
})

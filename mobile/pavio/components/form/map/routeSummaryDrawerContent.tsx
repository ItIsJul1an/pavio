import React from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {Bookmark, Clock, Navigation, Route, ShieldCheck} from 'lucide-react-native'
import type {RouteInfo} from '../../../shared/types/routeInfo'

interface RouteSummaryDrawerContentProps {
    route: RouteInfo
    onStartNavigation: () => void
    onSaveRoute: () => void
}

const RouteSummaryDrawerContent = ({
                                       route,
                                       onStartNavigation,
                                       onSaveRoute,
                                   }: RouteSummaryDrawerContentProps) => {
    return (
        <View style={styles.container}>
            <View style={styles.statusCard}>
                <View style={styles.statusIcon}>
                    <ShieldCheck size={24} color="#15803d"/>
                </View>

                <View style={styles.statusText}>
                    <Text style={styles.eyebrow}>ROUTE FREI</Text>
                    <Text style={styles.title}>Keine Hindernisse erkannt</Text>
                    <Text style={styles.description}>
                        Diese Route ist aktuell nicht von Baustellen, Märkten oder Sperren betroffen.
                    </Text>
                </View>
            </View>

            <View style={styles.metricsRow}>
                <View style={styles.metricItem}>
                    <Clock size={18} color="#111111"/>
                    <Text style={styles.metricValue}>{route.duration}</Text>
                </View>

                <View style={styles.metricDivider}/>

                <View style={styles.metricItem}>
                    <Route size={18} color="#111111"/>
                    <Text style={styles.metricValue}>{route.distance}</Text>
                </View>
            </View>

            <View style={styles.actions}>
                <Pressable style={styles.primaryButton} onPress={onStartNavigation}>
                    <Navigation size={18} color="#ffffff"/>
                    <Text style={styles.primaryButtonText}>Navigation starten</Text>
                </Pressable>

                <Pressable style={styles.secondaryButton} onPress={onSaveRoute}>
                    <Bookmark size={18} color="#111111"/>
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
    statusCard: {
        flexDirection: 'row',
        gap: 14,
        backgroundColor: '#f0fdf4',
        borderColor: '#bbf7d0',
        borderWidth: 1,
        borderRadius: 22,
        padding: 16,
    },
    statusIcon: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusText: {
        flex: 1,
    },
    eyebrow: {
        fontSize: 12,
        fontWeight: '900',
        color: '#15803d',
        letterSpacing: 1,
        marginBottom: 4,
    },
    title: {
        fontSize: 20,
        fontWeight: '900',
        color: '#111111',
    },
    description: {
        fontSize: 14,
        lineHeight: 20,
        color: '#6b7280',
        marginTop: 6,
    },
    metricsRow: {
        marginTop: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: 16,
        paddingVertical: 15,
        gap: 20,
    },
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    metricValue: {
        fontSize: 16,
        fontWeight: '800',
        color: '#111111',
    },
    metricDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#e5e7eb',
    },
    actions: {
        marginTop: 28,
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
    RouteSummaryDrawerContent
}
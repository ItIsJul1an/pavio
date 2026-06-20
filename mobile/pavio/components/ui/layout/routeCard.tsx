import React from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {AlertCircle} from 'lucide-react-native'

type RouteStatus = 'free' | 'warning'

interface RouteCardProps {
    title: string
    origin: string
    destination: string
    status?: RouteStatus // determines the left accent border; omit for neutral gray
    statusLabel?: string // if set, shows the pill badge top-right (e.g. "MORGEN", "FREI")
    warningText?: string // e.g. "Ab 07:30 gesperrt"
    warningSubtext?: string // e.g. "+8 Min. Umweg erwartet"
    onPressAlternative?: () => void
    onPress?: () => void
    onLongPress?: () => void
}

export default function RouteCard({
                                      title,
                                      origin,
                                      destination,
                                      status,
                                      statusLabel,
                                      warningText,
                                      warningSubtext,
                                      onPressAlternative, // to show Alternative routes when a route is closed
                                      onPress, // short tap to edit the route
                                      onLongPress // TODO: for delete dialog -> change later to swipe to delete
                                  }: RouteCardProps) {
    const accentColor = status === 'warning' ? '#ef4444' : status === 'free' ? '#4ADE80' : '#E5E1DA'

    return (
        <Pressable style={[styles.card, {borderLeftColor: accentColor}]} onPress={onPress} onLongPress={onLongPress}>
            <View style={styles.headerRow}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>

                {statusLabel && (
                    <View style={[styles.badge, status === 'warning' ? styles.badgeWarning : styles.badgeFree]}>
                        {status === 'warning' && <AlertCircle size={12} color="#ef4444"/>}
                        <Text
                            style={[styles.badgeText, status === 'warning' ? styles.badgeTextWarning : styles.badgeTextFree]}>
                            {statusLabel}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.waypoints}>
                <View style={styles.waypointRow}>
                    <View style={styles.dotOutline}/>
                    <Text style={styles.waypointText} numberOfLines={1}>{origin}</Text>
                </View>

                <View style={styles.connectorLine}/>

                <View style={styles.waypointRow}>
                    <View style={styles.dotFilled}/>
                    <Text style={styles.waypointText} numberOfLines={1}>{destination}</Text>
                </View>
            </View>

            {status === 'warning' && warningText && (
                <View style={styles.warningBox}>
                    <View style={styles.warningTextGroup}>
                        <Text style={styles.warningText}>{warningText}</Text>
                        {warningSubtext && <Text style={styles.warningSubtext}>{warningSubtext}</Text>}
                    </View>

                    {onPressAlternative && (
                        <Pressable style={styles.alternativeButton} onPress={onPressAlternative}>
                            <Text style={styles.alternativeButtonText}>Alternative</Text>
                        </Pressable>
                    )}
                </View>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        borderLeftWidth: 4,
        padding: 16,
        shadowColor: '#000000',
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: {width: 0, height: 3},
        elevation: 3,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0D0221',
        flexShrink: 1,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    badgeWarning: {
        backgroundColor: 'rgba(239, 68, 68, 0.12)',
    },
    badgeFree: {
        backgroundColor: 'rgba(34, 197, 94, 0.12)',
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    badgeTextWarning: {
        color: '#ef4444',
    },
    badgeTextFree: {
        color: '#16a34a',
    },
    waypoints: {
        gap: 2,
    },
    waypointRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    waypointText: {
        fontSize: 15,
        color: '#333333',
        flexShrink: 1,
    },
    dotOutline: {
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: '#9ca3af',
        backgroundColor: 'transparent',
    },
    dotFilled: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#0D0221',
    },
    connectorLine: {
        width: 1,
        height: 14,
        backgroundColor: '#d1d5db',
        marginLeft: 4.5,
    },
    warningBox: {
        marginTop: 14,
        backgroundColor: 'rgba(239, 68, 68, 0.08)',
        borderRadius: 14,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    warningTextGroup: {
        flexShrink: 1,
    },
    warningText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#dc2626',
    },
    warningSubtext: {
        fontSize: 12,
        color: '#dc2626',
        marginTop: 2,
    },
    alternativeButton: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#fca5a5',
    },
    alternativeButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#dc2626',
    },
})
import React from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {AlertCircle} from 'lucide-react-native'
import {useTheme} from "../../../shared/theme/themeProvider";
import {palette} from "../../../shared/theme/tokens";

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

    const theme = useTheme()

    const accentColor =
        status === 'warning'
            ? theme.colors.error
            : status === 'free'
                ? theme.colors.success
                : theme.colors.border

    const styles = StyleSheet.create({
        card: {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.lg,
            borderLeftWidth: 5,
            borderTopColor: palette.tertiary50,
            borderTopWidth: 0.5,
            borderBottomColor: palette.tertiary50,
            borderBottomWidth: 0.5,
            borderRightColor: palette.tertiary50,
            borderRightWidth: 0.5,
            padding: theme.spacing.md,
        },

        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: theme.spacing.md,
        },

        title: {
            ...theme.typography.title,
            color: theme.colors.text,
        },

        badge: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: theme.radius.full,
        },

        badgeWarning: {
            backgroundColor: `${theme.colors.error}20`,
        },

        badgeFree: {
            backgroundColor: `${theme.colors.success}20`,
        },

        badgeText: {
            ...theme.typography.label,
        },

        badgeTextWarning: {
            ...theme.typography.label,
            color: theme.colors.error,
        },

        badgeTextFree: {
            ...theme.typography.label,
            color: theme.colors.success,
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
            ...theme.typography.body,
            color: theme.colors.textSecondary,
        },

        dotOutline: {
            width: 10,
            height: 10,
            borderRadius: 5,
            borderWidth: 2,
            borderColor: theme.colors.border,
        },

        dotFilled: {
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.colors.primary,
        },

        connectorLine: {
            width: 1,
            height: 14,
            backgroundColor: theme.colors.border,
            marginLeft: 4.5,
        },

        warningBox: {
            marginTop: theme.spacing.md,
            backgroundColor: `${theme.colors.error}10`,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            flexDirection: 'row',
            justifyContent: 'space-between',
        },

        warningTextGroup: {
            flexShrink: 1,
        },

        warningText: {
            ...theme.typography.bodyMedium,
            color: theme.colors.error,
        },

        warningSubtext: {
            ...theme.typography.caption,
            color: theme.colors.error,
        },

        alternativeButton: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: theme.radius.sm,
            borderWidth: 1,
            borderColor: theme.colors.error,
        },

        alternativeButtonText: {
            ...theme.typography.button,
            color: theme.colors.error,
        },
    })

    return (
        <Pressable
            style={[
                styles.card,
                {
                    borderLeftColor: accentColor,
                    borderLeftWidth: 5
                },
            ]}
            onPress={onPress}
            onLongPress={onLongPress}
        >
            <View style={styles.headerRow}>
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>

                {statusLabel && (
                    <View
                        style={[
                            styles.badge,
                            status === 'warning'
                                ? styles.badgeWarning
                                : styles.badgeFree,
                        ]}
                    >
                        {status === 'warning' && (
                            <AlertCircle size={12} color={theme.colors.error} />
                        )}

                        <Text
                            style={[
                                styles.badgeText,
                                status === 'warning'
                                    ? styles.badgeTextWarning
                                    : styles.badgeTextFree,
                            ]}
                        >
                            {statusLabel}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.waypoints}>
                <View style={styles.waypointRow}>
                    <View style={styles.dotOutline} />
                    <Text style={styles.waypointText} numberOfLines={1}>
                        {origin}
                    </Text>
                </View>

                <View style={styles.connectorLine} />

                <View style={styles.waypointRow}>
                    <View style={styles.dotFilled} />
                    <Text style={styles.waypointText} numberOfLines={1}>
                        {destination}
                    </Text>
                </View>
            </View>

            {status === 'warning' && warningText && (
                <View style={styles.warningBox}>
                    <View style={styles.warningTextGroup}>
                        <Text style={styles.warningText}>{warningText}</Text>
                        {warningSubtext && (
                            <Text style={styles.warningSubtext}>
                                {warningSubtext}
                            </Text>
                        )}
                    </View>

                    {onPressAlternative && (
                        <Pressable
                            style={styles.alternativeButton}
                            onPress={onPressAlternative}
                        >
                            <Text style={styles.alternativeButtonText}>
                                Alternative
                            </Text>
                        </Pressable>
                    )}
                </View>
            )}
        </Pressable>
    )


}

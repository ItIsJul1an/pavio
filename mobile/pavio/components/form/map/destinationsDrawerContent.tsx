import React, {ReactNode} from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {Home, Building2, Briefcase, Clock3, MapPin, Settings} from 'lucide-react-native'
import {PlaceSuggestion} from "../../../shared/types/placesSearch";
import {QUICK_DESTINATIONS, RECENT_DESTINATIONS} from "../../../shared/constants/mapConstants";
import {useTheme, useThemedStyles} from '../../../shared/theme/themeProvider';
import {Theme} from "../../../shared/theme/types";

interface DestinationsDrawerContentProps {
    recentDestinations: PlaceSuggestion[]
    onSelectDestination: (place: PlaceSuggestion) => void
}

const QUICK_DESTINATION_ICONS: Record<string, ReactNode> = {
    home: <Home size={18} color='#6b7280'/>,
    work: <Building2 size={18} color='#6b7280'/>,
    school: <Briefcase size={18} color='#6b7280'/>,
}

export const DestinationsDrawerContent = ({
                                              recentDestinations,
                                              onSelectDestination
                                          }: DestinationsDrawerContentProps) => {

    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.container}>

            {/* Quick Destinations */}
            <SectionHeader title='SCHNELLWAHL'/>
            <View style={styles.quickGrid}>
                {
                    QUICK_DESTINATIONS.map((item) => (
                        <QuickDestinationButton
                            key={item.id}
                            item={item}
                            icon={QUICK_DESTINATION_ICONS[item.id]}
                            onPress={() => onSelectDestination(item)}
                        />
                    ))
                }
            </View>

            <InfoCard icon={<Settings size={18} color='#6b7280'/>}
                      title='Schnellwahl anpassen'
                      text='Welche Orte hier erscheinen, kannst du später in deinem Profil festlegen.'/>

            {/* Recent Destinations */}
            <SectionHeader title='LETZTE ROUTENZIELE' style={styles.sectionMargin}/>
            {
                recentDestinations.length > 0 ? (
                    recentDestinations.map((item) => (
                        <DestinationListItem
                            key={item.id}
                            item={item}
                            icon={<Clock3 size={20} color='#6b7280'/>}
                            onPress={() => onSelectDestination(item)}
                        />
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <MapPin size={22} color='#6b7280'/>
                        <Text style={styles.emptyStateTitle}>Noch keine Route berechnet</Text>
                        <Text style={styles.emptyStateText}>
                            Sobald du eine Route prüfst, erscheint das Ziel hier.
                        </Text>
                    </View>
                )
            }
        </View>
    )
}

interface SectionHeaderProps {
    title: string
    style?: object
}

const SectionHeader = ({title, style}: SectionHeaderProps) => {

    const styles = useThemedStyles(createStyles)

    return (
        <Text style={[styles.sectionLabel, style]}>{title}</Text>
    )
}

interface QuickDestinationButtonProps {
    item: PlaceSuggestion
    icon?: ReactNode
    onPress: () => void
}

const QuickDestinationButton = ({item, icon, onPress}: QuickDestinationButtonProps) => {

    const styles = useThemedStyles(createStyles)

    return (
        <Pressable style={styles.quickButton} onPress={onPress}>
            {icon}
            <Text style={styles.quickButtonText} numberOfLines={1}>
                {item.label}
            </Text>
        </Pressable>
    )
}

interface DestinationListItemProps {
    item: PlaceSuggestion
    icon: ReactNode
    onPress: () => void
}

const DestinationListItem = ({item, icon, onPress}: DestinationListItemProps) => {

    const styles = useThemedStyles(createStyles)

    return (
        <Pressable style={styles.historyItem} onPress={onPress}>
            <View style={styles.historyIcon}>{icon}</View>
            <View style={styles.historyText}>
                <Text style={styles.historyTitle} numberOfLines={1}>
                    {item.label}
                </Text>
                {
                    item.subtitle && (
                        <Text style={styles.historySubtitle} numberOfLines={1}>
                            {item.subtitle}
                        </Text>
                    )
                }
            </View>
        </Pressable>
    )
}

interface InfoCardProps {
    icon: ReactNode
    title: string
    text: string
}

const InfoCard = ({icon, title, text}: InfoCardProps) => {

    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
                {icon}
            </View>
            <View style={styles.infoText}>
                <Text style={styles.infoTitle}>{title}</Text>
                <Text style={styles.infoDescription}>{text}</Text>
            </View>
        </View>
    )
}

interface EmptyStateProps {
    title: string
    text: string
}

const EmptyState = ({title, text}: EmptyStateProps) => {

    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.emptyState}>
            <MapPin size={22} color='#6b7280'/>
            <Text style={styles.emptyStateTitle}>{title}</Text>
            <Text style={styles.emptyStateText}>{text}</Text>
        </View>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            paddingHorizontal: 22,
            paddingTop: 8,
            paddingBottom: 18,
        },
        intro: {
            marginBottom: 22,
        },
        title: {
            fontSize: 22,
            fontWeight: '800',
            color: theme.colors.text,
            marginBottom: 6,
        },
        description: {
            fontSize: 14,
            lineHeight: 20,
            color: theme.colors.textSecondary,
        },
        sectionLabel: {
            fontSize: 12,
            fontWeight: '700',
            color: theme.colors.text,
            letterSpacing: 1,
            marginBottom: 14,
        },
        sectionMargin: {
            marginTop: 24,
        },
        quickGrid: {
            flexDirection: 'row',
            gap: 10,
        },
        quickButton: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            borderWidth: 1,
            paddingVertical: 14,
            paddingHorizontal: 8,
            borderRadius: 14,
        },
        quickButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text,
        },
        infoCard: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginTop: 14,
            padding: 14,
            borderRadius: 16,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        infoIcon: {
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: theme.colors.background,
            alignItems: 'center',
            justifyContent: 'center',
        },
        infoText: {
            flex: 1,
        },
        infoTitle: {
            fontSize: 14,
            fontWeight: '700',
            color: theme.colors.text,
            marginBottom: 2,
        },
        infoDescription: {
            fontSize: 13,
            lineHeight: 18,
            color: theme.colors.textSecondary,
        },
        historyItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
        },
        historyIcon: {
            width: 40,
            height: 40,
            borderRadius: 20,
            borderColor: theme.colors.border,
            borderWidth: 1,
            backgroundColor: theme.colors.background,
            alignItems: 'center',
            justifyContent: 'center',
        },
        historyText: {
            flex: 1,
        },
        historyTitle: {
            fontSize: 15,
            fontWeight: '600',
            color: theme.colors.text,
        },
        historySubtitle: {
            fontSize: 13,
            color: theme.colors.textSecondary,
            marginTop: 2,
        },
        emptyState: {
            alignItems: 'center',
            paddingVertical: 22,
            paddingHorizontal: 18,
            borderRadius: 16,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        emptyStateTitle: {
            fontSize: 15,
            fontWeight: '700',
            color: theme.colors.text,
            marginTop: 10,
            marginBottom: 4,
        },
        emptyStateText: {
            fontSize: 13,
            lineHeight: 18,
            color: theme.colors.textSecondary,
            textAlign: 'center',
        },
    })
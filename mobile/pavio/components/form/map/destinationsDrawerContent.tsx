import React, {FC, ReactNode} from 'react'
import {View, Text, Pressable, StyleSheet} from 'react-native'
import {Home, Building2, Briefcase, Clock3, MapPin} from 'lucide-react-native'
import {PlaceSuggestion} from "../../../shared/types/placesSearch";
import {QUICK_DESTINATIONS, RECENT_DESTINATIONS} from "../../../shared/constants/mapConstants";
import {useTheme, useThemedStyles} from '../../../shared/theme/themeProvider';
import {Theme} from "../../../shared/theme/types";

interface DestinationsDrawerContentProps {
    onSelectDestination: (place: PlaceSuggestion) => void
}

const QUICK_DESTINATION_ICONS: Record<string, ReactNode> = {
    home: <Home size={18} color='#6b7280'/>,
    work: <Building2 size={18} color='#6b7280'/>,
    school: <Briefcase size={18} color='#6b7280'/>,
}

export const DestinationsDrawerContent = ({onSelectDestination}: DestinationsDrawerContentProps) => {

    //theme
    const theme = useTheme()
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

            {/* Recent Destinations */}
            <SectionHeader title='LETZTE ZIELE' style={styles.sectionMargin}/>
            {
                RECENT_DESTINATIONS.map((item) => (
                    <DestinationListItem
                        key={item.id}
                        item={item}
                        icon={<Clock3 size={20} color='#6b7280'/>}
                        onPress={() => onSelectDestination(item)}
                    />
                ))
            }

            {/* Example: More Places (for scroll testing) */}
            <SectionHeader title='WEITERE ORTE' style={styles.sectionMargin}/>
            {
                [1, 2, 3, 4, 5, 6].map((i) => (
                    <DestinationListItem
                        key={`extra-${i}`}
                        item={{
                            id: `extra-${i}`,
                            label: `Beispiel Ort ${i}`,
                            subtitle: 'Zum Testen des Scroll-Verhaltens',
                            coordinate: {latitude: 0, longitude: 0},
                        }}
                        icon={<MapPin size={20} color='#6b7280'/>}
                        onPress={() => {
                        }}
                    />
                ))
            }
        </View>
    )
}

interface SectionHeaderProps {
    title: string
    style?: object
}

const SectionHeader = ({title, style}: SectionHeaderProps) => {
    //theme
    const theme = useTheme()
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
    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (

        <Pressable style={styles.quickButton} onPress={onPress}>
            {icon}
            <Text style={styles.quickButtonText}>{item.label}</Text>
        </Pressable>
    )
}

interface DestinationListItemProps {
    item: PlaceSuggestion
    icon: ReactNode
    onPress: () => void
}

const DestinationListItem = ({item, icon, onPress}: DestinationListItemProps) => {

    //theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (

        <Pressable style={styles.historyItem} onPress={onPress}>
            <View style={styles.historyIcon}>{icon}</View>
            <View>
                <Text style={styles.historyTitle}>{item.label}</Text>
                {
                    item.subtitle && (
                        <Text style={styles.historySubtitle}>{item.subtitle}</Text>
                    )
                }
            </View>
        </Pressable>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            paddingHorizontal: 22,
            paddingTop: 8,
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
            borderRadius: 14,
        },
        quickButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text,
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
    })
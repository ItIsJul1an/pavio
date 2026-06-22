import React, {useEffect, useRef} from 'react'
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Animated,
    ActivityIndicator,
    Keyboard,
} from 'react-native'
import {Navigation, MapPin, X, Locate, Clock, Route, Check, Search} from 'lucide-react-native'
import {GooglePlacePrediction, InputField, PlaceSuggestion} from '../../../shared/types/placesSearch'
import {BackButton} from '../buttons/rounded/backButton'
import {RouteInfo} from '../../../shared/types/routeInfo'
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";
import {palette} from "../../../shared/theme/tokens";

interface RouteInputPanelProps {
    variant?: 'overlay' | 'embedded'
    translateY?: Animated.Value
    paddingTop?: number
    startValue: string
    destinationValue: string
    activeInput: InputField | null
    suggestions: GooglePlacePrediction[]
    isLoading: boolean
    isUsingCurrentLocation: boolean
    isSearchingRoute: boolean
    route: RouteInfo | null
    selectedStart: PlaceSuggestion | null
    selectedDestination: PlaceSuggestion | null
    onStartChange: (value: string) => void
    onDestinationChange: (value: string) => void
    onInputFocus: (field: InputField) => void
    onInputBlur: () => void
    onSuggestionSelect: (prediction: GooglePlacePrediction, inputType: InputField) => void
    onUseCurrentLocation: () => void
    onClearStart: () => void
    onClearDestination: () => void
    onClose?: () => void
}

export const RouteInputPanel: React.FC<RouteInputPanelProps> = ({
                                                                    variant = 'overlay',
                                                                    translateY,
                                                                    paddingTop,
                                                                    startValue,
                                                                    destinationValue,
                                                                    activeInput,
                                                                    suggestions,
                                                                    isLoading,
                                                                    isUsingCurrentLocation,
                                                                    isSearchingRoute,
                                                                    route,
                                                                    selectedStart,
                                                                    selectedDestination,
                                                                    onStartChange,
                                                                    onDestinationChange,
                                                                    onInputFocus,
                                                                    onInputBlur,
                                                                    onSuggestionSelect,
                                                                    onUseCurrentLocation,
                                                                    onClearStart,
                                                                    onClearDestination,
                                                                    onClose,
                                                                }) => {

    const isEmbedded = variant === 'embedded'

    // Determine the current input value based on active field
    const currentInputValue = activeInput === 'start' ? startValue : destinationValue
    const isTyping = currentInputValue.length > 0

    // Check if places are confirmed (selected from suggestions)
    const isStartConfirmed = isUsingCurrentLocation || selectedStart !== null
    const isDestinationConfirmed = selectedDestination !== null

    // Show suggestions panel when input is focused and typing
    const showSuggestions = Boolean(activeInput) && isTyping && (isLoading || suggestions.length > 0)

    // Show quick actions for start input when not confirmed yet
    const showStartQuickActions = activeInput === 'start' && !isStartConfirmed

    // Handle background press to dismiss keyboard and blur
    const handleBackgroundPress = () => {
        Keyboard.dismiss()
        onInputBlur()
    }

    // theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Animated.View
            style={[
                isEmbedded ? styles.containerEmbedded : styles.container,
                !isEmbedded && {paddingTop, transform: [{translateY: translateY!}]},
            ]}
        >
            {/* Header - only in overlay mode, embedded screens bring their own header */}
            {!isEmbedded && (
                <View style={styles.header}>
                    <BackButton onPress={onClose!}/>
                    <Text style={styles.title}>Route prüfen</Text>
                </View>
            )}

            {/* Input Fields */}
            <View style={styles.inputsRow}>
                <RouteTimeline
                    isStartConfirmed={isStartConfirmed}
                    isDestinationConfirmed={isDestinationConfirmed}
                />
                <View style={styles.inputStack}>
                    {/* Start Input - Show as Chip when confirmed AND not editing */}
                    {(isUsingCurrentLocation || selectedStart) && activeInput !== 'start' ? (
                        <SelectedPlaceChip
                            icon={
                                isUsingCurrentLocation
                                    ? <Locate size={18} color="#2563eb"/>
                                    : <Navigation size={18} color={theme.colors.icon}/>
                            }
                            label={isUsingCurrentLocation ? 'Aktueller Standort' : (selectedStart?.label ?? '')}
                            subtitle={isUsingCurrentLocation ? 'GPS-Position' : selectedStart?.subtitle}
                            onEdit={() => onInputFocus('start')}
                            onClear={onClearStart}
                            variant="start"
                        />
                    ) : (
                        <LocationInput
                            icon={<Search size={18} color={theme.colors.icon}/>}
                            value={startValue}
                            placeholder="Startpunkt suchen..."
                            isActive={activeInput === 'start'}
                            onChangeText={onStartChange}
                            onFocus={() => onInputFocus('start')}
                            showClearButton={startValue.length > 0}
                            onClear={onClearStart}
                        />
                    )}

                    {/* Destination Input - Show as Chip when confirmed AND not editing */}
                    {selectedDestination && activeInput !== 'destination' ? (
                        <SelectedPlaceChip
                            icon={<MapPin size={18} color={theme.colors.icon}/>}
                            label={selectedDestination.label}
                            subtitle={selectedDestination.subtitle}
                            onEdit={() => onInputFocus('destination')}
                            onClear={onClearDestination}
                            variant="destination"
                        />
                    ) : (
                        <LocationInput
                            icon={<Search size={18} color="#9ca3af"/>}
                            value={destinationValue}
                            placeholder="Ziel suchen..."
                            isActive={activeInput === 'destination'}
                            onChangeText={onDestinationChange}
                            onFocus={() => onInputFocus('destination')}
                            showClearButton={destinationValue.length > 0}
                            onClear={onClearDestination}
                            returnKeyType="search"
                            isDestination
                        />
                    )}
                </View>
            </View>

            {/* Quick Actions - Current Location Option */}
            {showStartQuickActions && (
                <View style={styles.quickActionsContainer}>
                    <Pressable
                        style={({pressed}) => [
                            styles.quickActionItem,
                            pressed && styles.quickActionItemPressed
                        ]}
                        onPress={onUseCurrentLocation}
                    >
                        <View style={styles.quickActionIconContainer}>
                            <Locate size={20} color="#2563eb"/>
                        </View>
                        <View style={styles.quickActionTextContainer}>
                            <Text style={styles.quickActionTitle}>Aktueller Standort</Text>
                            <Text style={styles.quickActionSubtitle}>GPS-Position verwenden</Text>
                        </View>
                    </Pressable>
                </View>
            )}

            {/* Suggestions */}
            {showSuggestions && activeInput && (
                <SuggestionsList
                    suggestions={suggestions}
                    isLoading={isLoading}
                    onSelect={(prediction) => onSuggestionSelect(prediction, activeInput)}
                />
            )}

            {/* Empty state hint - when typing but no suggestions yet */}
            {activeInput && isTyping && !isLoading && suggestions.length === 0 && currentInputValue.length >= 2 && (
                <View style={styles.emptyStateContainer}>
                    <Text style={styles.emptyStateText}>
                        Keine Ergebnisse für "{currentInputValue}"
                    </Text>
                </View>
            )}

            {/* Route Info - shown when route is found */}
            {isSearchingRoute && (
                <View style={styles.routeInfoContainer}>
                    <ActivityIndicator size="small" color="#2563eb"/>
                    <Text style={styles.routeSearchingText}>Route wird berechnet...</Text>
                </View>
            )}

            {!isSearchingRoute && route && !activeInput && (
                <View style={styles.routeInfoContainer}>
                    <View style={styles.routeInfoRow}>
                        <View style={styles.routeInfoItem}>
                            <Clock size={18} color="#2563eb"/>
                            <Text style={styles.routeInfoValue}>{route.duration}</Text>
                        </View>
                        <View style={styles.routeInfoDivider}/>
                        <View style={styles.routeInfoItem}>
                            <Route size={18} color="#6b7280"/>
                            <Text style={styles.routeInfoValue}>{route.distance}</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Dismissable overlay when input is active */}
            {!isEmbedded && activeInput && (
                <Pressable style={styles.dismissOverlay} onPress={handleBackgroundPress}/>
            )}
        </Animated.View>
    )
}

// Sub-components

interface RouteTimelineProps {
    isStartConfirmed: boolean
    isDestinationConfirmed: boolean
}

const RouteTimeline: React.FC<RouteTimelineProps> = ({isStartConfirmed, isDestinationConfirmed}) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.timeline}>
            <View style={[
                styles.timelineDot,
                isStartConfirmed && styles.confirmedStartDot
            ]}>
                {isStartConfirmed && <Check size={10} color="#ffffff"/>}
            </View>
            <View style={[
                styles.timelineLine,
                (isStartConfirmed && isDestinationConfirmed) && styles.timelineLineActive
            ]}/>
            <View style={[
                styles.timelineDot,
                isDestinationConfirmed && styles.confirmedDestinationDot
            ]}>
                {isDestinationConfirmed && <Check size={10} color="#ffffff"/>}
            </View>
        </View>
    )

}

interface SelectedPlaceChipProps {
    icon: React.ReactNode
    label: string
    subtitle?: string
    onEdit: () => void
    onClear: () => void
    variant: 'start' | 'destination'
}

const SelectedPlaceChip: React.FC<SelectedPlaceChipProps> = ({
                                                                 icon,
                                                                 label,
                                                                 subtitle,
                                                                 onEdit,
                                                                 onClear,
                                                                 variant,
                                                             }) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Pressable
            style={[
                styles.chipWrapper,
                variant === 'start' ? styles.chipStart : styles.chipDestination
            ]}
            onPress={onEdit}
        >
            <View style={[
                styles.chipIconContainer,
                variant === 'start' ? styles.chipIconStart : styles.chipIconDestination
            ]}>
                {icon}
            </View>
            <View style={styles.chipTextContainer}>
                <Text style={styles.chipLabel} numberOfLines={1}>{label}</Text>
                {subtitle && (
                    <Text style={styles.chipSubtitle} numberOfLines={1}>{subtitle}</Text>
                )}
            </View>
            <Pressable
                onPress={(e) => {
                    e.stopPropagation?.()
                    onClear()
                }}
                hitSlop={12}
                style={styles.chipClearButton}
            >
                <X size={16} color="#6b7280"/>
            </Pressable>
        </Pressable>
    )
}

interface LocationInputProps {
    icon: React.ReactNode
    value: string
    placeholder: string
    isActive: boolean
    onChangeText: (text: string) => void
    onFocus: () => void
    showClearButton: boolean
    onClear: () => void
    returnKeyType?: 'done' | 'search'
    isDestination?: boolean
    autoFocusOnMount?: boolean
}

const LocationInput: React.FC<LocationInputProps> = ({
                                                         icon,
                                                         value,
                                                         placeholder,
                                                         isActive,
                                                         onChangeText,
                                                         onFocus,
                                                         showClearButton,
                                                         onClear,
                                                         returnKeyType = 'search',
                                                         isDestination = false,
                                                         autoFocusOnMount = false,
                                                     }) => {
    const inputRef = useRef<TextInput>(null)

    // Auto-focus when becoming active or on mount if requested
    useEffect(() => {
        if (isActive || autoFocusOnMount) {
            // Small delay to ensure the component is fully mounted
            const timer = setTimeout(() => {
                inputRef.current?.focus()
            }, 50)
            return () => clearTimeout(timer)
        }
    }, [isActive, autoFocusOnMount])

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Pressable
            style={[
                styles.inputWrapper,
                isActive && styles.activeInputWrapper,
            ]}
            onPress={() => {
                onFocus()
                inputRef.current?.focus()
            }}
        >
            {icon}
            <TextInput
                ref={inputRef}
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#9ca3af"
                returnKeyType={returnKeyType}
                onFocus={onFocus}
            />
            {showClearButton && (
                <Pressable onPress={onClear} hitSlop={8}>
                    <X size={18} color="#9ca3af"/>
                </Pressable>
            )}
        </Pressable>
    )
}

interface SuggestionsListProps {
    suggestions: GooglePlacePrediction[]
    isLoading: boolean
    onSelect: (prediction: GooglePlacePrediction) => void
}

const SuggestionsList: React.FC<SuggestionsListProps> = ({
                                                             suggestions,
                                                             isLoading,
                                                             onSelect,
                                                         }) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <View style={styles.suggestionsContainer}>
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#2563eb"/>
                    <Text style={styles.loadingText}>Suche...</Text>
                </View>
            ) : (
                suggestions.map((prediction, index) => (
                    <Pressable
                        key={prediction.place_id}
                        style={({pressed}) => [
                            styles.suggestionItem,
                            pressed && styles.suggestionItemPressed,
                            index === suggestions.length - 1 && styles.suggestionItemLast
                        ]}
                        onPress={() => onSelect(prediction)}
                    >
                        <View style={styles.suggestionIconContainer}>
                            <MapPin size={16} color={theme.colors.icon}/>
                        </View>

                        <View style={styles.suggestionTextContainer}>
                            <Text style={styles.suggestionTitle} numberOfLines={1}>
                                {prediction.structured_formatting.main_text}
                            </Text>
                            {prediction.structured_formatting.secondary_text && (
                                <Text style={styles.suggestionSubtitle} numberOfLines={1}>
                                    {prediction.structured_formatting.secondary_text}
                                </Text>
                            )}
                        </View>
                    </Pressable>
                ))
            )}
        </View>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            backgroundColor: theme.colors.surface,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
            paddingHorizontal: 20,
            paddingBottom: 20,
            shadowColor: '#000000',
            shadowOpacity: 0.1,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
            zIndex: 20,
        },

        header: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            marginBottom: 18,
        },

        title: {
            fontSize: 20,
            fontWeight: '700',
            color: theme.colors.text,
        },

        inputsRow: {
            flexDirection: 'row',
            gap: 14,
        },

        timeline: {
            alignItems: 'center',
            paddingVertical: 14,
        },

        timelineDot: {
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: theme.colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },

        confirmedStartDot: {
            backgroundColor: theme.colors.primary,
        },

        confirmedDestinationDot: {
            backgroundColor: theme.colors.secondary,
        },

        timelineLine: {
            flex: 1,
            width: 2,
            backgroundColor: theme.colors.border,
            marginVertical: 4,
        },

        timelineLineActive: {
            backgroundColor: theme.colors.primary,
        },

        inputStack: {
            flex: 1,
            gap: 10,
        },

        inputWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.colors.surface,
            borderRadius: 14,
            paddingHorizontal: 14,
            height: 50,
            gap: 10,
            borderWidth: 2,
            borderColor: theme.colors.border,
        },

        activeInputWrapper: {
            borderColor: theme.colors.primary,
        },

        input: {
            flex: 1,
            fontSize: 15,
            color: theme.colors.text,
        },

        // Chips
        chipWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            borderRadius: 14,
            paddingLeft: 4,
            paddingRight: 10,
            height: 50,
            gap: 10,
        },

        chipStart: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        chipDestination: {
            backgroundColor: theme.colors.successSoftBg,
        },

        chipIconContainer: {
            width: 42,
            height: 42,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
        },

        chipIconStart: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        chipIconDestination: {
            backgroundColor: theme.colors.successSoftBg,
        },

        chipTextContainer: {
            flex: 1,
        },

        chipLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text,
        },

        chipSubtitle: {
            fontSize: 12,
            color: theme.colors.textSecondary,
            marginTop: 1,
        },

        chipClearButton: {
            padding: 6,
        },

        // Empty State
        emptyStateContainer: {
            marginTop: 12,
            paddingVertical: 16,
            paddingHorizontal: 16,
            backgroundColor: theme.colors.surface,
            borderRadius: 14,
            alignItems: 'center',
        },

        emptyStateText: {
            fontSize: 14,
            color: theme.colors.textSecondary,
        },

        // Quick Actions
        quickActionsContainer: {
            marginTop: 12,
            backgroundColor: theme.colors.surface,
            borderRadius: 14,
            overflow: 'hidden',
        },

        quickActionItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 14,
            paddingHorizontal: 14,
            gap: 12,
        },

        quickActionItemPressed: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        quickActionIconContainer: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.colors.accentSoftBg,
            alignItems: 'center',
            justifyContent: 'center',
        },

        quickActionTextContainer: {
            flex: 1,
        },

        quickActionTitle: {
            fontSize: 15,
            fontWeight: '600',
            color: theme.colors.text,
        },

        quickActionSubtitle: {
            fontSize: 13,
            color: theme.colors.textSecondary,
            marginTop: 2,
        },

        // Suggestions
        suggestionsContainer: {
            marginTop: 12,
            backgroundColor: theme.colors.surface,
            borderRadius: 14,
            overflow: 'hidden',
        },

        loadingContainer: {
            flexDirection: 'row',
            padding: 16,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
        },

        loadingText: {
            fontSize: 14,
            color: theme.colors.textSecondary,
        },

        suggestionItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: 14,
            gap: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
        },

        suggestionItemPressed: {
            backgroundColor: theme.colors.accentSoftBg,
        },

        suggestionItemLast: {
            borderBottomWidth: 0,
        },

        suggestionIconContainer: {
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
        },

        suggestionTextContainer: {
            flex: 1,
        },

        suggestionTitle: {
            fontSize: 15,
            fontWeight: '500',
            color: theme.colors.text,
        },

        suggestionSubtitle: {
            fontSize: 13,
            color: theme.colors.textSecondary,
            marginTop: 2,
        },

        // Route Info
        routeInfoContainer: {
            marginTop: 16,
            backgroundColor: theme.colors.successSoftBg,
            borderRadius: 14,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
        },

        routeSearchingText: {
            fontSize: 14,
            color: theme.colors.textSecondary,
        },

        routeInfoRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 20,
        },

        routeInfoItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },

        routeInfoValue: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.colors.text,
        },

        routeInfoDivider: {
            width: 1,
            height: 24,
            backgroundColor: theme.colors.border,
        },

        // Dismiss overlay
        dismissOverlay: {
            position: 'absolute',
            top: '100%',
            left: -20,
            right: -20,
            height: 2000,
            backgroundColor: 'transparent',
        },

        containerEmbedded: {
            backgroundColor: theme.colors.surface,
            borderRadius: 18,
            padding: 16,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
    })
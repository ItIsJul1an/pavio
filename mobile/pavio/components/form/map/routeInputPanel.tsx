import React from 'react'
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
import {Navigation, MapPin, X, Search} from 'lucide-react-native'
import {GooglePlacePrediction, InputField} from '../../../shared/types/placesSearch'
import {BackButton} from '../buttons/rounded/backButton'
import {DEFAULT_START_LOCATION} from '../../../shared/constants/mapConstants'

interface RouteInputPanelProps {
    translateY: Animated.Value
    paddingTop: number
    startValue: string
    destinationValue: string
    activeInput: InputField | null
    suggestions: GooglePlacePrediction[]
    isLoading: boolean
    onStartChange: (value: string) => void
    onDestinationChange: (value: string) => void
    onInputFocus: (field: InputField) => void
    onSuggestionSelect: (prediction: GooglePlacePrediction, inputType: InputField) => void
    onResetStart: () => void
    onClose: () => void
    onSearch: () => void
}

export const RouteInputPanel: React.FC<RouteInputPanelProps> = ({
                                                                    translateY,
                                                                    paddingTop,
                                                                    startValue,
                                                                    destinationValue,
                                                                    activeInput,
                                                                    suggestions,
                                                                    isLoading,
                                                                    onStartChange,
                                                                    onDestinationChange,
                                                                    onInputFocus,
                                                                    onSuggestionSelect,
                                                                    onResetStart,
                                                                    onClose,
                                                                    onSearch,
                                                                }) => {

    const showSuggestions = Boolean(activeInput) && (isLoading || suggestions.length > 0)

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    paddingTop,
                    transform: [{translateY}],
                },
            ]}
        >
            {/* Header */}
            <View style={styles.header}>
                <BackButton onPress={onClose}/>
                <Text style={styles.title}>Route prüfen</Text>
            </View>

            {/* Input Fields */}
            <View style={styles.inputsRow}>
                <RouteTimeline/>
                <View style={styles.inputStack}>
                    <LocationInput
                        icon={<Navigation size={18} color="#2563eb"/>}
                        value={startValue}
                        placeholder="Startpunkt"
                        isActive={activeInput === 'start'}
                        onChangeText={onStartChange}
                        onFocus={() => onInputFocus('start')}
                        showClearButton={activeInput === 'start' && startValue !== DEFAULT_START_LOCATION}
                        onClear={onResetStart}
                    />
                    <LocationInput
                        icon={<MapPin size={18} color="#111111"/>}
                        value={destinationValue}
                        placeholder="Wohin möchtest du?"
                        isActive={activeInput === 'destination'}
                        onChangeText={onDestinationChange}
                        onFocus={() => onInputFocus('destination')}
                        showClearButton={Boolean(destinationValue)}
                        onClear={() => onDestinationChange('')}
                        returnKeyType="search"
                        isDestination
                    />
                </View>
            </View>

            {/* Suggestions */}
            {showSuggestions && activeInput && (
                <SuggestionsList
                    suggestions={suggestions}
                    isLoading={isLoading}
                    onSelect={(prediction) => onSuggestionSelect(prediction, activeInput)}
                />
            )}

            {/* Search Button */}
            <Pressable style={styles.searchButton} onPress={onSearch}>
                <Search size={20} color="#ffffff"/>
                <Text style={styles.searchButtonText}>Suchen</Text>
            </Pressable>
        </Animated.View>
    )
}

// Sub-components

const RouteTimeline: React.FC = () => (
    <View style={styles.timeline}>
        <View style={styles.startDot}/>
        <View style={styles.timelineLine}/>
        <View style={styles.destinationDot}/>
    </View>
)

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
                                                         returnKeyType = 'done',
                                                         isDestination = false,
                                                     }) => (
    <View
        style={[
            styles.inputWrapper,
            isDestination && styles.destinationInputWrapper,
            isActive && styles.activeInputWrapper,
        ]}
    >
        {icon}
        <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            returnKeyType={returnKeyType}
            onFocus={onFocus}
        />
        {showClearButton && (
            <Pressable onPress={onClear}>
                <X size={18} color="#9ca3af"/>
            </Pressable>
        )}
    </View>
)

interface SuggestionsListProps {
    suggestions: GooglePlacePrediction[]
    isLoading: boolean
    onSelect: (prediction: GooglePlacePrediction) => void
}

const SuggestionsList: React.FC<SuggestionsListProps> = ({
                                                             suggestions,
                                                             isLoading,
                                                             onSelect,
                                                         }) => (

    <View style={styles.suggestionsContainer}>
        {
            isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#2563eb"/>
                </View>
            )
        }

        {
            !isLoading && suggestions.length === 0 && (
                <View style={styles.emptySuggestionsContainer}>
                    <Text style={styles.emptySuggestionsText}>
                        Keine Vorschläge gefunden
                    </Text>
                </View>
            )
        }

        {
            suggestions.map((prediction) => (
                <Pressable key={prediction.place_id}
                           style={styles.suggestionItem}
                           onPress={() => onSelect(prediction)}>

                    <MapPin size={16} color="#8b8b8b"/>

                    <View style={styles.suggestionTextContainer}>
                        <Text style={styles.suggestionTitle}>
                            {prediction.structured_formatting.main_text}
                        </Text>

                        {
                            prediction.structured_formatting.secondary_text && (
                                <Text style={styles.suggestionSubtitle}>
                                    {prediction.structured_formatting.secondary_text}
                                </Text>
                            )
                        }
                    </View>
                </Pressable>
            ))
        }
    </View>
)

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingHorizontal: 20,
        paddingBottom: 20,
        shadowColor: '#000000',
        shadowOpacity: 0.1,
        shadowRadius: 16,
        shadowOffset: {width: 0, height: 8},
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
        color: '#111111',
    },
    inputsRow: {
        flexDirection: 'row',
        gap: 14,
    },
    timeline: {
        alignItems: 'center',
        paddingVertical: 14,
    },
    startDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#2563eb',
    },
    timelineLine: {
        flex: 1,
        width: 2,
        backgroundColor: '#e5e7eb',
        marginVertical: 4,
    },
    destinationDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#111111',
    },
    inputStack: {
        flex: 1,
        gap: 10,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f3f4f6',
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 50,
        gap: 10,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    destinationInputWrapper: {
        backgroundColor: '#f9fafb',
    },
    activeInputWrapper: {
        borderColor: '#2563eb',
        backgroundColor: '#ffffff',
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#111111',
    },
    suggestionsContainer: {
        marginTop: 12,
        backgroundColor: '#f9fafb',
        borderRadius: 14,
        overflow: 'hidden',
    },
    loadingContainer: {
        padding: 12,
        alignItems: 'center',
    },
    emptySuggestionsContainer: {
        paddingVertical: 14,
        paddingHorizontal: 14,
        alignItems: 'center',
    },
    emptySuggestionsText: {
        fontSize: 14,
        color: '#6b7280',
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 14,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    suggestionTextContainer: {
        flex: 1,
    },
    suggestionTitle: {
        fontSize: 15,
        fontWeight: '500',
        color: '#111111',
    },
    suggestionSubtitle: {
        fontSize: 13,
        color: '#6b7280',
        marginTop: 2,
    },
    searchButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#111111',
        borderRadius: 14,
        height: 52,
        marginTop: 16,
        gap: 8,
    },
    searchButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
})
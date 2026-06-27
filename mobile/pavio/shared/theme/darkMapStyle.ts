/**
 * @fileoverview Google Maps Styling für den Dark Mode
 *
 * Definiert benutzerdefinierte Kartenstile für Google Maps,
 * die zum Dark Theme der App passen. Die Farben sind auf
 * die Pavio-Farbpalette abgestimmt.
 *
 * @module theme/darkMapStyle
 *
 * @see {@link https://developers.google.com/maps/documentation/javascript/style-reference}
 *
 * @example
 * ```typescript
 * import { darkMapStyle } from './darkMapStyle';
 *
 * <MapView
 *   customMapStyle={isDarkMode ? darkMapStyle : undefined}
 *   // ...
 * />
 * ```
 */

/**
 * Google Maps Stil-Array für den Dark Mode.
 *
 * Definiert Farben für verschiedene Kartenelemente:
 * - Geometrie (Landmassen, Gebäude)
 * - Beschriftungen (Text, Rahmen)
 * - Straßen (normale Straßen, Autobahnen)
 * - Wasser
 * - Points of Interest (POIs)
 *
 * Die Farbwerte sind auf die dunkle Pavio-Palette abgestimmt,
 * um eine konsistente visuelle Erfahrung zu gewährleisten.
 *
 * @constant {google.maps.MapTypeStyle[]}
 *
 * @example
 * ```typescript
 * // In react-native-maps
 * <MapView
 *   customMapStyle={darkMapStyle}
 *   provider={PROVIDER_GOOGLE}
 * />
 * ```
 *
 * @example
 * ```typescript
 * // Bedingte Anwendung basierend auf Theme
 * const theme = useTheme();
 *
 * <MapView
 *   customMapStyle={theme.mode === 'dark' ? darkMapStyle : []}
 * />
 * ```
 */
export const darkMapStyle = [
    /**
     * Basis-Geometrie (Landmassen, Gebäude)
     * Dunkles Grau als Grundfarbe
     */
    {elementType: 'geometry', stylers: [{color: '#1d1f27'}]},

    /**
     * Beschriftungs-Text
     * Gedämpftes Grau für lesbare aber nicht störende Labels
     */
    {elementType: 'labels.text.fill', stylers: [{color: '#8a8fa3'}]},

    /**
     * Beschriftungs-Rahmen/Schatten
     * Dunkler Hintergrund für bessere Lesbarkeit
     */
    {elementType: 'labels.text.stroke', stylers: [{color: '#1d1f27'}]},

    /**
     * Normale Straßen
     * Leicht helleres Grau zur Unterscheidung
     */
    {featureType: 'road', elementType: 'geometry', stylers: [{color: '#2c2f3a'}]},

    /**
     * Autobahnen und Hauptstraßen
     * Noch etwas heller für Hierarchie
     */
    {featureType: 'road.highway', elementType: 'geometry', stylers: [{color: '#3a3d4a'}]},

    /**
     * Wasserflächen (Flüsse, Seen, Meer)
     * Sehr dunkles Blau-Schwarz
     */
    {featureType: 'water', elementType: 'geometry', stylers: [{color: '#0e1116'}]},

    /**
     * Points of Interest Beschriftungen
     * Gedämpft um nicht von der Route abzulenken
     */
    {featureType: 'poi', elementType: 'labels.text.fill', stylers: [{color: '#6b7080'}]},
]
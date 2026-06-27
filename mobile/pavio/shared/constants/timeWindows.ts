/**
 * @fileoverview Zeitfenster-Konfiguration für Routenbenachrichtigungen
 *
 * Dieses Modul definiert die verfügbaren Zeitfenster, in denen
 * Benutzer über Sperren auf ihren gespeicherten Routen informiert
 * werden möchten. Die Zeitfenster ermöglichen intelligente
 * Benachrichtigungen basierend auf den Nutzungsgewohnheiten.
 *
 * @module constants/timeWindows
 *
 * @example
 * ```typescript
 * import { TIME_WINDOW_OPTIONS, TimeWindowId } from './timeWindows';
 *
 * // Auswahl-Dropdown erstellen
 * <Picker
 *   selectedValue={selectedTimeWindow}
 *   onValueChange={(value: TimeWindowId) => setSelectedTimeWindow(value)}
 * >
 *   {TIME_WINDOW_OPTIONS.map(option => (
 *     <Picker.Item
 *       key={option.id}
 *       label={option.label}
 *       value={option.id}
 *     />
 *   ))}
 * </Picker>
 * ```
 */

/**
 * Identifier für Zeitfenster.
 *
 * @typedef {string} TimeWindowId
 *
 * - `'all_day'` - Ganztägig (0:00 - 24:00)
 * - `'commute'` - Pendler (Morgens 6-9 + Abends 16-19)
 * - `'morning'` - Nur Morgens (6:00 - 9:00)
 * - `'evening'` - Nur Abends (16:00 - 19:00)
 */
export type TimeWindowId = 'all_day' | 'commute' | 'morning' | 'evening'

/**
 * Konfiguration für ein einzelnes Zeitfenster.
 *
 * @interface TimeWindowOption
 *
 * @example
 * ```typescript
 * const morningOption: TimeWindowOption = {
 *   id: 'morning',
 *   label: 'Nur Morgens',
 *   ranges: [{ startHour: 6, endHour: 9 }]
 * };
 * ```
 */
export interface TimeWindowOption {
    /** Eindeutiger Identifier des Zeitfensters */
    id: TimeWindowId
    /** Anzeige-Label für die Benutzeroberfläche (lokalisiert) */
    label: string
    /**
     * Stundenbereiche, in denen das Zeitfenster aktiv ist.
     * Mehrere Bereiche ermöglichen nicht-zusammenhängende Fenster (z.B. Pendler).
     */
    ranges: {
        /** Startstunde (0-23) */
        startHour: number
        /** Endstunde (1-24, exklusiv) */
        endHour: number
    }[]
}

/**
 * Verfügbare Zeitfenster-Optionen für die Routenkonfiguration.
 *
 * Diese Optionen werden dem Benutzer beim Speichern einer Route
 * angezeigt, um festzulegen, wann Benachrichtigungen über Sperren
 * gewünscht sind.
 *
 * @constant {TimeWindowOption[]}
 *
 * @example
 * ```typescript
 * // Prüfen ob aktuelle Uhrzeit in einem Zeitfenster liegt
 * function isWithinTimeWindow(windowId: TimeWindowId): boolean {
 *   const now = new Date();
 *   const currentHour = now.getHours();
 *
 *   const option = TIME_WINDOW_OPTIONS.find(o => o.id === windowId);
 *   if (!option) return false;
 *
 *   return option.ranges.some(range =>
 *     currentHour >= range.startHour && currentHour < range.endHour
 *   );
 * }
 *
 * // Verwendung
 * if (isWithinTimeWindow('commute')) {
 *   sendNotification('Achtung! Sperre auf deiner Pendelroute!');
 * }
 * ```
 *
 * @example
 * ```typescript
 * // TimeWindow-Select Komponente
 * import { TIME_WINDOW_OPTIONS } from './timeWindows';
 *
 * function TimeWindowSelect({ value, onChange }) {
 *   return (
 *     <View>
 *       {TIME_WINDOW_OPTIONS.map(option => (
 *         <TouchableOpacity
 *           key={option.id}
 *           onPress={() => onChange(option.id)}
 *           style={[
 *             styles.option,
 *             value === option.id && styles.optionSelected
 *           ]}
 *         >
 *           <Text>{option.label}</Text>
 *         </TouchableOpacity>
 *       ))}
 *     </View>
 *   );
 * }
 * ```
 */
export const TIME_WINDOW_OPTIONS: TimeWindowOption[] = [
    {
        id: 'all_day',
        label: 'Ganztägig',
        ranges: [{startHour: 0, endHour: 24}]
    },
    {
        id: 'commute',
        label: 'Morgens & Abends (Pendeln)',
        ranges: [
            {startHour: 6, endHour: 9},
            {startHour: 16, endHour: 19}
        ],
    },
    {
        id: 'morning',
        label: 'Nur Morgens',
        ranges: [{startHour: 6, endHour: 9}]
    },
    {
        id: 'evening',
        label: 'Nur Abends',
        ranges: [{startHour: 16, endHour: 19}]
    },
]
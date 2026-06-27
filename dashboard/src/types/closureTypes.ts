/**
 * @fileoverview Typdefinitionen für Sperrentypen (Closure Types).
 *
 * Definiert alle verfügbaren Kategorien von Straßensperren und
 * stellt typsichere Optionen für Formulare und Filterung bereit.
 *
 * @module types/closureTypes
 */

/**
 * Verfügbare Sperrentypen mit Wert und deutschem Label.
 *
 * Wird als `const` deklariert, um Literal Types zu erhalten.
 */
const closureTypeOptions = [
    {
        value: 'construction',
        label: 'Baustelle',
    },
    {
        value: 'maintenance',
        label: 'Wartung',
    },
    {
        value: 'alternating_traffic',
        label: 'Wechselverkehr',
    },
    {
        value: 'road_closure',
        label: 'Straßensperre',
    },
    {
        value: 'traffic_lights',
        label: 'Ampelregelung',
    },
    {
        value: 'congestion',
        label: 'Stau',
    },
    {
        value: 'event',
        label: 'Veranstaltung',
    },
    {
        value: 'market',
        label: 'Markt',
    },
    {
        value: 'procession',
        label: 'Umzug / Prozession',
    },
    {
        value: 'hazard',
        label: 'Gefahrenstelle',
    },
    {
        value: 'other',
        label: 'Sonstiges',
    },
] as const

/**
 * Array aller Sperrentyp-Werte als Tuple.
 * Wird für Zod-Validierung mit `z.enum()` benötigt.
 */
const closureTypes = closureTypeOptions.map((option) => option.value) as [
    ClosureType,
    ...ClosureType[],
]

/**
 * Union Type aller möglichen Sperrentyp-Werte.
 *
 * @example
 * const myType: ClosureType = 'construction' // ✓ gültig
 * const invalid: ClosureType = 'unknown'     // ✗ TypeScript-Fehler
 */
type ClosureType = typeof closureTypeOptions[number]['value']

/**
 * Mapping von Sperrentyp-Wert zu deutschem Label.
 * Ermöglicht einfache Anzeige des lesbaren Namens.
 *
 * @example
 * closureTypeLabels['construction'] // => 'Baustelle'
 */
const closureTypeLabels: Record<ClosureType, string> = Object.fromEntries(
    closureTypeOptions.map((option) => [option.value, option.label]),
) as Record<ClosureType, string>

export {
    closureTypeOptions,
    closureTypes,
    type ClosureType,
    closureTypeLabels,
}
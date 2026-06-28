/**
 * @fileoverview Debounce-Hook für verzögerte Wertaktualisierungen.
 *
 * Dieser Hook verzögert die Aktualisierung eines Werts um eine
 * spezifizierte Zeit. Nützlich für Suchen, API-Aufrufe und andere
 * Operationen, die nicht bei jeder Tastatureingabe ausgeführt werden sollen.
 *
 * @module hooks/useDebounce
 */

import {useState, useEffect} from 'react'

/**
 * Verzögert die Aktualisierung eines Werts.
 *
 * Der zurückgegebene Wert wird erst aktualisiert, wenn sich der
 * Eingabewert für die angegebene Zeitspanne nicht mehr geändert hat.
 * Dies reduziert die Anzahl der Updates bei schnellen aufeinanderfolgenden
 * Änderungen (z.B. Tastatureingaben).
 *
 * @template T - Typ des zu debouncing Werts
 * @param value - Der zu debouncing Wert
 * @param delay - Verzögerung in Millisekunden
 * @returns Der verzögerte Wert
 *
 * @example
 * ```tsx
 * // Suchfeld mit debounced API-Aufruf
 * const [searchQuery, setSearchQuery] = useState('')
 * const debouncedQuery = useDebounce(searchQuery, 300)
 *
 * useEffect(() => {
 *   if (debouncedQuery) {
 *     searchAPI(debouncedQuery)
 *   }
 * }, [debouncedQuery])
 *
 * <TextInput
 *   value={searchQuery}
 *   onChangeText={setSearchQuery}
 *   placeholder="Suchen..."
 * />
 * ```
 *
 * @example
 * ```tsx
 * // Mit verschiedenen Datentypen
 * const debouncedNumber = useDebounce(sliderValue, 100)
 * const debouncedObject = useDebounce({ lat, lng }, 500)
 * ```
 */
const useDebounce = <T>(value: T, delay: number): T => {

    /** Interner State für den verzögerten Wert */
    const [debouncedValue, setDebouncedValue] = useState<T>(value)

    useEffect(() => {
        /**
         * Timer, der den Wert nach der Verzögerung aktualisiert.
         * Bei jeder Wertänderung wird der Timer neu gestartet.
         */
        const handler = setTimeout(() => {
            setDebouncedValue(value)
        }, delay)

        /**
         * Cleanup: Löscht den Timer bei Wertänderung oder Unmount.
         * Dies verhindert veraltete Updates und Memory Leaks.
         */
        return () => clearTimeout(handler)
    }, [value, delay])

    return debouncedValue
}

export default useDebounce
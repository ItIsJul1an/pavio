/**
 * @fileoverview Typdefinitionen für Route-Sperren-Übereinstimmungen
 *
 * Dieses Modul definiert die Struktur für das Tracking von Übereinstimmungen
 * zwischen Benutzerrouten und Straßensperren. Diese Matches werden verwendet,
 * um Benutzer über relevante Sperren zu informieren und Duplikat-Benachrichtigungen
 * zu vermeiden.
 *
 * @module types/user_route_match
 */

/**
 * Dokumentierte Übereinstimmung zwischen einer Benutzerroute und einer Sperre.
 *
 * Wird in Firestore gespeichert, wenn eine neue Sperre eine bestehende
 * Benutzerroute betrifft. Ermöglicht das Tracking von bereits gesendeten
 * Benachrichtigungen und die Anzeige von Routenwarnungen.
 *
 * @interface UserRouteMatch
 *
 * @remarks
 * Diese Matches werden typischerweise von einer Cloud Function erstellt,
 * die bei neuen Sperren alle betroffenen Routen ermittelt.
 *
 * @example
 * ```typescript
 * // Match wird erstellt wenn eine neue Sperre eine Route betrifft
 * const match: UserRouteMatch = {
 *   id: 'match_abc123',
 *   routeId: 'route_xyz789',
 *   closureId: 'closure_def456',
 *   userId: 'user_ghi012',
 *   matchedAt: new Date('2024-03-15T14:30:00Z')
 * };
 *
 * // Abfrage: Alle Matches für einen Benutzer
 * const userMatches = await firestore
 *   .collection('user_route_matches')
 *   .where('userId', '==', currentUser.uid)
 *   .get();
 *
 * // Prüfen ob bereits benachrichtigt wurde
 * const alreadyNotified = userMatches.docs.some(
 *   doc => doc.data().closureId === newClosureId
 * );
 * ```
 */
interface UserRouteMatch {
    /** Eindeutige Match-ID (Firestore Document ID) */
    id: string
    /** ID der betroffenen Benutzerroute */
    routeId: string
    /** ID der Sperre, die die Route betrifft */
    closureId: string
    /** ID des Benutzers (für schnelle Abfragen) */
    userId: string
    /**
     * Zeitpunkt, zu dem die Übereinstimmung erkannt wurde.
     * Wird für Sortierung und Anzeige "Neue Sperren auf deiner Route" verwendet.
     */
    matchedAt: Date
}

export {
    UserRouteMatch
}
/**
 * @fileoverview Hook für Routen-Sperren-Benachrichtigungen.
 *
 * Dieser Hook überwacht, ob gespeicherte Benutzerrouten von neuen
 * Sperren betroffen sind, und löst Benachrichtigungen aus.
 * Verhindert Duplikat-Benachrichtigungen durch State-Tracking.
 *
 * @module hooks/useRouteClosureNotification
 */

import {useEffect, useRef} from "react";
import {isRouteAffectedByClosure, UserRouteDoc, ClosureDoc} from "../shared/utils/routeClosureCheck";

/**
 * Erweiterte Route mit ID und optionalem Namen.
 *
 * @internal
 */
type RouteWithId = UserRouteDoc & { id: string; name?: string };

/**
 * Parameter für den useRouteNotifications Hook.
 */
type Params = {
    /** Array der Benutzerrouten (kann null/undefined sein beim Laden) */
    routes: RouteWithId[] | null | undefined;
    /** Array aller bekannten Sperren (kann null/undefined sein beim Laden) */
    closures: ClosureDoc[] | null | undefined;
    /**
     * Callback, der bei einer neuen Übereinstimmung aufgerufen wird.
     *
     * @param route - Die betroffene Route
     * @param closure - Die Sperre, die die Route betrifft
     * @param title - Vorgeschlagener Benachrichtigungstitel
     * @param body - Vorgeschlagener Benachrichtigungstext
     */
    onNotify: (route: RouteWithId, closure: ClosureDoc, title: string, body: string) => void;
};

/**
 * Überwacht Routen auf neue Sperren und löst Benachrichtigungen aus.
 *
 * Dieser Hook prüft bei jeder Änderung von `routes` oder `closures`,
 * ob eine der gespeicherten Routen von einer Sperre betroffen ist.
 * Wenn eine neue Übereinstimmung gefunden wird (die vorher nicht
 * existierte), wird der `onNotify` Callback aufgerufen.
 *
 * **Duplikat-Vermeidung:**
 * Der Hook verfolgt intern, welche Routen bereits als betroffen
 * gemeldet wurden. Eine Benachrichtigung wird nur ausgelöst, wenn:
 * - Eine Route erstmals von einer Sperre betroffen ist
 * - NICHT wenn die Route bereits in einem vorherigen Check betroffen war
 *
 * @param params - Hook-Parameter
 *
 * @example
 * ```tsx
 * // In einer App-Komponente
 * const { routes } = useUserRoutes()
 * const { closures } = useClosures()
 *
 * useRouteNotifications({
 *   routes,
 *   closures,
 *   onNotify: (route, closure, title, body) => {
 *     // Push-Notification senden
 *     Notifications.scheduleNotificationAsync({
 *       content: { title, body },
 *       trigger: null, // Sofort
 *     })
 *
 *     // Oder In-App-Modal anzeigen
 *     setNotificationModal({ route, closure, title, body })
 *   }
 * })
 * ```
 *
 * @example
 * ```tsx
 * // Mit React Query
 * const { data: routes } = useQuery('routes', fetchUserRoutes)
 * const { data: closures } = useQuery('closures', fetchClosures)
 *
 * useRouteNotifications({
 *   routes: routes ?? [],
 *   closures: closures ?? [],
 *   onNotify: handleRouteNotification,
 * })
 * ```
 */
export function useRouteNotifications({routes, closures, onNotify}: Params) {
    /**
     * Tracking-State für bereits gemeldete Routen.
     * Key: Route-ID, Value: true wenn aktuell betroffen.
     * Persistiert zwischen Renders mittels Ref.
     */
    const lastState = useRef<Record<string, boolean>>({});

    useEffect(() => {
        // Frühzeitiger Abbruch wenn Daten noch nicht geladen
        if (!routes?.length || !closures?.length) return;

        routes.forEach((route) => {
            // Prüfe ob Route von irgendeiner Sperre betroffen ist
            const matchedClosure = closures.find((closure) =>
                isRouteAffectedByClosure(route, closure)
            );

            // Benachrichtigung nur bei NEUER Übereinstimmung
            // (nicht wenn Route bereits vorher betroffen war)
            if (matchedClosure && !lastState.current[route.id]) {
                onNotify(
                    route,
                    matchedClosure,
                    "⚠️ Sperre auf deiner Route",
                    `Eine Baustelle betrifft "${route.name ?? "deine Strecke"}"`
                );
            }

            // State aktualisieren für nächsten Check
            lastState.current[route.id] = !!matchedClosure;
        });
    }, [routes, closures, onNotify]);
}
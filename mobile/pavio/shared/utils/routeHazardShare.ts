/**
 * @fileoverview Funktionen zum Teilen von Routenwarnungen
 *
 * Dieses Modul enthält alle Funktionen zur Erstellung von
 * teilbaren Nachrichten über Straßensperren und Routenwarnungen.
 * Die generierten Texte sind für das Teilen über Social Media,
 * Messenger oder E-Mail optimiert.
 *
 * @module utils/routeHazardShare
 *
 * @example
 * ```typescript
 * import {
 *   buildRouteHazardShareMessage,
 *   buildRouteHazardShareTitle,
 *   getRouteHazardShareUrl
 * } from './routeHazardShare';
 *
 * // Teilen-Dialog öffnen
 * await Share.share({
 *   title: buildRouteHazardShareTitle(closure),
 *   message: buildRouteHazardShareMessage({ route, closure, affectedClosuresCount: 1 }),
 *   url: getRouteHazardShareUrl()
 * });
 * ```
 */

import type {RouteInfo} from '../types/routeInfo'
import type {ClosureImpact, ClosureType, Closure} from '../types/closure'

/**
 * Name der App für Branding in geteilten Nachrichten.
 * @constant {string}
 */
const APP_NAME = 'Pavio'

/**
 * Tagline der App für geteilte Nachrichten.
 * @constant {string}
 */
const APP_TAGLINE = 'Weg frei? Pavio weiß es.'

/**
 * URL der App-Webseite für geteilte Nachrichten.
 * @constant {string}
 */
const APP_SHARE_URL = 'https://pavio.app'

/**
 * Deutsche Bezeichnungen für alle Sperren-Typen.
 *
 * Wird in geteilten Nachrichten verwendet, um den Typ
 * der Sperre verständlich darzustellen.
 *
 * @constant {Record<ClosureType, string>}
 */
const TYPE_LABELS: Record<ClosureType, string> = {
    construction: 'Baustelle',
    maintenance: 'Instandhaltung',
    alternating_traffic: 'Wechselverkehr',
    road_closure: 'Straßensperre',
    traffic_lights: 'Ampelregelung',
    congestion: 'Stau',
    event: 'Veranstaltung',
    market: 'Markt',
    procession: 'Umzug',
    hazard: 'Gefahrenstelle',
    other: 'Hinweis',
}

/**
 * Emojis für alle Sperren-Typen.
 *
 * Werden in geteilten Nachrichten für visuelle Hervorhebung verwendet.
 *
 * @constant {Record<ClosureType, string>}
 */
const TYPE_EMOJIS: Record<ClosureType, string> = {
    construction: '🚧',
    maintenance: '🔧',
    alternating_traffic: '🚦',
    road_closure: '⛔',
    traffic_lights: '🚥',
    congestion: '🚗',
    event: '🎉',
    market: '🍎',
    procession: '🎉',
    hazard: '⚠️',
    other: '⚠️',
}

/**
 * Deutsche Bezeichnungen für Impact-Status.
 * @constant {Record<ImpactStatus, string>}
 */
const STATUS_LABELS: Record<ClosureImpact['status'], string> = {
    blocked: 'Gesperrt',
    limited: 'Eingeschränkt',
    free: 'Frei',
}

/**
 * Emojis für Impact-Status (Ampelfarben).
 * @constant {Record<ImpactStatus, string>}
 */
const STATUS_EMOJIS: Record<ClosureImpact['status'], string> = {
    blocked: '🔴',
    limited: '🟠',
    free: '🟢',
}

/**
 * Erstellt formatierten Text für Verkehrsmittel-Impacts.
 *
 * @param impacts - Array der Impact-Informationen
 * @returns Formatierter Text oder null wenn keine Impacts vorhanden
 *
 * @internal
 *
 * @example
 * ```typescript
 * const impacts = [
 *   { mode: 'car', label: 'PKW', status: 'blocked' },
 *   { mode: 'bike', label: 'Fahrrad', status: 'free' }
 * ];
 *
 * buildImpactsText(impacts);
 * // Ergebnis:
 * // "🔴 PKW: Gesperrt
 * //  🟢 Fahrrad: Frei"
 * ```
 */
const buildImpactsText = (impacts?: ClosureImpact[]): string | null => {
    if (!impacts || impacts.length === 0) return null

    return impacts
        .map((impact) => `${STATUS_EMOJIS[impact.status]} ${impact.label}: ${STATUS_LABELS[impact.status]}`)
        .join('\n')
}

/**
 * Erstellt Hinweistext für zusätzliche Hindernisse auf der Route.
 *
 * @param affectedClosuresCount - Gesamtanzahl der Sperren auf der Route
 * @returns Formatierter Hinweistext oder null wenn nur eine Sperre
 *
 * @internal
 *
 * @example
 * ```typescript
 * buildAdditionalHazardsText(3);
 * // Ergebnis: "⚠️ Zusätzlich erkannt: 2 weitere Hindernisse auf dieser Route."
 *
 * buildAdditionalHazardsText(1);
 * // Ergebnis: null
 * ```
 */
const buildAdditionalHazardsText = (affectedClosuresCount: number): string | null => {
    if (affectedClosuresCount <= 1) return null

    const additionalHazardsCount = affectedClosuresCount - 1
    const label = additionalHazardsCount === 1
        ? '1 weiteres Hindernis'
        : `${additionalHazardsCount} weitere Hindernisse`

    return `⚠️ Zusätzlich erkannt: ${label} auf dieser Route.`
}

/**
 * Parameter für {@link buildRouteHazardShareMessage}.
 *
 * @interface BuildRouteHazardShareMessageParams
 */
interface BuildRouteHazardShareMessageParams {
    /** Die Route mit Start- und Zieladresse */
    route: RouteInfo
    /** Die Hauptsperre, über die informiert wird */
    closure: Closure
    /** Gesamtanzahl aller Sperren auf der Route */
    affectedClosuresCount: number
}

/**
 * Erstellt eine vollständige Teilen-Nachricht für eine Routenwarnung.
 *
 * Generiert einen formattierten Text mit allen relevanten Informationen
 * über eine Sperre und die betroffene Route. Der Text ist für das Teilen
 * über Messenger, Social Media oder E-Mail optimiert.
 *
 * @param params - Die Parameter für die Nachrichtenerstellung
 * @param params.route - Routeninformationen (Adressen, Dauer, Distanz)
 * @param params.closure - Die Sperre, über die informiert wird
 * @param params.affectedClosuresCount - Anzahl aller Sperren auf der Route
 * @returns Formatierter Nachrichtentext zum Teilen
 *
 * @example
 * ```typescript
 * const message = buildRouteHazardShareMessage({
 *   route: {
 *     startAddress: 'Stephansplatz, Wien',
 *     endAddress: 'Prater, Wien',
 *     duration: '15 Min.',
 *     distance: '4,2 km',
 *     coordinates: [...]
 *   },
 *   closure: {
 *     type: 'construction',
 *     title: 'Kanalsanierung',
 *     description: 'Vollsperre wegen Bauarbeiten',
 *     dateRange: '15.03. – 30.04.',
 *     // ...
 *   },
 *   affectedClosuresCount: 2
 * });
 *
 * // Ergebnis (gekürzt):
 * // "Routenwarnung mit Pavio
 * //  ━━━━━━━━━━━━━━━━━━━━
 * //
 * //  🚧 Baustelle: Kanalsanierung
 * //
 * //  📍 Auf meiner Route gibt es aktuell eine relevante Einschränkung.
 * //  ..."
 * ```
 */
const buildRouteHazardShareMessage = ({
                                          route,
                                          closure,
                                          affectedClosuresCount,
                                      }: BuildRouteHazardShareMessageParams): string => {
    const typeLabel = TYPE_LABELS[closure.type]
    const typeEmoji = TYPE_EMOJIS[closure.type]
    const impactsText = buildImpactsText(closure.impacts)
    const additionalHazardsText = buildAdditionalHazardsText(affectedClosuresCount)

    return [
        `Routenwarnung mit ${APP_NAME}`,
        '━━━━━━━━━━━━━━━━━━━━',
        '',
        `${typeEmoji} ${typeLabel}: ${closure.title}`,
        '',
        `📍 Auf meiner Route gibt es aktuell eine relevante Einschränkung.`,
        '',
        `📝 Was ist los?`,
        closure.description,
        '',
        `🛣️ Route`,
        `Von ${route.startAddress} nach ${route.endAddress}`,
        `Dauer: ca. ${route.duration}`,
        `Distanz: ${route.distance}`,
        '',
        closure.dateRange || closure.remainingLabel ? `📅 Zeitraum & Status` : null,
        closure.dateRange ? `Zeitraum: ${closure.dateRange}` : null,
        closure.remainingLabel ? `Status: ${closure.remainingLabel}` : null,
        '',
        impactsText ? `🚦 Betroffene Verkehrsmittel` : null,
        impactsText,
        '',
        additionalHazardsText,
        closure.source ? `ℹ️ Quelle: ${closure.source}` : null,
        '',
        '━━━━━━━━━━━━━━━━━━━━',
        `✨ ${APP_TAGLINE}`,
        '',
        `Prüfe deine Route, bevor du losfährst:`,
        APP_SHARE_URL,
        '',
        `Geteilt mit ${APP_NAME}.`,
    ]
        .filter((line): line is string => line !== null && line !== undefined)
        .join('\n')
}

/**
 * Erstellt einen kurzen Titel für die Teilen-Funktion.
 *
 * Wird als `title` Parameter beim Teilen verwendet und erscheint
 * z.B. als E-Mail-Betreff oder Vorschau-Titel.
 *
 * @param closure - Die Sperre, für die der Titel erstellt wird
 * @returns Formatierter Titel mit Emoji und Typ
 *
 * @example
 * ```typescript
 * const closure = {
 *   type: 'construction',
 *   title: 'Kanalsanierung Hauptstraße'
 * };
 *
 * buildRouteHazardShareTitle(closure);
 * // Ergebnis: "🚧 Baustelle: Kanalsanierung Hauptstraße"
 * ```
 */
const buildRouteHazardShareTitle = (closure: Closure): string => {
    return `${TYPE_EMOJIS[closure.type]} ${TYPE_LABELS[closure.type]}: ${closure.title}`
}

/**
 * Gibt die App-URL für das Teilen zurück.
 *
 * Wird als `url` Parameter beim Teilen verwendet, damit Empfänger
 * direkt zur App-Webseite gelangen können.
 *
 * @returns Die App-URL
 *
 * @example
 * ```typescript
 * await Share.share({
 *   title: buildRouteHazardShareTitle(closure),
 *   message: buildRouteHazardShareMessage({ ... }),
 *   url: getRouteHazardShareUrl()  // 'https://pavio.app'
 * });
 * ```
 */
const getRouteHazardShareUrl = (): string => {
    return APP_SHARE_URL
}

export {
    buildRouteHazardShareMessage,
    buildRouteHazardShareTitle,
    getRouteHazardShareUrl,
}
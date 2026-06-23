import type {RouteInfo} from '../types/routeInfo'
import type {ClosureImpact, ClosureType, Closure} from '../types/closure'

const APP_NAME = 'Pavio'
const APP_TAGLINE = 'Weg frei? Pavio weiß es.'
const APP_SHARE_URL = 'https://pavio.app'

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

const STATUS_LABELS: Record<ClosureImpact['status'], string> = {
    blocked: 'Gesperrt',
    limited: 'Eingeschränkt',
    free: 'Frei',
}

const STATUS_EMOJIS: Record<ClosureImpact['status'], string> = {
    blocked: '🔴',
    limited: '🟠',
    free: '🟢',
}

const buildImpactsText = (impacts?: ClosureImpact[]): string | null => {
    if (!impacts || impacts.length === 0) return null

    return impacts
        .map((impact) => `${STATUS_EMOJIS[impact.status]} ${impact.label}: ${STATUS_LABELS[impact.status]}`)
        .join('\n')
}

const buildAdditionalHazardsText = (affectedClosuresCount: number): string | null => {
    if (affectedClosuresCount <= 1) return null

    const additionalHazardsCount = affectedClosuresCount - 1
    const label = additionalHazardsCount === 1
        ? '1 weiteres Hindernis'
        : `${additionalHazardsCount} weitere Hindernisse`

    return `⚠️ Zusätzlich erkannt: ${label} auf dieser Route.`
}

interface BuildRouteHazardShareMessageParams {
    route: RouteInfo
    closure: Closure
    affectedClosuresCount: number
}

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

const buildRouteHazardShareTitle = (closure: Closure): string => {
    return `${TYPE_EMOJIS[closure.type]} ${TYPE_LABELS[closure.type]}: ${closure.title}`
}

const getRouteHazardShareUrl = (): string => {
    return APP_SHARE_URL
}

export {
    buildRouteHazardShareMessage,
    buildRouteHazardShareTitle,
    getRouteHazardShareUrl,
}
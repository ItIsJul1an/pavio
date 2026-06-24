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

const closureTypes = closureTypeOptions.map((option) => option.value) as [
    ClosureType,
    ...ClosureType[],
]

type ClosureType = typeof closureTypeOptions[number]['value']

const closureTypeLabels: Record<ClosureType, string> = Object.fromEntries(
    closureTypeOptions.map((option) => [option.value, option.label]),
) as Record<ClosureType, string>

export {
    closureTypeOptions,
    closureTypes,
    type ClosureType,
    closureTypeLabels,
}